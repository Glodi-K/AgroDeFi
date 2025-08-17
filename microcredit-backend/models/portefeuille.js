const mongoose = require('mongoose');

const portefeuilleSchema = new mongoose.Schema({
    utilisateur: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Utilisateur',
        required: true
    },
    solde: {
        type: Number,
        default: 0
    },
    devise: {
        type: String,
        default: 'USD'
    },
    derniereMaj: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Portefeuille', portefeuilleSchema);