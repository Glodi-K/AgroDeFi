const { connectDB, createTestUser, cleanup } = require('./setup');
const { 
  soumettreDemandeCredit, 
  mettreAJourStatutPret, 
  effectuerRemboursement,
  consulterHistoriqueTransactions
} = require('../models/portefeuilleService');

async function testRemboursement() {
  try {
    await connectDB();
    
    // Créer un utilisateur de test
    const user = await createTestUser('Client Remboursement', 'remboursement@test.com');
    
    // Test préalable: Créer et approuver un prêt
    console.log('\n--- Test préalable: Créer et approuver un prêt ---');
    const pret = await soumettreDemandeCredit(
      user._id,
      2000, // montant
      24,   // durée en mois
      'Financement projet'
    );
    console.log('Prêt créé:', pret);
    
    const pretApprouve = await mettreAJourStatutPret(
      pret._id,
      'approuvé',
      'Prêt approuvé pour test'
    );
    console.log('Prêt approuvé:', pretApprouve);
    
    // Test 1: Effectuer un remboursement
    console.log('\n--- Test 1: Effectuer un remboursement ---');
    const remboursement = await effectuerRemboursement(
      user._id,
      pret._id,
      500, // montant du remboursement
      'mobile'
    );
    console.log('Remboursement effectué:', remboursement);
    
    // Test 2: Effectuer un second remboursement
    console.log('\n--- Test 2: Effectuer un second remboursement ---');
    const remboursement2 = await effectuerRemboursement(
      user._id,
      pret._id,
      300, // montant du remboursement
      'banque'
    );
    console.log('Second remboursement effectué:', remboursement2);
    
    // Test 3: Consulter l'historique des transactions
    console.log('\n--- Test 3: Consulter l\'historique des transactions ---');
    const historique = await consulterHistoriqueTransactions(user._id);
    console.log('Historique des transactions:', historique);
    
    console.log('\n✅ Tests de remboursement terminés avec succès');
  } catch (err) {
    console.error('❌ Erreur lors des tests:', err);
  } finally {
    await cleanup();
  }
}

testRemboursement();