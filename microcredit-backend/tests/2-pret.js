const { connectDB, createTestUser, cleanup } = require('./setup');
const { soumettreDemandeCredit, mettreAJourStatutPret } = require('../models/portefeuilleService');

async function testPret() {
  try {
    await connectDB();
    
    // Créer un utilisateur de test
    const user = await createTestUser('Client Pret', 'pret@test.com');
    
    // Test 1: Soumettre une demande de prêt
    console.log('\n--- Test 1: Soumettre une demande de prêt ---');
    const pret = await soumettreDemandeCredit(
      user._id,
      1000, // montant
      12,   // durée en mois
      'Achat équipement agricole'
    );
    console.log('Prêt créé:', pret);
    
    // Test 2: Mettre à jour le statut du prêt
    console.log('\n--- Test 2: Mettre à jour le statut du prêt ---');
    const pretMisAJour = await mettreAJourStatutPret(
      pret._id,
      'approuvé',
      'Prêt approuvé après analyse du dossier'
    );
    console.log('Prêt mis à jour:', pretMisAJour);
    
    console.log('\n✅ Tests de prêt terminés avec succès');
  } catch (err) {
    console.error('❌ Erreur lors des tests:', err);
  } finally {
    await cleanup();
  }
}

testPret();