const { ethers } = require('ethers');

const provider = new ethers.JsonRpcProvider('http://127.0.0.1:7545');

async function checkAccounts() {
    try {
        console.log('🔍 Vérification des comptes Ganache...\n');
        
        // Comptes Ganache typiques
        const accounts = [
            '0x5B38Da6a701c568545dCfcB03FcB875f56beddC4',
            '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2', 
            '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
            '0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB',
            '0x617F2E2fD72FD9D5503197092aC168c91465E7f2'
        ];
        
        for (let i = 0; i < accounts.length; i++) {
            const balance = await provider.getBalance(accounts[i]);
            const balanceEth = ethers.formatEther(balance);
            console.log(`Compte ${i}: ${accounts[i]}`);
            console.log(`Solde: ${balanceEth} ETH\n`);
        }
        
        console.log('💡 Utilisez un compte avec 100 ETH pour les transactions !');
        
    } catch (error) {
        console.error('❌ Erreur:', error.message);
    }
}

checkAccounts();