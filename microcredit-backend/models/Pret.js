const mongoose = require('mongoose');

const pretSchema = new mongoose.Schema({
    utilisateur: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Utilisateur',
        required: true
    },
    financeur: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Utilisateur'
    },
    montant: {
        type: Number,
        required: true
    },
    duree: {
        type: Number,
        required: true
    },
    motif: {
        type: String,
        required: true
    },
    dateDebutSouhaitee: {
        type: Date,
        required: true
    },
    garantie: {
        type: String
    },
    rythmeRemboursement: {
        type: String,
        enum: ['mensuel', 'trimestriel', 'semestriel', 'annuelle'],
        default: 'mensuel'
    },
    dateDemande: {
        type: Date,
        default: Date.now
    },
    statut: {
        type: String,
        enum: ['en attente', 'approuvé', 'rejeté', 'remboursé'],
        default: 'en attente'
    },
    montantRembourse: {
        type: Number,
        default: 0
    },
    tauxInteret: {
        type: Number,
        default: 0
    },
    dateApprobation: {
        type: Date
    },
    dateRejet: {
        type: Date
    }
});

module.exports = mongoose.model('Pret', pretSchema);