const mongoose = require('mongoose');

const utilisateurSchema = new mongoose.Schema({
    nom: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    motDePasse: {
        type: String,
        required: true
    },
    telephone: {
        type: String
    },
    adresse: {
        type: String
    },
    typeUtilisateur: {
        type: String,
        required: true,
        enum: ['agriculteur', 'preteur', 'financeur', 'admin'],
        default: 'agriculteur'
    },
    // Champs spécifiques aux agriculteurs
    farmLocation: {
        type: String
    },
    farmingActivity: {
        type: String
    },
    farmSize: {
        type: String
    },
    yearsOfExperience: {
        type: String
    },
    nationalID: {
        type: String
    },
    // Champs spécifiques aux financeurs
    company: {
        type: String
    },
    position: {
        type: String
    },
    dateInscription: {
        type: Date,
        default: Date.now
    },
    blockchainAddress: {
        type: String
    }
});

module.exports = mongoose.model('Utilisateur', utilisateurSchema);