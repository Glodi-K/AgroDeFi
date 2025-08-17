import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import { Navigate, Link } from 'react-router-dom';
import { DollarSign, Calendar, FileText, TrendingUp, Users, AlertCircle } from 'lucide-react';

const FinanceurForm: React.FC = () => {
  const { isAuthenticated, userType, userId } = useUser();
  const [formData, setFormData] = useState({
    montant: '',
    duree: '',
    tauxInteret: '',
    typeFinancement: '',
    secteurCible: '',
    criteres: '',
    garanties: '',
    description: '',
    frequenceRemboursement: '',
    periodeGrace: ''
  });

  // Rediriger vers la page de connexion si l'utilisateur n'est pas authentifié
  if (!isAuthenticated || userType !== 'financeur') {
    return <Navigate to="/login" />;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Importer le service API
      const { pretService } = await import('../services/api');
      
      // Préparer les données du prêt
      const pretData = {
        montant: parseFloat(formData.montant),
        duree: parseInt(formData.duree),
        tauxInteret: parseFloat(formData.tauxInteret),
        motif: formData.typeFinancement,
        dateDebutSouhaitee: new Date().toISOString(),
        garantie: formData.garanties,
        rythmeRemboursement: formData.frequenceRemboursement || 'mensuel',
        description: formData.description,
        financeurId: userId // Associer le financeur au prêt
      };
      
      // Soumettre le prêt
      const response = await pretService.creerPret(pretData);
      console.log('Proposition de financement soumise:', response);
      alert('Votre proposition de financement a été soumise avec succès !');
      
      // Réinitialiser le formulaire
      setFormData({
        montant: '',
        duree: '',
        tauxInteret: '',
        typeFinancement: '',
        secteurCible: '',
        criteres: '',
        garanties: '',
        description: '',
        frequenceRemboursement: '',
        periodeGrace: ''
      });
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
      alert('Erreur lors de la soumission de la proposition. Veuillez réessayer.');
    }
  };

  return (
    <div className="min-h-screen bg-primary-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-2xl md:text-4xl font-extrabold text-primary-800 mb-2">Proposition de Financement</h1>
            <p className="text-gray-600">Créez une nouvelle offre de financement pour les clients</p>
          </div>
          <Link 
            to="/financeur-dashboard" 
            className="mt-4 md:mt-0 px-4 py-2 md:px-6 md:py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg shadow-md hover:bg-gray-300 transition"
          >
            Retour au tableau de bord
          </Link>
        </div>

        <div className="bg-white shadow-xl rounded-lg p-4 md:p-8 border border-primary-200">
          <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
            {/* Informations de base */}
            <div className="border-b border-primary-200 pb-6 md:pb-8">
              <h2 className="text-xl md:text-2xl font-bold text-primary-800 mb-4 md:mb-6 flex items-center">
                <DollarSign className="mr-2 text-primary-600" size={24} />
                Détails du financement
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div>
                  <label className="block font-semibold mb-2 text-primary-900">
                    Montant disponible ($) *
                  </label>
                  <input
                    type="number"
                    name="montant"
                    value={formData.montant}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Ex: 1000000"
                    required
                  />
                </div>
                
                <div>
                  <label className="block font-semibold mb-2 text-primary-900">
                    Durée maximale (mois) *
                  </label>
                  <select
                    name="duree"
                    value={formData.duree}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    required
                  >
                    <option value="">Sélectionner la durée</option>
                    <option value="6">6 mois</option>
                    <option value="12">12 mois</option>
                    <option value="18">18 mois</option>
                    <option value="24">24 mois</option>
                    <option value="36">36 mois</option>
                  </select>
                </div>
                
                <div>
                  <label className="block font-semibold mb-2 text-primary-900">
                    Taux d'intérêt (%) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    name="tauxInteret"
                    value={formData.tauxInteret}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Ex: 12.5"
                    required
                  />
                </div>
                
                <div>
                  <label className="block font-semibold mb-2 text-primary-900">
                    Type de financement *
                  </label>
                  <select
                    name="typeFinancement"
                    value={formData.typeFinancement}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    required
                  >
                    <option value="">Sélectionner le type</option>
                    <option value="equipement">Équipement</option>
                    <option value="semences">Semences et intrants</option>
                    <option value="irrigation">Système d'irrigation</option>
                    <option value="stockage">Infrastructure de stockage</option>
                    <option value="general">Financement général</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Critères et conditions */}
            <div className="border-b border-primary-200 pb-6 md:pb-8">
              <h2 className="text-xl md:text-2xl font-bold text-primary-800 mb-4 md:mb-6 flex items-center">
                <FileText className="mr-2 text-primary-600" size={24} />
                Critères et conditions
              </h2>
              
              <div className="space-y-4 md:space-y-6">
                <div>
                  <label className="block font-semibold mb-2 text-primary-900">
                    Secteur ciblé
                  </label>
                  <select
                    name="secteurCible"
                    value={formData.secteurCible}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">Tous les secteurs</option>
                    <option value="cereales">Céréales</option>
                    <option value="legumes">Légumes</option>
                    <option value="fruits">Fruits</option>
                    <option value="elevage">Élevage</option>
                    <option value="aquaculture">Aquaculture</option>
                    <option value="agroforesterie">Agroforesterie</option>
                  </select>
                </div>
                
                <div>
                  <label className="block font-semibold mb-2 text-primary-900">
                    Critères d'éligibilité
                  </label>
                  <textarea
                    name="criteres"
                    value={formData.criteres}
                    onChange={handleChange}
                    rows={4}
                    className="w-full px-4 py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Décrivez les critères que doivent remplir les clients (expérience, superficie, localisation, etc.)"
                  />
                </div>
                
                <div>
                  <label className="block font-semibold mb-2 text-primary-900">
                    Garanties requises
                  </label>
                  <textarea
                    name="garanties"
                    value={formData.garanties}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-4 py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Spécifiez les garanties ou cautions demandées"
                  />
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-800 mb-2 flex items-center">
                    <Calendar className="mr-2 text-blue-600" size={18} />
                    Modalités de remboursement
                  </h3>
                  <p className="text-sm text-blue-700 mb-3">
                    Précisez comment l'agriculteur devra rembourser le prêt avec intérêt. Ces informations seront clairement communiquées aux emprunteurs.                    
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold mb-2 text-primary-900 text-sm">
                        Fréquence de remboursement
                      </label>
                      <select
                        name="frequenceRemboursement"
                        value={formData.frequenceRemboursement || ''}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="">Sélectionner une option</option>
                        <option value="mensuel">Mensuel</option>
                        <option value="trimestriel">Trimestriel</option>
                        <option value="semestriel">Semestriel</option>
                        <option value="annuel">Annuel</option>
                        <option value="fin">À la fin du prêt</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold mb-2 text-primary-900 text-sm">
                        Période de grâce (mois)
                      </label>
                      <input
                        type="number"
                        name="periodeGrace"
                        value={formData.periodeGrace || ''}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Ex: 3"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description et conditions */}
            <div className="pb-6 md:pb-8">
              <h2 className="text-xl md:text-2xl font-bold text-primary-800 mb-4 md:mb-6 flex items-center">
                <TrendingUp className="mr-2 text-primary-600" size={24} />
                Description de l'offre
              </h2>
              
              <div>
                <label className="block font-semibold mb-2 text-primary-900">
                  Description détaillée de votre proposition
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={5}
                  className="w-full px-4 py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Décrivez votre offre de financement, vos objectifs, et tout autre détail important pour les clients..."
                />
              </div>
            </div>

            {/* Résumé de l'offre */}
            {(formData.montant || formData.tauxInteret || formData.duree) && (
              <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 md:p-6">
                <h3 className="text-lg md:text-xl font-bold text-primary-800 mb-4 flex items-center">
                  <AlertCircle className="mr-2 text-primary-600" size={20} />
                  Résumé de votre offre
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {formData.montant && (
                    <div className="bg-white p-4 rounded-lg border border-primary-200">
                      <p className="text-sm text-gray-600">Montant disponible</p>
                      <p className="text-lg md:text-xl font-bold text-primary-700">
                        {parseInt(formData.montant).toLocaleString()} FCFA
                      </p>
                    </div>
                  )}
                  {formData.tauxInteret && (
                    <div className="bg-white p-4 rounded-lg border border-primary-200">
                      <p className="text-sm text-gray-600">Taux d'intérêt</p>
                      <p className="text-lg md:text-xl font-bold text-green-700">{formData.tauxInteret}%</p>
                    </div>
                  )}
                  {formData.duree && (
                    <div className="bg-white p-4 rounded-lg border border-primary-200">
                      <p className="text-sm text-gray-600">Durée maximale</p>
                      <p className="text-lg md:text-xl font-bold text-blue-700">{formData.duree} mois</p>
                    </div>
                  )}
                </div>
                
                {formData.montant && formData.tauxInteret && formData.duree && (
                  <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm font-medium text-yellow-800 flex items-center">
                      <AlertCircle className="mr-2 text-yellow-600" size={16} />
                      Remboursement avec intérêt
                    </p>
                    <p className="text-sm text-yellow-700 mt-1">
                      L'agriculteur devra rembourser le montant emprunté plus les intérêts calculés au taux de {formData.tauxInteret}% sur la durée du prêt.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Boutons d'action */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-primary-200">
              <button
                type="submit"
                className="flex-1 sm:flex-none px-6 md:px-8 py-3 md:py-4 bg-primary-600 text-white font-bold rounded-lg shadow-lg hover:bg-primary-700 transition-colors duration-300 flex items-center justify-center"
              >
                <Users className="mr-2" size={20} />
                Publier l'offre de financement
              </button>
              <button
                type="button"
                className="flex-1 sm:flex-none px-6 md:px-8 py-3 md:py-4 bg-gray-200 text-gray-700 font-bold rounded-lg shadow-lg hover:bg-gray-300 transition-colors duration-300"
              >
                Sauvegarder comme brouillon
              </button>
            </div>
          </form>
        </div>

        {/* Informations complémentaires */}
        <div className="mt-8 bg-white border border-primary-200 rounded-lg p-4 md:p-6">
          <h3 className="text-lg md:text-xl font-bold text-primary-800 mb-4">Informations importantes</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 text-sm">
            <div>
              <h4 className="font-semibold text-primary-700 mb-2">Processus de validation</h4>
              <p className="text-gray-600">
                Votre offre sera examinée par notre équipe avant publication. 
                Les clients pourront ensuite postuler directement.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-primary-700 mb-2">Suivi des demandes</h4>
              <p className="text-gray-600">
                Vous recevrez les candidatures dans votre tableau de bord et 
                pourrez gérer les approbations en temps réel.
              </p>
            </div>
            <div className="md:col-span-2 mt-2 border-t border-primary-100 pt-4">
              <h4 className="font-semibold text-primary-700 mb-2">Conditions de remboursement</h4>
              <p className="text-gray-600">
                Les agriculteurs seront clairement informés qu'ils doivent rembourser le montant emprunté avec les intérêts
                calculés selon le taux que vous avez défini. Assurez-vous que vos conditions de remboursement sont transparentes
                et conformes aux réglementations en vigueur.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceurForm;