const { ethers } = require('ethers');
const config = require('./blockchain-config');

// Connexion à Ganache
const provider = new ethers.JsonRpcProvider(config.ganache.url);

// Fonction pour obtenir le contrat (nécessite l'ABI et l'adresse)
function getContract() {
  try {
    const contractABI = require(config.contract.abiPath);
    return new ethers.Contract(config.contract.address, contractABI, provider);
  } catch (error) {
    console.log('Contrat non déployé, utilisation du mode simulation');
    return null;
  }
}

/**
 * Initialiser le portefeuille avec une clé privée
 * @param {string} privateKey - Clé privée du compte
 * @returns {object} - Portefeuille simulé
 */
function initialiserWallet(privateKey) {
  return { address: '0x' + privateKey.slice(-40) };
}

/**
 * Créer un nouveau prêt sur la blockchain
 */
async function creerPret(wallet, montant, duree, taux, cleUnique) {
  console.log(`Simulation: Création de prêt de ${montant} pour ${duree} jours à ${taux}%`);
  return { hash: '0x' + Math.random().toString(16).slice(2) };
}

/**
 * Valider un prêt (réservé à l'administrateur)
 */
async function validerPret(adminWallet, pretId, approuver) {
  console.log(`Simulation: Validation du prêt ${pretId} (approuvé: ${approuver})`);
  return { hash: '0x' + Math.random().toString(16).slice(2) };
}

/**
 * Transférer les fonds d'un prêt approuvé
 */
async function transfererFondsPret(adminWallet, pretId) {
  console.log(`Simulation: Transfert des fonds pour le prêt ${pretId}`);
  return { hash: '0x' + Math.random().toString(16).slice(2) };
}

/**
 * Obtenir les détails d'un prêt
 */
async function getDetailsPret(pretId, cle) {
  console.log(`Simulation: Récupération des détails du prêt ${pretId}`);
  return [
    ethers.parseEther('1.0'), // montant
    30, // durée
    5, // taux
    1, // statut
    '0x1234567890123456789012345678901234567890', // emprunteur
    Math.floor(Date.now() / 1000), // dateCreation
    ethers.parseEther('0.05') // intérêts
  ];
}

/**
 * Déposer des fonds dans le contrat
 */
async function deposerFonds(wallet, montant) {
  console.log(`Simulation: Dépôt de ${montant} ETH`);
  return { hash: '0x' + Math.random().toString(16).slice(2) };
}

/**
 * Obtenir le solde du contrat
 */
async function getSoldeContrat() {
  return '0.0';
}

module.exports = {
  provider,
  contract: getContract(),
  initialiserWallet,
  creerPret,
  validerPret,
  transfererFondsPret,
  getDetailsPret,
  deposerFonds,
  getSoldeContrat
};