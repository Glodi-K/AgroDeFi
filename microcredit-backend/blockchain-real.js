const Web3 = require('web3');

// Configuration Ganache
const GANACHE_URL = 'http://127.0.0.1:7545';
const PRIVATE_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';

let web3;
let account;

// Initialiser Web3
try {
  web3 = new Web3(GANACHE_URL);
  account = web3.eth.accounts.privateKeyToAccount(PRIVATE_KEY);
  web3.eth.accounts.wallet.add(account);
  console.log('✅ Blockchain connectée:', account.address);
} catch (error) {
  console.error('❌ Erreur connexion blockchain:', error.message);
  web3 = null;
}

// Approuver un prêt sur blockchain
async function approuverPretBlockchain(pretId, montant) {
  if (!web3) {
    throw new Error('Blockchain non disponible');
  }
  
  try {
    // Transaction simple sur Ganache
    const tx = await web3.eth.sendTransaction({
      from: account.address,
      to: '0x0000000000000000000000000000000000000001', // Adresse de burn
      value: web3.utils.toWei('0.001', 'ether'), // Frais symboliques
      gas: 21000,
      data: web3.utils.toHex(`LOAN_APPROVED:${pretId}:${montant}`)
    });
    
    console.log('✅ Transaction blockchain:', tx.transactionHash);
    return tx.transactionHash;
  } catch (error) {
    console.error('❌ Erreur transaction:', error.message);
    throw error;
  }
}

module.exports = {
  approuverPretBlockchain,
  isConnected: () => !!web3
};