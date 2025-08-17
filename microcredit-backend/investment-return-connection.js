const { ethers } = require('ethers');

// Connexion à Ganache
const provider = new ethers.JsonRpcProvider('http://127.0.0.1:7545', {
    name: 'ganache',
    chainId: 1337,
    ensAddress: null
});

// ABI du contrat simplifié
const contractABI = [
    "function invest(uint256 interestRate, uint256 durationMonths) payable",
    "function createLoan(uint256 amount, uint256 interestRate, uint256 durationMonths)",
    "function approveLoan(uint256 loanId)",
    "function fundLoan(uint256 loanId)",
    "function getTotalFunds() view returns (uint256)",
    "function getInvestmentCount() view returns (uint256)",
    "function getLoanCount() view returns (uint256)",
    "function getInvestorInvestments(address investor) view returns (uint256[])",
    "event InvestmentMade(uint256 investmentId, address investor, uint256 amount, uint256 interestRate, uint256 duration)",
    "event LoanCreated(uint256 loanId, address borrower, uint256 amount, uint256 interestRate, uint256 duration)"
];

// Adresse du contrat
const CONTRACT_ADDRESS = 'SERA_MIS_A_JOUR_APRES_DEPLOIEMENT';
exports.CONTRACT_ADDRESS = CONTRACT_ADDRESS;

// Clés privées - owner du contrat
const ADMIN_PRIVATE_KEY = '0x4f3edf983ac636a65a842ce7c78d9aa706d3b113bce9c46f30d7d21715b23b1d';

// Créer le contrat
const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, provider);

function createWallet(privateKey) {
    return new ethers.Wallet(privateKey, provider);
}

async function getNonce(wallet) {
    return await provider.getTransactionCount(wallet.address, 'pending');
}

// Faire un investissement avec durée
async function makeInvestmentWithDuration(amount, interestRate, durationMonths, privateKey) {
    try {
        const wallet = createWallet(privateKey);
        const contractWithSigner = contract.connect(wallet);
        
        // Ensure amount is a valid integer for blockchain
        // If amount is already a string, use it directly, otherwise convert and ensure it's an integer
        const amountValue = typeof amount === 'string' ? amount : Math.floor(Number(amount)).toString();
        
        const tx = await contractWithSigner.invest(interestRate, durationMonths, {
            value: ethers.parseEther(amountValue),
            nonce: await getNonce(wallet),
            gasLimit: 300000
        });
        const receipt = await tx.wait();
        
        console.log('✅ Investissement réalisé:', receipt.hash);
        return receipt;
    } catch (error) {
        console.error('❌ Erreur investissement:', error.message);
        throw error;
    }
}

// Créer un prêt avec durée
async function createLoanWithDuration(amount, interestRate, durationMonths, privateKey) {
    try {
        const wallet = createWallet(privateKey);
        const contractWithSigner = contract.connect(wallet);
        
        const tx = await contractWithSigner.createLoan(amount, interestRate, durationMonths, {
            nonce: await getNonce(wallet),
            gasLimit: 300000
        });
        const receipt = await tx.wait();
        
        console.log('✅ Prêt créé:', receipt.hash);
        return receipt;
    } catch (error) {
        console.error('❌ Erreur création prêt:', error.message);
        throw error;
    }
}

// Obtenir les investissements d'un investisseur
async function getInvestorInvestments(investorAddress) {
    try {
        const investments = await contract.getInvestorInvestments(investorAddress);
        return investments.map(id => id.toString());
    } catch (error) {
        console.error('❌ Erreur lecture investissements:', error.message);
        throw error;
    }
}

// Fonctions existantes
async function approveLoanOnBlockchain(loanId) {
    try {
        const wallet = createWallet(ADMIN_PRIVATE_KEY);
        const contractWithSigner = contract.connect(wallet);
        
        const tx = await contractWithSigner.approveLoan(loanId, {
            nonce: await getNonce(wallet),
            gasLimit: 300000
        });
        const receipt = await tx.wait();
        
        console.log('✅ Prêt approuvé:', receipt.hash);
        return receipt;
    } catch (error) {
        console.error('❌ Erreur approbation:', error.message);
        throw error;
    }
}

async function fundLoanOnBlockchain(loanId) {
    try {
        const wallet = createWallet(ADMIN_PRIVATE_KEY);
        const contractWithSigner = contract.connect(wallet);
        
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const tx = await contractWithSigner.fundLoan(loanId, {
            nonce: await getNonce(wallet),
            gasLimit: 300000
        });
        const receipt = await tx.wait();
        
        console.log('✅ Prêt financé:', receipt.hash);
        return receipt;
    } catch (error) {
        console.error('❌ Erreur financement:', error.message);
        throw error;
    }
}

async function getTotalFunds() {
    try {
        const funds = await contract.getTotalFunds();
        // Convertir les wei en ether pour afficher un montant correct
        return ethers.formatEther(funds);
    } catch (error) {
        console.error('❌ Erreur lecture fonds:', error.message);
        throw error;
    }
}

async function getLoanCount() {
    try {
        const count = await contract.getLoanCount();
        return count.toString();
    } catch (error) {
        console.error('❌ Erreur lecture count:', error.message);
        throw error;
    }
}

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
    makeInvestmentWithDuration,
    createLoanWithDuration,
    getInvestorInvestments,
    approveLoanOnBlockchain,
    fundLoanOnBlockchain,
    getTotalFunds,
    getLoanCount,
    getInvestmentCount
};