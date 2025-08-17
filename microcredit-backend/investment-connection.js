const { ethers } = require('ethers');

// Connexion à Ganache
const provider = new ethers.JsonRpcProvider('http://127.0.0.1:7545');

// ABI du nouveau contrat
const contractABI = [
    "function invest(uint256 interestRate) payable",
    "function createLoan(uint256 amount, uint256 interestRate)",
    "function approveLoan(uint256 loanId)",
    "function fundLoan(uint256 loanId)",
    "function getTotalFunds() view returns (uint256)",
    "function getInvestmentCount() view returns (uint256)",
    "function getLoanCount() view returns (uint256)",
    "function getInvestment(uint256 investmentId) view returns (tuple(uint256,address,uint256,uint256,uint256,bool))",
    "function getLoan(uint256 loanId) view returns (tuple(uint256,address,uint256,uint256,bool,bool,uint256))",
    "event InvestmentMade(uint256 investmentId, address investor, uint256 amount, uint256 interestRate)",
    "event LoanCreated(uint256 loanId, address borrower, uint256 amount)",
    "event LoanFunded(uint256 loanId, uint256 amount, address borrower)"
];

// Adresse du contrat
const CONTRACT_ADDRESS = '0x6b8b2bd94722c78be77fc1a69c07fc024c4ec35c';

// Clé privée admin - compte owner du contrat
const ADMIN_PRIVATE_KEY = '0x064824127dc5cba7cf7027aed080934f24cbdced5928889a57e3f1f3a4acb8dd';

// Créer le contrat
const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, provider);

// Créer un wallet
function createWallet(privateKey) {
    return new ethers.Wallet(privateKey, provider);
}

// Faire un investissement
async function makeInvestment(amount, interestRate, privateKey) {
    try {
        const wallet = createWallet(privateKey);
        const contractWithSigner = contract.connect(wallet);
        
        const tx = await contractWithSigner.invest(interestRate, {
            value: ethers.parseEther(amount.toString())
        });
        const receipt = await tx.wait();
        
        console.log('✅ Investissement réalisé:', receipt.hash);
        return receipt;
    } catch (error) {
        console.error('❌ Erreur investissement:', error.message);
        throw error;
    }
}

// Obtenir le nonce correct
async function getNonce(wallet) {
    return await provider.getTransactionCount(wallet.address, 'pending');
}

// Créer un prêt
async function createLoanOnBlockchain(amount, interestRate, privateKey) {
    try {
        const wallet = createWallet(privateKey);
        const contractWithSigner = contract.connect(wallet);
        
        const tx = await contractWithSigner.createLoan(amount, interestRate, {
            nonce: await getNonce(wallet),
            gasLimit: 300000
        });
        const receipt = await tx.wait();
        
        console.log('✅ Prêt créé sur blockchain:', receipt.hash);
        return receipt;
    } catch (error) {
        console.error('❌ Erreur création prêt:', error.message);
        throw error;
    }
}

// Approuver un prêt
async function approveLoanOnBlockchain(loanId) {
    try {
        const wallet = createWallet(ADMIN_PRIVATE_KEY);
        const contractWithSigner = contract.connect(wallet);
        
        const tx = await contractWithSigner.approveLoan(loanId);
        const receipt = await tx.wait();
        
        console.log('✅ Prêt approuvé:', receipt.hash);
        return receipt;
    } catch (error) {
        console.error('❌ Erreur approbation:', error.message);
        throw error;
    }
}

// Financer un prêt
async function fundLoanOnBlockchain(loanId) {
    try {
        const wallet = createWallet(ADMIN_PRIVATE_KEY);
        const contractWithSigner = contract.connect(wallet);
        
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const tx = await contractWithSigner.fundLoan(loanId);
        const receipt = await tx.wait();
        
        console.log('✅ Prêt financé:', receipt.hash);
        return receipt;
    } catch (error) {
        console.error('❌ Erreur financement:', error.message);
        throw error;
    }
}

// Obtenir les fonds totaux
async function getTotalFunds() {
    try {
        const funds = await contract.getTotalFunds();
        return funds.toString();
    } catch (error) {
        console.error('❌ Erreur lecture fonds:', error.message);
        throw error;
    }
}

// Obtenir le nombre de prêts
async function getLoanCount() {
    try {
        const count = await contract.getLoanCount();
        return count.toString();
    } catch (error) {
        console.error('❌ Erreur lecture count:', error.message);
        throw error;
    }
}

// Obtenir le nombre d'investissements
async function getInvestmentCount() {
    try {
        const count = await contract.getInvestmentCount();
        return count.toString();
    } catch (error) {
        console.error('❌ Erreur lecture investissements:', error.message);
        throw error;
    }
}

module.exports = {
    makeInvestment,
    createLoanOnBlockchain,
    approveLoanOnBlockchain,
    fundLoanOnBlockchain,
    getTotalFunds,
    getLoanCount,
    getInvestmentCount
};