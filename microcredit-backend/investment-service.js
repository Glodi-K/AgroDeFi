const fs = require('fs');
const path = require('path');

// Lire la configuration Ganache
function loadGanacheConfig() {
    const configPath = path.join(__dirname, 'ganache-config.json');
    if (fs.existsSync(configPath)) {
        return JSON.parse(fs.readFileSync(configPath, 'utf8'));
    }
    return null;
}

// Service simple pour les investissements
class InvestmentService {
    constructor() {
        this.config = loadGanacheConfig();
        if (!this.config) {
            console.warn('⚠️ Configuration Ganache non trouvée. Exécutez setup-ganache.js');
        }
    }

    // Simuler un investissement
    async createInvestment(amount, duration, interestRate) {
        try {
            // Simulation simple sans blockchain réelle
            const investment = {
                id: Date.now(),
                amount: parseFloat(amount),
                duration: parseInt(duration),
                interestRate: parseFloat(interestRate),
                startDate: new Date(),
                status: 'active',
                expectedReturn: (amount * interestRate * duration) / (100 * 12)
            };

            console.log('✅ Investissement simulé créé:', investment);
            return investment;
        } catch (error) {
            console.error('❌ Erreur création investissement:', error);
            throw error;
        }
    }

    // Obtenir les fonds totaux (simulation)
    getTotalFunds() {
        return this.config ? '10000.0' : '0.0';
    }

    // Obtenir les comptes disponibles
    getAccounts() {
        return this.config ? this.config.accounts : [];
    }

    // Obtenir l'adresse du contrat
    getContractAddress() {
        return this.config ? this.config.contractAddress : null;
    }
}

module.exports = InvestmentService;