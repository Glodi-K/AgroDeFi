const { ethers } = require('ethers');
const fs = require('fs');

const GANACHE_URL = 'http://127.0.0.1:7545';

// Adresses réelles de votre workspace Ganache
const GANACHE_ACCOUNTS = [
    '0x43030d4247049B68f6efD723730936B59F898781', // Index 0 - Entreprise
    '0xBc2B5b2e60cC49e11A2CF96DD4b041C8e50cd7bB', // Index 1 - Client
    '0x7752c3Daf4112157A2dc482eb8179A1C4894fa6D', // Index 2 - Financeur
    '0xe947e06568967BC30B32C2003645Ece0D0C189dd', // Index 3 - Prêteur
    '0x0D869ca8021063fed476c19d4A1bAe9bc129E26a'  // Index 4 - Admin
];

// Configuration des rôles par position
const ROLES_CONFIG = {
    0: { name: 'Entreprise', initialBalance: 10000, role: 'company' },
    1: { name: 'Client/Agriculteur', role: 'farmer' },
    2: { name: 'Financeur', role: 'financeur' },
    3: { name: 'Prêteur', role: 'lender' },
    4: { name: 'Admin', role: 'admin' }
};

async function setupRoles() {
    console.log('=================================================');
    console.log('🎭 Configuration des rôles AgroDeFi');
    console.log('=================================================');
    
    try {
        // Connexion à Ganache
        const provider = new ethers.JsonRpcProvider(GANACHE_URL);
        await provider.getBlockNumber();
        console.log('✅ Connexion à Ganache réussie');
        
        // Récupérer les comptes directement depuis Ganache
        const accounts = [];
        console.log('\n👥 Attribution des rôles:');
        
        for (let i = 0; i < 5; i++) {
            try {
                // Utiliser les adresses réelles de votre workspace
                const address = GANACHE_ACCOUNTS[i];
                const balance = await provider.getBalance(address);
                const roleConfig = ROLES_CONFIG[i];
                
                const account = {
                    position: i,
                    address: address,
                    balance: ethers.formatEther(balance),
                    role: roleConfig.role,
                    name: roleConfig.name
                };
                
                // Ajouter le capital initial seulement pour l'entreprise
                if (roleConfig.initialBalance) {
                    account.assignedBalance = roleConfig.initialBalance;
                }
                
                accounts.push(account);
                
                console.log(`  [${i}] ${roleConfig.name}`);
                console.log(`      Adresse: ${account.address}`);
                console.log(`      Solde: ${parseFloat(account.balance).toFixed(2)} ETH`);
                if (roleConfig.initialBalance) {
                    console.log(`      Capital assigné: $${roleConfig.initialBalance}`);
                }
                console.log('');
                
            } catch (error) {
                console.error(`❌ Erreur pour le compte ${i}:`, error.message);
            }
        }
        
        // Configuration finale
        const config = {
            ganacheUrl: GANACHE_URL,
            accounts,
            setupDate: new Date().toISOString(),
            instructions: {
                company: "Compte #0 - Gère les fonds de l'entreprise ($10,000 initial)",
                farmer: "Compte #1 - Peut emprunter de l'argent",
                financeur: "Compte #2 - Peut prêter de l'argent",
                lender: "Compte #3 - Peut prêter de l'argent", 
                admin: "Compte #4 - Administration de la plateforme"
            }
        };
        
        // Sauvegarde
        fs.writeFileSync('./roles-config.json', JSON.stringify(config, null, 2));
        
        console.log('=================================================');
        console.log('✅ Configuration des rôles terminée!');
        console.log('=================================================');
        console.log('📄 Configuration sauvée dans: roles-config.json');
        console.log('\n🎯 Utilisation:');
        console.log('  • Entreprise (compte #0): Capital initial $10,000');
        console.log('  • Client (compte #1): Peut emprunter');
        console.log('  • Financeur (compte #2): Peut prêter');
        console.log('  • Prêteur (compte #3): Peut prêter');
        console.log('  • Admin (compte #4): Administration');
        
        return config;
        
    } catch (error) {
        console.error('❌ Erreur lors de la configuration:', error.message);
        return null;
    }
}

// Service pour récupérer les comptes par rôle
class RoleManager {
    constructor() {
        this.config = this.loadConfig();
    }
    
    loadConfig() {
        try {
            return JSON.parse(fs.readFileSync('./roles-config.json', 'utf8'));
        } catch (error) {
            console.warn('⚠️ Configuration des rôles non trouvée. Exécutez setup-roles.js');
            return null;
        }
    }
    
    getAccountByRole(role) {
        if (!this.config) return null;
        return this.config.accounts.find(account => account.role === role);
    }
    
    getCompanyAccount() {
        return this.getAccountByRole('company');
    }
    
    getFarmerAccount() {
        return this.getAccountByRole('farmer');
    }
    
    getFinanceurAccount() {
        return this.getAccountByRole('financeur');
    }
    
    getLenderAccount() {
        return this.getAccountByRole('lender');
    }
    
    getAdminAccount() {
        return this.getAccountByRole('admin');
    }
    
    getAllAccounts() {
        return this.config ? this.config.accounts : [];
    }
}

// Exécuter si appelé directement
if (require.main === module) {
    setupRoles().catch(console.error);
}

module.exports = { setupRoles, RoleManager };