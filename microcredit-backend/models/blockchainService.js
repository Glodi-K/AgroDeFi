const BlockchainConfig = require('./blockchainConfig');

/**
 * Enregistre une nouvelle adresse de contrat dans la base de données
 * @param {string} contractAddress - Adresse du contrat déployé
 * @param {string} name - Nom de la configuration (par défaut: 'default')
 * @returns {Promise<Object>} - La configuration enregistrée
 */
async function saveContractAddress(contractAddress, name = 'default') {
  try {
    // Désactiver les configurations précédentes avec le même nom
    await BlockchainConfig.updateMany(
      { name, active: true },
      { active: false }
    );
    
    // Créer une nouvelle configuration active
    const config = await BlockchainConfig.create({
      name,
      contractAddress,
      deploymentDate: new Date(),
      active: true
    });
    
    return config;
  } catch (error) {
    console.error('Erreur lors de l\'enregistrement de l\'adresse du contrat:', error);
    throw error;
  }
}

/**
 * Récupère l'adresse du contrat actif
 * @param {string} name - Nom de la configuration (par défaut: 'default')
 * @returns {Promise<string>} - L'adresse du contrat
 */
async function getContractAddress(name = 'default') {
  try {
    const config = await BlockchainConfig.findOne({ name, active: true });
    
    if (!config) {
      throw new Error(`Aucune configuration active trouvée pour '${name}'`);
    }
    
    return config.contractAddress;
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'adresse du contrat:', error);
    throw error;
  }
}

/**
 * Liste toutes les configurations blockchain
 * @returns {Promise<Array>} - Liste des configurations
 */
async function listConfigurations() {
  try {
    return await BlockchainConfig.find().sort({ deploymentDate: -1 });
  } catch (error) {
    console.error('Erreur lors de la récupération des configurations:', error);
    throw error;
  }
}

module.exports = {
  saveContractAddress,
  getContractAddress,
  listConfigurations
};