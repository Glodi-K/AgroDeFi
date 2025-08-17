const express = require('express');
const router = express.Router();
const WalletService = require('./models/walletService');

// Route pour réinitialiser les fonds
router.post('/reset-funds', async (req, res) => {
    try {
        // Réinitialiser le solde à 1,000,000
        const result = await WalletService.resetBalance(1000000);
        res.json({ 
            success: true, 
            message: 'Fonds réinitialisés avec succès', 
            newBalance: result.balance 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Erreur lors de la réinitialisation des fonds', 
            error: error.message 
        });
    }
});

module.exports = router;