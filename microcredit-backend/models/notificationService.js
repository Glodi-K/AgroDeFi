const Notification = require('./notification');
const Utilisateur = require('./user');

/**
 * Créer une notification pour un utilisateur
 */
async function creerNotification(utilisateurId, titre, message, type = 'info', donnees = {}) {
  const notification = await Notification.create({
    utilisateur: utilisateurId,
    titre,
    message,
    type,
    donnees
  });
  
  return notification;
}

/**
 * Créer une notification pour un changement de statut de prêt
 */
async function notifierChangementStatutPret(pretId, utilisateurId, ancienStatut, nouveauStatut) {
  let titre, message, type;
  
  switch (nouveauStatut) {
    case 'approuvé':
      titre = 'Prêt approuvé';
      message = 'Votre demande de prêt a été approuvée. Les fonds seront bientôt disponibles.';
      type = 'success';
      break;
    case 'rejeté':
      titre = 'Prêt rejeté';
      message = 'Votre demande de prêt a été rejetée. Contactez-nous pour plus d\'informations.';
      type = 'error';
      break;
    case 'remboursé':
      titre = 'Prêt remboursé';
      message = 'Félicitations! Votre prêt a été entièrement remboursé.';
      type = 'success';
      break;
    default:
      titre = 'Statut de prêt mis à jour';
      message = `Le statut de votre prêt est passé de "${ancienStatut}" à "${nouveauStatut}".`;
      type = 'info';
  }
  
  return await creerNotification(utilisateurId, titre, message, type, { pretId });
}

/**
 * Notifier un utilisateur d'un retard de paiement
 */
async function notifierRetardPaiement(utilisateurId, pretId, montantEnRetard) {
  const titre = 'Retard de paiement';
  const message = `Vous avez un retard de paiement de ${montantEnRetard} sur votre prêt. Veuillez régulariser votre situation dès que possible.`;
  
  return await creerNotification(utilisateurId, titre, message, 'warning', { 
    pretId, 
    montantEnRetard 
  });
}

/**
 * Récupérer les notifications d'un utilisateur
 */
async function getNotificationsUtilisateur(utilisateurId, lues = false) {
  return await Notification.find({ 
    utilisateur: utilisateurId,
    lue: lues
  }).sort({ dateCreation: -1 });
}

/**
 * Marquer une notification comme lue
 */
async function marquerCommeLue(notificationId) {
  const notification = await Notification.findById(notificationId);
  if (!notification) throw new Error('Notification non trouvée');
  
  notification.lue = true;
  await notification.save();
  
  return notification;
}

module.exports = {
  creerNotification,
  notifierChangementStatutPret,
  notifierRetardPaiement,
  getNotificationsUtilisateur,
  marquerCommeLue
};