const { RoleManager } = require('./setup-roles');

// Service d'investissement utilisant les rôles définis
class RoleBasedInvestmentService {
    constructor() {
        this.roleManager = new RoleManager();
    }

    // Créer un investissement depuis le compte financeur
    async createInvestment(amount, duration, interestRate) {
        const financeurAccount = this.roleManager.getFinanceurAccount();
        if (!financeurAccount) {
            throw new Error('Compte financeur non configuré');
        }

        const investment = {
            id: Date.now(),
            investorAddress: financeurAccount.address,
            investorRole: 'financeur',
            amount: parseFloat(amount),
            duration: parseInt(duration),
            interestRate: parseFloat(interestRate),
            startDate: new Date(),
            status: 'active',
            expectedReturn: (amount * interestRate * duration) / (100 * 12)
        };

        console.log('✅ Investissement créé par le financeur:', {
            address: financeurAccount.address,
            amount: investment.amount,
            expectedReturn: investment.expectedReturn
        });

        return investment;
    }

    // Créer un prêt depuis le compte client/agriculteur
    async createLoan(amount, duration, purpose) {
        const farmerAccount = this.roleManager.getFarmerAccount();
        if (!farmerAccount) {
            throw new Error('Compte agriculteur non configuré');
        }

        const loan = {
            id: Date.now(),
            borrowerAddress: farmerAccount.address,
            borrowerRole: 'farmer',
            amount: parseFloat(amount),
            duration: parseInt(duration),
            purpose,
            status: 'pending',
            createdDate: new Date()
        };

        console.log('✅ Demande de prêt créée par l\'agriculteur:', {
            address: farmerAccount.address,
            amount: loan.amount,
            purpose: loan.purpose
        });

        return loan;
    }

    // Obtenir les fonds de l'entreprise
    getTotalFunds() {
        const companyAccount = this.roleManager.getCompanyAccount();
        return companyAccount && companyAccount.assignedBalance ? companyAccount.assignedBalance.toString() : '0';
    }

    // Obtenir tous les comptes avec leurs rôles
    getAllAccountsWithRoles() {
        return this.roleManager.getAllAccounts();
    }

    // Obtenir un compte spécifique par rôle
    getAccountByRole(role) {
        return this.roleManager.getAccountByRole(role);
    }

    // Simuler un transfert entre comptes
    simulateTransfer(fromRole, toRole, amount) {
        const fromAccount = this.roleManager.getAccountByRole(fromRole);
        const toAccount = this.roleManager.getAccountByRole(toRole);

        if (!fromAccount || !toAccount) {
            throw new Error('Comptes non trouvés pour les rôles spécifiés');
        }

        const transfer = {
            id: Date.now(),
            from: {
                address: fromAccount.address,
                role: fromAccount.role,
                name: fromAccount.name
            },
            to: {
                address: toAccount.address,
                role: toAccount.role,
                name: toAccount.name
            },
            amount: parseFloat(amount),
            timestamp: new Date(),
            status: 'completed'
        };

        console.log('✅ Transfert simulé:', {
            from: `${fromAccount.name} (${fromAccount.address})`,
            to: `${toAccount.name} (${toAccount.address})`,
            amount: transfer.amount
        });

        return transfer;
    }
}

module.exports = RoleBasedInvestmentService;