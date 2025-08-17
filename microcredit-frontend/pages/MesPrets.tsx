import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { pretService, type Pret } from '../services/api';
import { Clock, CheckCircle, XCircle, DollarSign, Calendar } from 'lucide-react';

// Fonction pour calculer le taux d'intérêt en fonction du montant
const calculerTauxInteret = (montant: number): number => {
  if (montant < 500) return 18.0;
  if (montant < 1000) return 16.5;
  if (montant < 5000) return 14.0;
  if (montant < 10000) return 12.0;
  if (montant < 50000) return 10.0;
  return 8.5; // Pour les montants >= 50 000$
};

// Fonction pour calculer le montant total à rembourser
const calculerMontantTotal = (montant: number, duree: number, tauxInteret: number): number => {
  const interets = (montant * tauxInteret * duree) / 1200; // 1200 = 100 (pourcentage) * 12 (mois)
  return montant + interets;
};

const MesPrets: React.FC = () => {
  const { userData } = useUser();
  const [prets, setPrets] = useState<Pret[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const chargerMesPrets = async () => {
      if (!userData?.id) return;
      
      try {
        setLoading(true);
        const mesPrets = await pretService.obtenirPretsUtilisateur(userData.id);
        setPrets(mesPrets);
      } catch (err) {
        console.error('Erreur lors du chargement des prêts:', err);
      } finally {
        setLoading(false);
      }
    };

    chargerMesPrets();
  }, [userData]);

  const getStatutColor = (statut: string) => {
    switch (statut) {
      case 'approuvé': return 'bg-green-200 text-green-800';
      case 'rejeté': return 'bg-red-200 text-red-800';
      default: return 'bg-yellow-200 text-yellow-800';
    }
  };

  const getStatutIcon = (statut: string) => {
    switch (statut) {
      case 'approuvé': return <CheckCircle size={16} className="mr-1" />;
      case 'rejeté': return <XCircle size={16} className="mr-1" />;
      default: return <Clock size={16} className="mr-1" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-primary-700">Chargement de vos prêts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl md:text-4xl font-extrabold text-primary-800 mb-8">Mes Demandes de Prêt</h1>

        {prets.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <DollarSign className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Aucune demande de prêt</h3>
            <p className="text-gray-600 mb-6">Vous n'avez pas encore fait de demande de prêt.</p>
            <a 
              href="/formulaire-pret" 
              className="px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition"
            >
              Faire une demande
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {prets.map(pret => (
              <div key={pret._id} className="bg-white rounded-xl shadow-md p-6 border border-primary-200">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-primary-800">{pret.motif || 'Demande de prêt'}</h3>
                    <p className="text-gray-600">Demandé le {new Date(pret.dateDemande).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold flex items-center ${getStatutColor(pret.statut)}`}>
                    {getStatutIcon(pret.statut)}
                    {pret.statut === 'approuvé' ? 'Approuvé' :
                     pret.statut === 'rejeté' ? 'Rejeté' : 'En attente'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center">
                    <DollarSign className="text-green-600 mr-2" size={20} />
                    <div>
                      <p className="text-sm text-gray-600">Montant</p>
                      <p className="font-semibold">${pret.montant.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="text-blue-600 mr-2" size={20} />
                    <div>
                      <p className="text-sm text-gray-600">Durée</p>
                      <p className="font-semibold">{pret.duree} mois</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Remboursement</p>
                    <p className="font-semibold">{pret.rythmeRemboursement || 'Non spécifié'}</p>
                  </div>
                </div>

                {pret.garantie && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600">Garantie</p>
                    <p className="text-gray-800">{pret.garantie}</p>
                  </div>
                )}

                {pret.statut === 'approuvé' && (
                  <div className="bg-green-50 rounded-lg p-4 mt-4">
                    <h4 className="font-semibold text-green-800 mb-2">🎉 Prêt approuvé !</h4>
                    <p className="text-sm text-green-700 mb-3">
                      Votre demande a été approuvée. Vous recevrez bientôt les détails pour la suite de la procédure.
                    </p>
                    
                    {/* Détails du remboursement avec taux d'intérêt */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                      <div className="bg-white p-3 rounded-lg border border-green-200">
                        <p className="text-xs text-gray-600">Taux d'intérêt applicable</p>
                        <p className="text-lg font-bold text-green-700">
                          {pret.tauxInteret || calculerTauxInteret(pret.montant)}%
                        </p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-green-200">
                        <p className="text-xs text-gray-600">Montant total à rembourser</p>
                        <p className="text-lg font-bold text-green-700">
                          {calculerMontantTotal(pret.montant, pret.duree, pret.tauxInteret || calculerTauxInteret(pret.montant)).toLocaleString()} FCFA
                        </p>
                      </div>
                    </div>
                    
                    <div className="border-t border-green-200 pt-3 mt-2">
                      <p className="text-sm font-medium text-green-800 flex items-center">
                        <DollarSign className="mr-2" size={16} />
                        Rappel sur le remboursement
                      </p>
                      <p className="text-sm text-green-700 mt-1">
                        Ce prêt devra être remboursé avec intérêt selon les conditions acceptées. 
                        Le montant total à rembourser inclut le capital emprunté plus les intérêts calculés 
                        sur la durée du prêt.
                      </p>
                    </div>
                  </div>
                )}

                {pret.statut === 'rejeté' && (
                  <div className="bg-red-50 rounded-lg p-4 mt-4">
                    <h4 className="font-semibold text-red-800 mb-2">❌ Prêt rejeté</h4>
                    <p className="text-sm text-red-700">
                      Votre demande n'a pas pu être approuvée. Vous pouvez faire une nouvelle demande.
                    </p>
                  </div>
                )}

                {pret.statut === 'en attente' && (
                  <div className="bg-yellow-50 rounded-lg p-4 mt-4">
                    <h4 className="font-semibold text-yellow-800 mb-2">⏳ En cours d'examen</h4>
                    <p className="text-sm text-yellow-700">
                      Votre demande est en cours d'examen par nos experts. Vous serez notifié dès qu'une décision sera prise.
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MesPrets;