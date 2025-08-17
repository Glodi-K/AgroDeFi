const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    utilisateur: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Utilisateur',
        required: true
    },
    pret: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pret',
        required: true
    },
    montant: {
        type: Number,
        required: true
    },
    type: {
        type: String,
        enum: ['remboursement', 'décaissement', 'frais', 'approbation'],
        required: true
    },
    methode: {
        type: String,
        enum: ['mobile', 'espèces', 'banque', 'blockchain'],
        default: 'mobile'
    },
    date: {
        type: Date,
        default: Date.now
    },
    statut: {
        type: String,
        enum: ['en attente', 'complété', 'échoué'],
        default: 'complété'
    },
    statutRemboursement: {
        type: String,
        enum: ['non remboursé', 'remboursement partiel', 'remboursé'],
        default: 'non remboursé'
    },
    transactionHash: {
        type: String,
        required: false
    }
});

module.exports = mongoose.model('Transaction', transactionSchema);