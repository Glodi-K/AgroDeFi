const Utilisateur = require('./user');
const Portefeuille = require('./portefeuille');
const Credit = require('./credit');
const Pret = require('./Pret');
const Transaction = require('./transaction');

/**
 * Modéliser le portefeuille de chaque utilisateur
 * Retourne ou crée un portefeuille pour un utilisateur donné
 */
async function getOrCreatePortefeuille(utilisateurId) {
    let portf = await Portefeuille.findOne({ utilisateur: utilisateurId });
    if (!portf) {
        portf = await Portefeuille.create({ utilisateur: utilisateurId });
    }
    return portf;
}

/**
 * Ajouter automatiquement un crédit lors de l'approbation de prêt
 */
async function approuverPret(utilisateurId, montant, description = 'Approbation prêt') {
  // Création du document crédit
  const credit = await Credit.create({
    utilisateur: utilisateurId,
    montant,
    description
  });

  // Mise à jour du portefeuille associé
  const portf = await getOrCreatePortefeuille(utilisateurId);
  portf.solde += montant;
  portf.derniereMaj = new Date();
  await portf.save();

  return { credit, portefeuille: portf };
}

/**
 * Afficher le solde et les crédits associés
 */
async function afficherPortefeuilleComplet(utilisateurId) {
  const utilisateur = await Utilisateur.findById(utilisateurId);
  if (!utilisateur) throw new Error('Utilisateur introuvable');

  const portf = await getOrCreatePortefeuille(utilisateurId);
  const credits = await Credit.find({ utilisateur: utilisateurId }).sort({ date: -1 });

  return {
    utilisateur: {
      nom: utilisateur.nom,
      email: utilisateur.email
    },
    portefeuille: {
      solde: portf.solde,
      devise: portf.devise,
      derniereMaj: portf.derniereMaj
    },
    credits: credits.map(c => ({ montant: c.montant, date: c.date, description: c.description }))
  };
}

/**
 * Soumettre une nouvelle demande de prêt
 */
async function soumettreDemandeCredit(utilisateurId, montant, duree, motif) {
  const pret = await Pret.create({
    utilisateur: utilisateurId,
    montant,
    duree,
    motif,
    dateDemande: new Date(),
    statut: 'en attente'
  });
  
  return pret;
}

/**
 * Mettre à jour le statut d'un prêt
 */
async function mettreAJourStatutPret(pretId, nouveauStatut, commentaire = '') {
  const pret = await Pret.findById(pretId);
  if (!pret) throw new Error('Prêt non trouvé');
  
  pret.statut = nouveauStatut;
  if (commentaire) pret.commentaire = commentaire;
  pret.dateModification = new Date();
  
  await pret.save();
  return pret;
}

/**
 * Consulter l'historique des transactions
 */
async function consulterHistoriqueTransactions(utilisateurId) {
  const transactions = await Transaction.find({ utilisateur: utilisateurId })
    .sort({ date: -1 })
    .populate('pret');
    
  return transactions;
}

/**
 * Effectuer un remboursement
 */
async function effectuerRemboursement(utilisateurId, pretId, montant, methode = 'mobile') {
  // Vérifier le prêt
  const pret = await Pret.findById(pretId);
  if (!pret) throw new Error('Prêt non trouvé');
  if (pret.utilisateur.toString() !== utilisateurId.toString()) {
    throw new Error('Ce prêt n\'appartient pas à cet utilisateur');
  }
  
  // Créer la transaction de remboursement
  const transaction = await Transaction.create({
    utilisateur: utilisateurId,
    pret: pretId,
    montant,
    type: 'remboursement',
    methode,
    date: new Date()
  });
  
  // Mettre à jour le solde du prêt
  pret.montantRembourse = (pret.montantRembourse || 0) + montant;
  if (pret.montantRembourse >= pret.montant) {
    pret.statut = 'remboursé';
  }
  await pret.save();
  
  return { transaction, pret };
}

/**
 * Calculer les intérêts d'un prêt
 */
async function calculerInterets(pretId) {
  const pret = await Pret.findById(pretId);
  if (!pret) throw new Error('Prêt non trouvé');
  
  // Taux d'intérêt annuel (exemple: 10%)
  const tauxAnnuel = 0.10;
  
  // Calcul des intérêts simples: Montant * Taux * (Durée en mois / 12)
  const interets = pret.montant * tauxAnnuel * (pret.duree / 12);
  
  return {
    montantPrincipal: pret.montant,
    tauxAnnuel: tauxAnnuel * 100, // en pourcentage
    duree: pret.duree,
    interets,
    montantTotal: pret.montant + interets
  };
}

/**
 * Générer un calendrier de remboursement
 */
async function genererCalendrierRemboursement(pretId) {
  const pret = await Pret.findById(pretId);
  if (!pret) throw new Error('Prêt non trouvé');
  
  const { montantTotal } = await calculerInterets(pretId);
  const mensualite = montantTotal / pret.duree;
  
  const calendrier = [];
  let dateEcheance = new Date(pret.dateDemande);
  let montantRestant = montantTotal;
  
  for (let i = 1; i <= pret.duree; i++) {
    // Ajouter un mois à la date
    dateEcheance = new Date(dateEcheance);
    dateEcheance.setMonth(dateEcheance.getMonth() + 1);
    
    montantRestant -= mensualite;
    
    calendrier.push({
      numero: i,
      dateEcheance,
      montant: mensualite,
      montantRestant: Math.max(0, montantRestant)
    });
  }
  
  return calendrier;
}

/**
 * Vérifier les prêts en retard
 */
async function verifierPretsEnRetard() {
  const dateActuelle = new Date();
  
  // Trouver tous les prêts approuvés
  const prets = await Pret.find({ statut: 'approuvé' });
  
  const pretsEnRetard = [];
  
  for (const pret of prets) {
    // Calculer le montant qui devrait être remboursé à ce jour
    const ageEnMois = Math.floor((dateActuelle - new Date(pret.dateDemande)) / (30 * 24 * 60 * 60 * 1000));
    
    if (ageEnMois <= 0) continue; // Prêt trop récent
    
    const { montantTotal } = await calculerInterets(pret._id);
    const montantDu = (montantTotal / pret.duree) * Math.min(ageEnMois, pret.duree);
    
    // Vérifier si le montant remboursé est inférieur au montant dû
    if ((pret.montantRembourse || 0) < montantDu) {
      pretsEnRetard.push({
        pret,
        montantDu,
        montantRembourse: pret.montantRembourse || 0,
        retard: montantDu - (pret.montantRembourse || 0)
      });
    }
  }
  
  return pretsEnRetard;
}

/**
 * Calculer les pénalités de retard
 */
async function calculerPenalites(pretId) {
  const pret = await Pret.findById(pretId);
  if (!pret) throw new Error('Prêt non trouvé');
  
  const dateActuelle = new Date();
  const ageEnMois = Math.floor((dateActuelle - new Date(pret.dateDemande)) / (30 * 24 * 60 * 60 * 1000));
  
  if (ageEnMois <= 0) return { penalites: 0 }; // Prêt trop récent
  
  const { montantTotal } = await calculerInterets(pretId);
  const montantDu = (montantTotal / pret.duree) * Math.min(ageEnMois, pret.duree);
  
  // Si le montant remboursé est suffisant, pas de pénalités
  if ((pret.montantRembourse || 0) >= montantDu) {
    return { penalites: 0 };
  }
  
  // Calculer le montant en retard
  const montantEnRetard = montantDu - (pret.montantRembourse || 0);
  
  // Taux de pénalité mensuel (exemple: 2%)
  const tauxPenalite = 0.02;
  
  // Calculer les pénalités
  const penalites = montantEnRetard * tauxPenalite;
  
  return {
    montantDu,
    montantRembourse: pret.montantRembourse || 0,
    montantEnRetard,
    tauxPenalite: tauxPenalite * 100, // en pourcentage
    penalites
  };
}

module.exports = {
  getOrCreatePortefeuille,
  approuverPret,
  afficherPortefeuilleComplet,
  soumettreDemandeCredit,
  mettreAJourStatutPret,
  consulterHistoriqueTransactions,
  effectuerRemboursement,
  calculerInterets,
  genererCalendrierRemboursement,
  verifierPretsEnRetard,
  calculerPenalites
};