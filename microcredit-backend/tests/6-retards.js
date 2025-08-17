const { connectDB, createTestUser, cleanup } = require('./setup');
const mongoose = require('mongoose');
const { 
  soumettreDemandeCredit, 
  mettreAJourStatutPret,
  verifierPretsEnRetard,
  calculerPenalites
} = require('../models/portefeuilleService');

async function testRetards() {
  try {
    await connectDB();
    
    // Créer un utilisateur de test
    const user = await createTestUser('Client Retards', 'retards@test.com');
    
    // Test préalable: Créer et approuver un prêt avec une date antérieure
    console.log('\n--- Test préalable: Créer un prêt avec date antérieure ---');
    const pret = await soumettreDemandeCredit(
      user._id,
      2500, // montant
      12,   // durée en mois
      'Prêt pour test de retards'
    );
    
    // Modifier la date de demande pour simuler un prêt ancien
    const pretId = pret._id;
    await mongoose.model('Pret').findByIdAndUpdate(pretId, {
      dateDemande: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 90 jours dans le passé
      statut: 'approuvé'
    });
    
    console.log('Prêt créé avec date antérieure:', pretId);
    
    // Test 1: Vérifier les prêts en retard
    console.log('\n--- Test 1: Vérifier les prêts en retard ---');
    const pretsEnRetard = await verifierPretsEnRetard();
    console.log(`Nombre de prêts en retard: ${pretsEnRetard.length}`);
    if (pretsEnRetard.length > 0) {
      console.log('Détails du premier prêt en retard:');
      console.log('- ID du prêt:', pretsEnRetard[0].pret._id);
      console.log('- Montant dû:', pretsEnRetard[0].montantDu);
      console.log('- Montant remboursé:', pretsEnRetard[0].montantRembourse);
      console.log('- Retard:', pretsEnRetard[0].retard);
    }
    
    // Test 2: Calculer les pénalités
    console.log('\n--- Test 2: Calculer les pénalités ---');
    const penalites = await calculerPenalites(pretId);
    console.log('Pénalités calculées:', penalites);
    
    console.log('\n✅ Tests de retards terminés avec succès');
  } catch (err) {
    console.error('❌ Erreur lors des tests:', err);
  } finally {
    await cleanup();
  }
}

testRetards();