const express = require('express');
const router = express.Router();
const Transaction = require('./models/transaction');
const Pret = require('./models/Pret');
const Investment = require('./models/Investment');

// Route pour récupérer toutes les transactions blockchain avec les vrais hash
router.get('/blockchain-transactions', async (req, res) => {
  try {
    const transactions = await Transaction.find({ transactionHash: { $exists: true, $ne: null } })
      .populate('pret', 'nom montant statut motif')
      .populate('utilisateur', 'nom email typeUtilisateur')
      .sort({ date: -1 });
    
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération transactions blockchain', error: error.message });
  }
});

// Route pour récupérer les détails d'une transaction blockchain spécifique
router.get('/blockchain-transaction/:transactionHash', async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ transactionHash: req.params.transactionHash })
      .populate('pret', 'nom montant statut motif dateDebutSouhaitee garantie rythmeRemboursement tauxInteret')
      .populate('utilisateur', 'nom email typeUtilisateur telephone');
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction non trouvée' });
    }
    
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération détails transaction', error: error.message });
  }
});

// Route pour récupérer les prêts avec hash blockchain
router.get('/blockchain-loans', async (req, res) => {
  try {
    const prets = await Pret.find({ blockchainHash: { $exists: true, $ne: null } })
      .populate('utilisateur', 'nom email typeUtilisateur')
      .populate('financeur', 'nom email typeUtilisateur')
      .sort({ dateDemande: -1 });
    
    res.json(prets);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération prêts blockchain', error: error.message });
  }
});

// Route pour récupérer les investissements avec hash blockchain
router.get('/blockchain-investments', async (req, res) => {
  try {
    const investments = await Investment.find({ 
      $or: [
        { blockchainTxHash: { $exists: true, $ne: null } },
        { blockchainHashRepayment: { $exists: true, $ne: null } }
      ]
    }).sort({ createdAt: -1 });
    
    res.json(investments);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération investissements blockchain', error: error.message });
  }
});

module.exports = router;