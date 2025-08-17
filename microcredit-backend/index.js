require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const cors = require('cors');
const Pret = require('./models/Pret');
const Investment = require('./models/Investment'); // 🔁 modèle MongoDB des prêts
const Utilisateur = require('./models/user'); // 👤 modèle MongoDB des utilisateurs
const WalletService = require('./models/walletService');
const connectDB = require('./db');     // 🔌 fonction de connexion à MongoDB
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { ethers } = require('ethers');
const nodemailer = require('nodemailer');
// const { createLoanWithDuration, approveLoanOnBlockchain, fundLoanOnBlockchain, getTotalFunds, getLoanCount } = require('./investment-return-connection');
const adminRoutes = require('./admin-routes'); // Routes d'administration

// Configuration Nodemailer
const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
        user: 'ethereal.user@ethereal.email',
        pass: 'ethereal.pass'
    }
});

// Créer un compte de test Ethereal
nodemailer.createTestAccount((err, account) => {
    if (err) {
        console.error('Erreur création compte test:', err);
        return;
    }
    console.log('Compte email de test créé:');
    console.log('User:', account.user);
    console.log('Pass:', account.pass);
    console.log('SMTP:', account.smtp);
});
// Utiliser la version simplifiée pour éviter les erreurs de connexion à Ethereum
const web3Integration = require('./web3Integration.simple');
const { approuverPret, afficherPortefeuilleComplet } = require('./models/portefeuilleService');
const { 
  calculerStatistiquesPrets,
  analyserPerformancesRemboursement,
  genererRapportMensuel 
} = require('./models/analyseService');

const app = express();
const port = process.env.BACKEND_PORT || 3000;

// 🔗 Connexion à la base MongoDB
connectDB();

// 📦 Middleware
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
})); // Permettre les requêtes cross-origin
app.use(bodyParser.json()); // Lire les JSON envoyés dans les requêtes

// Middleware de journalisation pour les routes d'administration
app.use('/admin', (req, res, next) => {
  console.log(`[${new Date().toISOString()}] Accès à la route admin: ${req.method} ${req.originalUrl}`);
  next();
});

// Routes d'administration
app.use('/admin', adminRoutes);

// Middleware de logging général
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

/* ========== ROUTES D'AUTHENTIFICATION ========== */

// 📝 Inscription
app.post('/inscription', async (req, res) => {
    try {
        const { nom, email, motDePasse, telephone, adresse, typeUtilisateur, farmLocation, farmingActivity, farmSize, yearsOfExperience, nationalID, company, position } = req.body;
        
        // Vérifier si l'utilisateur existe déjà
        const utilisateurExistant = await Utilisateur.findOne({ email });
        if (utilisateurExistant) {
            return res.status(400).json({ message: 'Un utilisateur avec cet email existe déjà' });
        }
        
        // Hasher le mot de passe
        const motDePasseHash = await bcrypt.hash(motDePasse, 10);
        
        const nouvelUtilisateur = new Utilisateur({
            nom,
            email,
            motDePasse: motDePasseHash,
            telephone,
            adresse,
            typeUtilisateur,
            farmLocation,
            farmingActivity,
            farmSize,
            yearsOfExperience,
            nationalID,
            company,
            position
        });
        
        await nouvelUtilisateur.save();
        
        // Créer un token JWT
        const token = jwt.sign(
            { id: nouvelUtilisateur._id, typeUtilisateur: nouvelUtilisateur.typeUtilisateur },
            process.env.JWT_SECRET || 'votre_secret_jwt',
            { expiresIn: '24h' }
        );
        
        res.status(201).json({ 
            message: 'Utilisateur créé avec succès', 
            token,
            utilisateur: {
                id: nouvelUtilisateur._id,
                nom: nouvelUtilisateur.nom,
                email: nouvelUtilisateur.email,
                typeUtilisateur: nouvelUtilisateur.typeUtilisateur
            }
        });
    } catch (err) {
        res.status(500).json({ message: "Erreur lors de l'inscription", erreur: err.message });
    }
});

// 🔐 Connexion
app.post('/connexion', async (req, res) => {
    try {
        const { email, motDePasse } = req.body;
        
        // Trouver l'utilisateur
        const utilisateur = await Utilisateur.findOne({ email });
        if (!utilisateur) {
            return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
        }
        
        // Vérifier le mot de passe
        const motDePasseValide = await bcrypt.compare(motDePasse, utilisateur.motDePasse);
        if (!motDePasseValide) {
            return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
        }
        
        // Créer un token JWT
        const token = jwt.sign(
            { id: utilisateur._id, typeUtilisateur: utilisateur.typeUtilisateur },
            process.env.JWT_SECRET || 'votre_secret_jwt',
            { expiresIn: '24h' }
        );
        
        res.json({ 
            message: 'Connexion réussie',
            token,
            utilisateur: {
                id: utilisateur._id,
                nom: utilisateur.nom,
                email: utilisateur.email,
                typeUtilisateur: utilisateur.typeUtilisateur,
                telephone: utilisateur.telephone,
                farmLocation: utilisateur.farmLocation,
                farmingActivity: utilisateur.farmingActivity,
                farmSize: utilisateur.farmSize,
                yearsOfExperience: utilisateur.yearsOfExperience,
                nationalID: utilisateur.nationalID,
                company: utilisateur.company,
                position: utilisateur.position
            }
        });
    } catch (err) {
        res.status(500).json({ message: 'Erreur lors de la connexion', erreur: err.message });
    }
});

/* ========== ROUTES ========== */

// ➕ Créer un prêt
app.post('/RequestCredit', async (req, res) => {
    try {
        const { montant, duree, motif, dateDebutSouhaitee, garantie, rythmeRemboursement, tauxInteret } = req.body;
        
        // Récupérer l'utilisateur depuis le token JWT (à implémenter)
        // Pour l'instant, utiliser l'email ou ID fourni dans la requête
        const { utilisateurId, email, financeurId } = req.body;
        let utilisateur;
        
        if (utilisateurId) {
            utilisateur = await Utilisateur.findById(utilisateurId);
        } else if (email) {
            utilisateur = await Utilisateur.findOne({ email });
        } else {
            return res.status(400).json({ message: 'ID utilisateur ou email requis' });
        }
        
        if (!utilisateur) {
            return res.status(400).json({ message: 'Utilisateur non trouvé' });
        }
        
        // Vérifier si l'utilisateur a des prêts non remboursés
        const pretsActifs = await Pret.find({
            utilisateur: utilisateur._id,
            statut: { $in: ['en attente', 'approuvé'] }
        });
        
        if (pretsActifs.length > 0) {
            return res.status(400).json({ 
                message: 'Vous avez déjà un prêt en cours. Veuillez le rembourser avant de faire une nouvelle demande.',
                pretsActifs: pretsActifs.length
            });
        }
        
        const nouveauPret = new Pret({
            utilisateur: utilisateur._id,
            financeur: financeurId, // Associer le financeur au prêt
            montant,
            duree,
            motif,
            dateDebutSouhaitee: new Date(dateDebutSouhaitee),
            garantie,
            rythmeRemboursement,
            tauxInteret: tauxInteret || 0,
            statut: 'en attente'
        });
        
        await nouveauPret.save();
        
        // Créer le prêt sur blockchain avec le service basé sur les rôles
        try {
            const RoleBasedInvestmentService = require('./role-based-investment-service');
            const investmentService = new RoleBasedInvestmentService();
            const blockchainLoan = await investmentService.createLoan(montant, duree, motif);
            
            console.log('✅ Prêt créé sur blockchain:', blockchainLoan.id);
        } catch (blockchainError) {
            console.log('⚠️ Erreur blockchain (prêt créé en base):', blockchainError.message);
        }
        
        res.status(201).json({ message: 'Demande de prêt soumise avec succès', pret: nouveauPret });
    } catch (err) {
        res.status(500).json({ message: "Erreur lors de l'enregistrement", erreur: err.message });
    }
});

// 📋 Lister tous les prêts avec informations utilisateur
app.get('/prets', async (req, res) => {
    try {
        // Vérifier si un ID de financeur est fourni dans les paramètres de requête
        const { financeurId } = req.query;
        
        // Si un ID de financeur est fourni, filtrer les prêts par financeur
        const filter = financeurId ? { financeur: financeurId } : {};
        
        const liste = await Pret.find(filter).populate({
            path: 'utilisateur',
            select: 'nom email telephone adresse typeUtilisateur dateInscription farmLocation farmingActivity farmSize yearsOfExperience nationalID company position',
            model: 'Utilisateur'
        });
        res.json(liste);
    } catch (err) {
        res.status(500).json({ message: "Erreur lors de la lecture", erreur: err.message });
    }
});

// 📋 Lister les prêts d'un utilisateur spécifique
app.get('/prets/utilisateur/:utilisateurId', async (req, res) => {
    try {
        const utilisateurId = req.params.utilisateurId;
        const liste = await Pret.find({ utilisateur: utilisateurId }).populate({
            path: 'utilisateur',
            select: 'nom email telephone adresse typeUtilisateur dateInscription farmLocation farmingActivity farmSize yearsOfExperience nationalID company position',
            model: 'Utilisateur'
        });
        res.json(liste);
    } catch (err) {
        res.status(500).json({ message: "Erreur lors de la lecture des prêts utilisateur", erreur: err.message });
    }
});

// ✏️ Modifier un prêt par son ID
app.put('/pret/:id', async (req, res) => {
    try {
        const ancienPret = await Pret.findById(req.params.id).populate('utilisateur');
        
        // Ajouter les dates d'approbation/rejet si le statut change
        const updateData = { ...req.body };
        if (req.body.statut === 'approuvé' && ancienPret.statut !== 'approuvé') {
            updateData.dateApprobation = new Date();
        } else if (req.body.statut === 'rejeté' && ancienPret.statut !== 'rejeté') {
            updateData.dateRejet = new Date();
        }
        
        const pret = await Pret.findByIdAndUpdate(req.params.id, updateData, { new: true }).populate('utilisateur');
        if (!pret) return res.status(404).json({ message: 'Prêt non trouvé' });
        
        console.log('Ancien statut:', ancienPret?.statut, 'Nouveau statut:', pret.statut);
        // Envoyer email si le statut a changé vers accepté ou refusé
        if (ancienPret && ancienPret.statut !== pret.statut && (pret.statut === 'approuvé' || pret.statut === 'rejeté')) {
            const mailOptions = {
                from: 'agrodefi0@gmail.com',
                to: pret.utilisateur.email,
                subject: `Décision sur votre demande de prêt - ${pret.statut === 'approuvé' ? 'ACCEPTÉE' : 'REFUSÉE'}`,
                html: `
                    <h2>Bonjour ${pret.utilisateur.nom},</h2>
                    <p>Nous avons le ${pret.statut === 'approuvé' ? 'plaisir' : 'regret'} de vous informer que votre demande de prêt a été <strong>${pret.statut === 'approuvé' ? 'ACCEPTÉE' : 'REFUSÉE'}</strong>.</p>
                    <ul>
                        <li><strong>Montant:</strong> ${pret.montant}€</li>
                        <li><strong>Motif:</strong> ${pret.motif}</li>
                        <li><strong>Durée:</strong> ${pret.duree} mois</li>
                    </ul>
                    ${pret.statut === 'approuvé' ? 
                        '<p>Vous recevrez bientôt les détails pour finaliser votre prêt.</p>' : 
                        `<p><strong>Motif du refus:</strong> ${pret.motifRejet || 'Non spécifié'}</p><p>N'hésitez pas à nous contacter pour plus d'informations.</p>`
                    }
                    <p>Cordialement,<br>L'équipe AgroDeFi</p>
                `
            };
            
            console.log('Tentative envoi email pour:', pret.statut, 'vers:', pret.utilisateur.email);
            try {
                await transporter.sendMail(mailOptions);
                console.log(`Email envoyé à ${pret.utilisateur.email} pour prêt ${pret.statut}`);
            } catch (emailErr) {
                console.error('Erreur envoi email:', emailErr);
            }
        } else {
            console.log('Condition email non remplie - ancienPret existe:', !!ancienPret, 'statuts différents:', ancienPret?.statut !== pret.statut, 'statut valide:', ['approuvé', 'rejeté'].includes(pret.statut));
        }
        
        res.json({ message: 'Prêt mis à jour avec succès', pret });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ❌ Supprimer un prêt par son ID
app.delete('/pret/:id', async (req, res) => {
    try {
        const result = await Pret.findByIdAndDelete(req.params.id);
        if (!result) return res.status(404).json({ message: 'Prêt non trouvé' });
        res.json({ message: 'Prêt supprimé avec succès' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Route pour valider un prêt via smart contract
app.post('/ValidateRoleRequest/:id', async (req, res) => {
    try {
        const pretId = req.params.id;
        // Créer un wallet avec une clé privée (à remplacer par votre clé privée)
        const privateKey = process.env.ADMIN_PRIVATE_KEY || "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
        const wallet = new ethers.Wallet(privateKey, web3Integration.provider);
        const tx = await web3Integration.validerPret(wallet, pretId, true);
        res.json({ message: 'Prêt validé sur la blockchain', transactionHash: tx.hash });
    } catch (err) {
        res.status(500).json({ message: 'Erreur lors de la validation du prêt', erreur: err.message });
    }
});

// Route pour approuver un prêt via le service de portefeuille
app.post('/ApproveCredit/:id', async (req, res) => {
    try {
        const { utilisateurId, montant } = req.body;
        const { credit, portefeuille } = await approuverPret(utilisateurId, montant);
        res.json({ 
            message: 'Prêt approuvé avec succès', 
            credit, 
            portefeuille 
        });
    } catch (err) {
        res.status(500).json({ message: 'Erreur lors de l\'approbation du prêt', erreur: err.message });
    }
});

// Route pour afficher les détails complets du portefeuille
app.get('/portefeuille/:utilisateurId', async (req, res) => {
    try {
        const utilisateurId = req.params.utilisateurId;
        const data = await afficherPortefeuilleComplet(utilisateurId);
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: 'Erreur lors de la récupération des détails du portefeuille', erreur: err.message });
    }
});

/* ========== ROUTES D'ANALYSE (Gracy Lumumba) ========== */

// Route pour obtenir les statistiques globales des prêts
app.get('/analyse/statistiques', async (req, res) => {
    try {
        const stats = await calculerStatistiquesPrets();
        res.json(stats);
    } catch (err) {
        res.status(500).json({ message: 'Erreur lors du calcul des statistiques', erreur: err.message });
    }
});

// Route pour analyser les performances de remboursement
app.get('/analyse/performances', async (req, res) => {
    try {
        const performances = await analyserPerformancesRemboursement();
        res.json(performances);
    } catch (err) {
        res.status(500).json({ message: 'Erreur lors de l\'analyse des performances', erreur: err.message });
    }
});

// Route pour générer un rapport mensuel
app.get('/analyse/rapport/:mois/:annee', async (req, res) => {
    try {
        const mois = parseInt(req.params.mois);
        const annee = parseInt(req.params.annee);
        
        if (isNaN(mois) || mois < 1 || mois > 12 || isNaN(annee)) {
            return res.status(400).json({ message: 'Mois ou année invalide' });
        }
        
        const rapport = await genererRapportMensuel(mois, annee);
        res.json(rapport);
    } catch (err) {
        res.status(500).json({ message: 'Erreur lors de la génération du rapport', erreur: err.message });
    }
});

// Route de test pour nettoyer les données
app.get('/test-prets', async (req, res) => {
    try {
        // Trouver un utilisateur existant
        const utilisateur = await Utilisateur.findOne();
        if (!utilisateur) {
            return res.json({ message: 'Aucun utilisateur trouvé' });
        }
        
        // Mettre à jour tous les prêts sans utilisateur
        await Pret.updateMany(
            { $or: [{ utilisateur: { $exists: false } }, { utilisateur: null }] },
            { utilisateur: utilisateur._id }
        );
        
        // Récupérer les prêts avec population
        const prets = await Pret.find().populate('utilisateur');
        res.json({ message: 'Données nettoyées', prets });
    } catch (err) {
        res.status(500).json({ message: 'Erreur', erreur: err.message });
    }
});

// Route pour approuver un prêt avec blockchain
app.post('/approve-loan-blockchain', async (req, res) => {
    try {
        const { loanId, pretId } = req.body;
        
        console.log('Approbation - loanId:', loanId, 'pretId:', pretId);
        
        const pret = await Pret.findById(pretId).populate('utilisateur');
        if (!pret) {
            return res.status(404).json({ message: 'Prêt non trouvé' });
        }
        
        // Vérifier les fonds disponibles
        const walletInfo = await WalletService.getWalletInfo();
        if (walletInfo.balance < pret.montant) {
            return res.status(400).json({ message: 'Fonds insuffisants dans le portefeuille d\'entreprise' });
        }
        
        // Utiliser la blockchain réelle
        const blockchainReal = require('./blockchain-real');
        
        if (!blockchainReal.isConnected()) {
            return res.status(500).json({ message: 'Blockchain non disponible. Vérifiez que Ganache est démarré.' });
        }
        
        const blockchainHash = await blockchainReal.approuverPretBlockchain(pretId, pret.montant);
        
        // Déduire du portefeuille d'entreprise
        await WalletService.approveLoan(
            pret.montant, 
            `Prêt approuvé pour ${pret.utilisateur?.nom || 'Client'} - ${pret.motif}`,
            blockchainHash,
            pretId
        );
        
        // Mettre à jour le prêt
        await Pret.findByIdAndUpdate(pretId, { 
            statut: 'approuvé',
            dateApprobation: new Date(),
            blockchainHash: blockchainHash 
        });
        
        // Créer une transaction pour l'approbation avec le hash blockchain
        const Transaction = require('./models/transaction');
        const transaction = new Transaction({
            utilisateur: pret.utilisateur._id,
            pret: pretId,
            montant: pret.montant,
            type: 'approbation',
            methode: 'blockchain',
            transactionHash: blockchainHash,
            statutRemboursement: 'non remboursé'
        });
        
        await transaction.save();
        
        console.log(`Prêt ${pretId} approuvé - Montant déduit: $${pret.montant}`);
        
        res.json({ 
            message: 'Prêt approuvé avec succès', 
            hash: blockchainHash,
            remainingBalance: walletInfo.balance - pret.montant
        });
    } catch (err) {
        console.error('Erreur lors de l\'approbation:', err);
        res.status(500).json({ message: err.message });
    }
});

// Route pour envoyer une notification email
app.post('/send-notification', async (req, res) => {
    try {
        const { email, nom, montant, motif } = req.body;
        
        console.log(`Notification simulée pour ${nom} (${email}) - Montant: $${montant}`);
        
        res.json({ message: 'Notification envoyée avec succès' });
    } catch (err) {
        console.error('Erreur notification:', err);
        res.status(500).json({ message: 'Erreur lors de l\'envoi de la notification', erreur: err.message });
    }
});

// Route pour récupérer tous les utilisateurs
app.get('/utilisateurs', async (req, res) => {
    try {
        const utilisateurs = await Utilisateur.find().select('-motDePasse');
        res.json(utilisateurs);
    } catch (err) {
        res.status(500).json({ message: 'Erreur lors de la récupération des utilisateurs', erreur: err.message });
    }
});

// Route pour récupérer un utilisateur spécifique
app.get('/utilisateur/:id', async (req, res) => {
    try {
        const utilisateur = await Utilisateur.findById(req.params.id).select('-motDePasse');
        if (!utilisateur) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }
        res.json(utilisateur);
    } catch (err) {
        res.status(500).json({ message: 'Erreur lors de la récupération de l\'utilisateur', erreur: err.message });
    }
});

// Route pour supprimer un utilisateur
app.delete('/utilisateur/:id', async (req, res) => {
    try {
        const result = await Utilisateur.findByIdAndDelete(req.params.id);
        if (!result) return res.status(404).json({ message: 'Utilisateur non trouvé' });
        res.json({ message: 'Utilisateur supprimé avec succès' });
    } catch (err) {
        res.status(500).json({ message: 'Erreur lors de la suppression', erreur: err.message });
    }
});

// Route pour modifier un utilisateur
app.put('/utilisateur/:id', async (req, res) => {
    try {
        const { motDePasse, ...updateData } = req.body;
        if (motDePasse) {
            updateData.motDePasse = await bcrypt.hash(motDePasse, 10);
        }
        const utilisateur = await Utilisateur.findByIdAndUpdate(req.params.id, updateData, { new: true }).select('-motDePasse');
        if (!utilisateur) return res.status(404).json({ message: 'Utilisateur non trouvé' });
        res.json({ message: 'Utilisateur mis à jour avec succès', utilisateur });
    } catch (err) {
        res.status(500).json({ message: 'Erreur lors de la modification', erreur: err.message });
    }
});

// Route pour créer un investissement
app.post('/api/invest-company', async (req, res) => {
    try {
        const { amount, duration, interestRate, financeurId } = req.body;
        
        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + duration);
        const expectedReturn = (amount * interestRate * duration) / 1200;
        
        const newInvestment = new Investment({
            investorId: financeurId || '507f1f77bcf86cd799439011', // Utiliser l'ID du financeur s'il est fourni
            amount,
            interestRate,
            duration,
            startDate,
            endDate,
            expectedReturn
        });
        
        // Générer hash blockchain simulé
        const simulatedHash = '0x' + Math.random().toString(16).slice(2, 18) + Date.now().toString(16);
        newInvestment.blockchainTxHash = simulatedHash;
        
        await newInvestment.save();
        
        // Ajouter au portefeuille d'entreprise
        await WalletService.addInvestment(
            amount,
            `Investissement reçu - Durée: ${duration} mois, Taux: ${interestRate}%`,
            simulatedHash,
            newInvestment._id
        );
        
        console.log(`✅ Investissement de $${amount} ajouté au portefeuille`);
        
        res.status(201).json({ 
            message: 'Investissement créé avec succès', 
            investment: newInvestment,
            blockchainHash: simulatedHash
        });
    } catch (error) {
        console.error('Erreur création investissement:', error);
        res.status(500).json({ error: 'Erreur lors de la création de l\'investissement' });
    }
});

// Route pour obtenir les investissements
app.get('/api/investments', async (req, res) => {
    try {
        // Vérifier si un ID de financeur est fourni dans les paramètres de requête
        const { financeurId } = req.query;
        
        // Si un ID de financeur est fourni, filtrer les investissements par financeur
        const filter = financeurId ? { investorId: financeurId } : {};
        
        const investments = await Investment.find(filter).sort({ createdAt: -1 });
        res.json(investments);
    } catch (error) {
        console.error('Erreur récupération investissements:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Route pour obtenir les fonds totaux
app.get('/api/total-funds', async (req, res) => {
    try {
        const RoleBasedInvestmentService = require('./role-based-investment-service');
        const investmentService = new RoleBasedInvestmentService();
        const totalFunds = investmentService.getTotalFunds();
        res.json({ totalFunds });
    } catch (error) {
        console.error('Erreur récupération fonds:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Route pour obtenir les informations du portefeuille (prêteur et admin uniquement)
app.get('/api/company-wallet', async (req, res) => {
    try {
        const walletInfo = await WalletService.getWalletInfo();
        res.json(walletInfo);
    } catch (error) {
        console.error('Erreur récupération portefeuille:', error);
        res.status(500).json({ error: error.message });
    }
});

// Route pour initialiser le portefeuille avec les adresses Ganache
app.post('/api/init-wallet', async (req, res) => {
    try {
        const walletInfo = await WalletService.getWalletInfo();
        res.json({ 
            message: 'Portefeuille initialisé avec succès',
            wallet: walletInfo
        });
    } catch (error) {
        console.error('Erreur initialisation portefeuille:', error);
        res.status(500).json({ error: error.message });
    }
});

// Route pour rembourser un investissement
app.post('/api/repay-investment', async (req, res) => {
    try {
        const { investmentId, montantRemboursement, useBlockchain = false } = req.body;
        
        const investment = await Investment.findById(investmentId);
        if (!investment) {
            return res.status(404).json({ message: 'Investissement non trouvé' });
        }
        
        // Calculer le rendement avec la nouvelle formule
        const rendement = (investment.amount * investment.interestRate * investment.duration) / 1200;
        const montantTotal = investment.amount + rendement;
        
        // Vérifier les fonds disponibles
        const walletInfo = await WalletService.getWalletInfo();
        if (walletInfo.balance < montantRemboursement) {
            return res.status(400).json({ message: 'Fonds insuffisants pour le remboursement' });
        }
        
        let blockchainHash;
        
        if (useBlockchain) {
            try {
                const BlockchainService = require('./blockchainService');
                const blockchainService = new BlockchainService();
                
                // Clé privée de l'entreprise (compte #0)
                const entreprisePrivateKey = process.env.COMPANY_PRIVATE_KEY || '0x4f3edf983ac636a65a842ce7c78d9aa706d3b113bce9c46f30d7d21715b23b1d';
                
                const receipt = await blockchainService.repayInvestmentOnBlockchain(
                    investment.blockchainId || 1,
                    montantRemboursement,
                    entreprisePrivateKey
                );
                
                blockchainHash = receipt.hash;
                console.log('✅ Remboursement investissement blockchain:', blockchainHash);
            } catch (blockchainError) {
                console.log('⚠️ Erreur blockchain, mode simulation:', blockchainError.message);
                blockchainHash = '0x' + Math.random().toString(16).slice(2, 18) + Date.now().toString(16);
            }
        } else {
            blockchainHash = '0x' + Math.random().toString(16).slice(2, 18) + Date.now().toString(16);
        }
        
        // Déduire du portefeuille d'entreprise
        await WalletService.approveLoan(
            montantRemboursement,
            `Remboursement d'investissement - Capital: $${investment.amount}, Rendement: $${rendement.toFixed(2)}`,
            blockchainHash,
            investmentId
        );
        
        // Mettre à jour l'investissement
        await Investment.findByIdAndUpdate(investmentId, {
            status: 'remboursé',
            actualReturn: montantRemboursement,
            repaymentDate: new Date(),
            blockchainHashRepayment: blockchainHash
        });
        
        console.log(`Investissement ${investmentId} remboursé - Montant: $${montantRemboursement}`);
        
        res.json({
            message: 'Investissement remboursé avec succès',
            hash: blockchainHash,
            montantTotal: montantTotal,
            rendement: rendement,
            blockchain: useBlockchain
        });
    } catch (err) {
        console.error('Erreur lors du remboursement d\'investissement:', err);
        res.status(500).json({ message: err.message });
    }
});

// Route pour rembourser un prêt
app.post('/api/repay-loan', async (req, res) => {
    try {
        const { pretId, montantRemboursement, useBlockchain = false } = req.body;
        
        const pret = await Pret.findById(pretId).populate('utilisateur');
        if (!pret) {
            return res.status(404).json({ message: 'Prêt non trouvé' });
        }
        
        if (pret.statut !== 'approuvé') {
            return res.status(400).json({ message: 'Prêt non approuvé' });
        }
        
        // Calculer l'intérêt avec la nouvelle formule
        const interet = (pret.montant * (pret.tauxInteret || 12) * pret.duree) / 1200;
        const montantTotal = pret.montant + interet;
        
        let blockchainHash;
        
        if (useBlockchain) {
            try {
                const BlockchainService = require('./blockchainService');
                const blockchainService = new BlockchainService();
                
                // Clé privée du client (compte #1)
                const clientPrivateKey = process.env.CLIENT_PRIVATE_KEY || '0x6cbed15c793ce57650b9877cf6fa156fbef513c4e6134f022a85b1ffdd59b2a1';
                
                const receipt = await blockchainService.repayLoanOnBlockchain(
                    pret.blockchainId || 1,
                    montantRemboursement,
                    clientPrivateKey
                );
                
                blockchainHash = receipt.hash;
                console.log('✅ Remboursement blockchain:', blockchainHash);
            } catch (blockchainError) {
                console.log('⚠️ Erreur blockchain, mode simulation:', blockchainError.message);
                blockchainHash = '0x' + Math.random().toString(16).slice(2, 18) + Date.now().toString(16);
            }
        } else {
            blockchainHash = '0x' + Math.random().toString(16).slice(2, 18) + Date.now().toString(16);
        }
        
        // Ajouter au portefeuille d'entreprise (remboursement)
        await WalletService.addRepayment(
            montantRemboursement,
            `Remboursement reçu de ${pret.utilisateur?.nom || 'Client'} - ${pret.motif}`,
            blockchainHash,
            pretId
        );
        
        // Déterminer le statut de remboursement
        const nouveauMontantRembourse = (pret.montantRembourse || 0) + montantRemboursement;
        const statutRemboursement = nouveauMontantRembourse >= montantTotal ? 'remboursé' : 'remboursement partiel';
        
        // Mettre à jour le prêt
        await Pret.findByIdAndUpdate(pretId, {
            statut: nouveauMontantRembourse >= montantTotal ? 'remboursé' : 'approuvé',
            montantRembourse: nouveauMontantRembourse,
            dateRemboursement: new Date(),
            blockchainHashRemboursement: blockchainHash
        });
        
        // Créer une transaction pour le remboursement
        const Transaction = require('./models/transaction');
        const transaction = new Transaction({
            utilisateur: pret.utilisateur._id,
            pret: pretId,
            montant: montantRemboursement,
            type: 'remboursement',
            methode: useBlockchain ? 'blockchain' : 'mobile',
            transactionHash: blockchainHash,
            statutRemboursement: statutRemboursement
        });
        
        await transaction.save();
        
        // Mettre à jour le statut de remboursement de la transaction d'approbation
        await Transaction.updateMany(
            { pret: pretId, type: 'approbation' },
            { statutRemboursement: statutRemboursement }
        );
        
        console.log(`Remboursement de $${montantRemboursement} reçu pour le prêt ${pretId}`);
        
        res.json({
            message: 'Remboursement effectué avec succès',
            hash: blockchainHash,
            montantTotal: montantTotal,
            interet: interet,
            blockchain: useBlockchain,
            statutRemboursement: statutRemboursement
        });
    } catch (err) {
        console.error('Erreur lors du remboursement:', err);
        res.status(500).json({ message: err.message });
    }
});

/* ========== MIDDLEWARE D'ERREUR GLOBAL ========== */
app.use((err, req, res, next) => {
    console.error('Erreur globale:', err);
    res.status(500).json({
        message: 'Erreur serveur',
        error: err.message,
        stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
    });
});

/* ========== LANCEMENT DU SERVEUR ========== */
app.listen(port, () => {
    console.log(`🚀 Serveur lancé sur http://localhost:${port}`);
    console.log('💼 Pour initialiser le portefeuille avec Ganache:');
    console.log('  1. Exécutez: node setup-roles.js');
    console.log('  2. Le portefeuille utilisera l\'adresse #0 de Ganache');
});