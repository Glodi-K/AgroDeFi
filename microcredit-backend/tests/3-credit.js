const { connectDB, createTestUser, cleanup } = require('./setup');
const { approuverPret, soumettreDemandeCredit } = require('../models/portefeuilleService');

async function testCredit() {
  try {
    await connectDB();
    
    // Créer un utilisateur de test
    const user = await createTestUser('Client Credit', 'credit@test.com');
    
    // Test 1: Soumettre une demande de prêt d'abord
    console.log('\n--- Test préalable: Soumettre une demande de prêt ---');
    const pret = await soumettreDemandeCredit(
      user._id,
      1500, // montant
      18,   // durée en mois
      'Financement commerce'
    );
    console.log('Prêt créé:', pret);
    
    // Test 2: Approuver un prêt (créer un crédit)
    console.log('\n--- Test: Approuver un prêt (créer un crédit) ---');
    const resultat = await approuverPret(
      user._id,
      pret.montant,
      'Décaissement du prêt pour commerce'
    );
    console.log('Crédit créé:', resultat.credit);
    console.log('Portefeuille mis à jour:', resultat.portefeuille);
    
    console.log('\n✅ Tests de crédit terminés avec succès');
  } catch (err) {
    console.error('❌ Erreur lors des tests:', err);
  } finally {
    await cleanup();
  }
}

testCredit();