const Pret = require('./Pret');
const Transaction = require('./transaction');
const Portefeuille = require('./portefeuille');

/**
 * Service d'analyse des prêts et transactions
 * Développé par Gracy Lumumba
 */

/**
 * Calculer les statistiques des prêts
 */
async function calculerStatistiquesPrets() {
  const stats = {
    total: await Pret.countDocuments(),
    enAttente: await Pret.countDocuments({ statut: 'en attente' }),
    approuve: await Pret.countDocuments({ statut: 'approuvé' }),
    rembourse: await Pret.countDocuments({ statut: 'remboursé' }),
    montantTotal: 0,
    montantRembourse: 0
  };

  // Calculer les montants totaux
  const prets = await Pret.find();
  prets.forEach(pret => {
    stats.montantTotal += pret.montant;
    stats.montantRembourse += (pret.montantRembourse || 0);
  });

  // Calculer le taux de remboursement
  stats.tauxRemboursement = stats.montantTotal > 0 
    ? (stats.montantRembourse / stats.montantTotal * 100).toFixed(2) 
    : 0;

  return stats;
}

/**
 * Analyser les performances de remboursement par utilisateur
 */
async function analyserPerformancesRemboursement() {
  const utilisateursAvecPrets = await Pret.distinct('utilisateur');
  const performances = [];

  for (const userId of utilisateursAvecPrets) {
    const prets = await Pret.find({ utilisateur: userId });
    
    let montantTotal = 0;
    let montantRembourse = 0;
    let pretsEnRetard = 0;

    prets.forEach(pret => {
      montantTotal += pret.montant;
      montantRembourse += (pret.montantRembourse || 0);
      
      // Vérifier si le prêt est en retard (logique simplifiée)
      if (pret.statut === 'approuvé' && 
          new Date() > new Date(pret.dateDemande.getTime() + pret.duree * 30 * 24 * 60 * 60 * 1000)) {
        pretsEnRetard++;
      }
    });

    performances.push({
      utilisateur: userId,
      nombrePrets: prets.length,
      montantTotal,
      montantRembourse,
      tauxRemboursement: montantTotal > 0 ? (montantRembourse / montantTotal * 100).toFixed(2) : 0,
      pretsEnRetard
    });
  }

  return performances;
}

/**
 * Générer un rapport mensuel des transactions
 */
async function genererRapportMensuel(mois, annee) {
  const debut = new Date(annee, mois - 1, 1);
  const fin = new Date(annee, mois, 0);

  const transactions = await Transaction.find({
    date: { $gte: debut, $lte: fin }
  }).populate('utilisateur', 'nom email');

  const rapport = {
    periode: `${mois}/${annee}`,
    nombreTransactions: transactions.length,
    totalRemboursements: 0,
    transactionsParMethode: {
      mobile: 0,
      banque: 0,
      especes: 0
    }
  };

  transactions.forEach(t => {
    if (t.type === 'remboursement') {
      rapport.totalRemboursements += t.montant;
      rapport.transactionsParMethode[t.methode] = 
        (rapport.transactionsParMethode[t.methode] || 0) + 1;
    }
  });

  return rapport;
}

module.exports = {
  calculerStatistiquesPrets,
  analyserPerformancesRemboursement,
  genererRapportMensuel
};