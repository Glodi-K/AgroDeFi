const mongoose = require('mongoose');
const Utilisateur = require('../models/user');

// Fonction pour se connecter à la base de données
async function connectDB() {
  await mongoose.connect('mongodb://localhost:27017/microcredit', {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });
  console.log('✅ Connecté à MongoDB');
}

// Fonction pour créer un utilisateur de test
async function createTestUser(nom = 'Test User', email = 'test@example.com') {
  try {
    let user = await Utilisateur.findOne({ email });
    
    if (!user) {
      user = await Utilisateur.create({
        nom,
        email,
        motDePasse: 'password123',
        telephone: '+243123456789',
        adresse: 'Kinshasa, RDC'
      });
      console.log(`✅ Utilisateur créé: ${user.nom} (${user._id})`);
    } else {
      console.log(`✅ Utilisateur existant: ${user.nom} (${user._id})`);
    }
    
    return user;
  } catch (err) {
    console.error('❌ Erreur lors de la création de l\'utilisateur:', err);
    throw err;
  }
}

// Fonction pour nettoyer la base de données après les tests
async function cleanup() {
  await mongoose.disconnect();
  console.log('✅ Déconnecté de MongoDB');
}

module.exports = {
  connectDB,
  createTestUser,
  cleanup
};