const { connectDB, createTestUser, cleanup } = require('./setup');
const { 
  soumettreDemandeCredit, 
  mettreAJourStatutPret
} = require('../models/portefeuilleService');
const {
  creerNotification,
  notifierChangementStatutPret,
  notifierRetardPaiement,
  getNotificationsUtilisateur,
  marquerCommeLue
} = require('../models/notificationService');

async function testNotifications() {
  try {
    await connectDB();
    
    // Créer un utilisateur de test
    const user = await createTestUser('Client Notifications', 'notifications@test.com');
    
    // Test 1: Créer une notification simple
    console.log('\n--- Test 1: Créer une notification simple ---');
    const notification = await creerNotification(
      user._id,
      'Test de notification',
      'Ceci est un message de test',
      'info',
      { test: true }
    );
    console.log('Notification créée:', notification);
    
    // Test 2: Créer un prêt et notifier un changement de statut
    console.log('\n--- Test 2: Notifier un changement de statut de prêt ---');
    const pret = await soumettreDemandeCredit(
      user._id,
      1800, // montant
      24,   // durée en mois
      'Prêt pour test de notifications'
    );
    console.log('Prêt créé:', pret._id);
    
    const ancienStatut = pret.statut;
    await mettreAJourStatutPret(pret._id, 'approuvé', 'Approuvé pour test');
    
    const notifStatut = await notifierChangementStatutPret(
      pret._id,
      user._id,
      ancienStatut,
      'approuvé'
    );
    console.log('Notification de changement de statut créée:', notifStatut);
    
    // Test 3: Notifier un retard de paiement
    console.log('\n--- Test 3: Notifier un retard de paiement ---');
    const notifRetard = await notifierRetardPaiement(
      user._id,
      pret._id,
      500 // montant en retard
    );
    console.log('Notification de retard créée:', notifRetard);
    
    // Test 4: Récupérer les notifications de l'utilisateur
    console.log('\n--- Test 4: Récupérer les notifications de l\'utilisateur ---');
    const notifications = await getNotificationsUtilisateur(user._id);
    console.log(`L'utilisateur a ${notifications.length} notifications non lues:`);
    notifications.forEach((notif, index) => {
      console.log(`[${index + 1}] ${notif.titre}: ${notif.message}`);
    });
    
    // Test 5: Marquer une notification comme lue
    if (notifications.length > 0) {
      console.log('\n--- Test 5: Marquer une notification comme lue ---');
      const notifLue = await marquerCommeLue(notifications[0]._id);
      console.log('Notification marquée comme lue:', notifLue);
      
      // Vérifier les notifications non lues restantes
      const notificationsRestantes = await getNotificationsUtilisateur(user._id);
      console.log(`L'utilisateur a maintenant ${notificationsRestantes.length} notifications non lues`);
    }
    
    console.log('\n✅ Tests de notifications terminés avec succès');
  } catch (err) {
    console.error('❌ Erreur lors des tests:', err);
  } finally {
    await cleanup();
  }
}

testNotifications();