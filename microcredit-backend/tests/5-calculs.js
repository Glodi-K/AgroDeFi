const { connectDB, createTestUser, cleanup } = require('./setup');
const { 
  soumettreDemandeCredit, 
  calculerInterets,
  genererCalendrierRemboursement
} = require('../models/portefeuilleService');

async function testCalculs() {
  try {
    await connectDB();
    
    // Créer un utilisateur de test
    const user = await createTestUser('Client Calculs', 'calculs@test.com');
    
    // Test préalable: Créer un prêt
    console.log('\n--- Test préalable: Créer un prêt ---');
    const pret = await soumettreDemandeCredit(
      user._id,
      3000, // montant
      36,   // durée en mois
      'Prêt pour test de calculs'
    );
    console.log('Prêt créé:', pret);
    
    // Test 1: Calculer les intérêts
    console.log('\n--- Test 1: Calculer les intérêts ---');
    const interets = await calculerInterets(pret._id);
    console.log('Calcul des intérêts:', interets);
    
    // Test 2: Générer un calendrier de remboursement
    console.log('\n--- Test 2: Générer un calendrier de remboursement ---');
    const calendrier = await genererCalendrierRemboursement(pret._id);
    console.log('Calendrier de remboursement (3 premières échéances):');
    console.log(calendrier.slice(0, 3));
    console.log(`Total: ${calendrier.length} échéances`);
    
    console.log('\n✅ Tests de calculs terminés avec succès');
  } catch (err) {
    console.error('❌ Erreur lors des tests:', err);
  } finally {
    await cleanup();
  }
}

testCalculs();