const { connectDB, createTestUser, cleanup } = require('./setup');
const { getOrCreatePortefeuille, afficherPortefeuilleComplet } = require('../models/portefeuilleService');

async function testPortefeuille() {
  try {
    await connectDB();
    
    // Créer un utilisateur de test
    const user = await createTestUser('Client Test', 'client@test.com');
    
    // Test 1: Créer un portefeuille
    console.log('\n--- Test 1: Créer un portefeuille ---');
    const portefeuille = await getOrCreatePortefeuille(user._id);
    console.log('Portefeuille créé:', portefeuille);
    
    // Test 2: Afficher le portefeuille complet
    console.log('\n--- Test 2: Afficher le portefeuille complet ---');
    const portefeuilleComplet = await afficherPortefeuilleComplet(user._id);
    console.log('Portefeuille complet:', portefeuilleComplet);
    
    console.log('\n✅ Tests de portefeuille terminés avec succès');
  } catch (err) {
    console.error('❌ Erreur lors des tests:', err);
  } finally {
    await cleanup();
  }
}

testPortefeuille();