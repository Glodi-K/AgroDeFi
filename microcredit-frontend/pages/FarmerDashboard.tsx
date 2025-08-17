import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { Navigate, Link } from 'react-router-dom';
import type { FarmerData } from '../context/UserContext';
import { pretService, type Pret } from '../services/api';
import { Calendar, Clock, AlertCircle, CreditCard, ArrowUpCircle, ArrowDownCircle, CheckCircle, XCircle, DollarSign } from 'lucide-react';
import RepaymentForm from '../components/RepaymentForm';

const FarmerDashboard: React.FC = () => {
  const { userData, isAuthenticated, userType, userId } = useUser();
  const [activeTab, setActiveTab] = useState('overview');
  const [prets, setPrets] = useState<Pret[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRepaymentForm, setShowRepaymentForm] = useState(false);
  const [selectedPret, setSelectedPret] = useState<Pret | null>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  
  const farmerData = userData as FarmerData;

  // Charger les données réelles des prêts
  useEffect(() => {
    const chargerPrets = async () => {
      try {
        setLoading(true);
        let pretsData;
        
        // Utiliser l'ID du contexte ou celui du profil
        const currentUserId = userId || farmerData?.id;
        
        if (!currentUserId) {
          setPrets([]);
          setError(null);
          return;
        }
        
        // Charger seulement les prêts de l'utilisateur connecté
        pretsData = await pretService.obtenirPretsUtilisateur(currentUserId);
        
        setPrets(pretsData || []);
        setError(null);
      } catch (err) {
        console.error('Erreur lors du chargement des prêts:', err);
        setPrets([]);
        setError('Impossible de charger vos données de prêts');
      } finally {
        setLoading(false);
      }
    };

    chargerPrets();
  }, [userId, farmerData?.id]);

  // Calculer les statistiques à partir des données réelles
  const statistiques = {
    totalEmprunte: prets.filter(p => p.statut === 'approuvé').reduce((sum, p) => sum + p.montant, 0),
    pretsActifs: prets.filter(p => p.statut === 'approuvé').length,
    pretsEnAttente: prets.filter(p => p.statut === 'en attente').length,
    pretsRejetes: prets.filter(p => p.statut === 'rejeté').length
  };

  const statusColors: Record<string, string> = {
    'en attente': 'bg-yellow-200 text-yellow-800',
    'approuvé': 'bg-green-200 text-green-800',
    'rejeté': 'bg-red-200 text-red-800',
    'actif': 'bg-blue-200 text-blue-800',
  };

  const statusLabels: Record<string, string> = {
    'en attente': 'En attente',
    'approuvé': 'Approuvé',
    'rejeté': 'Rejeté',
    'actif': 'Actif',
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-primary-700">Chargement des données...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-primary-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-50 p-4 md:p-8 relative">
      {/* Notification contextuelle */}
      {notification && (
        <div className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 max-w-md ${
          notification.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
        }`}>
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <p className="font-semibold mb-1">
                {notification.type === 'success' ? '✅ Succès' : '❌ Erreur'}
              </p>
              <p className="text-sm">{notification.message}</p>
            </div>
            <button 
              onClick={() => setNotification(null)}
              className="ml-3 text-white hover:text-gray-200"
            >
              ✕
            </button>
          </div>
        </div>
      )}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <h1 className="text-2xl md:text-4xl font-extrabold text-primary-800 mb-4 md:mb-0">Tableau de bord Client</h1>
        <Link to="/farmer-profile" className="px-4 py-2 md:px-6 md:py-3 bg-primary-600 text-white font-semibold rounded-lg shadow-md hover:bg-primary-700 transition">
          Voir mon profil
        </Link>
      </div>

      {/* Onglets de navigation */}
      <div className="bg-white rounded-xl shadow-xl overflow-hidden mb-8">
        <div className="flex border-b border-gray-200 overflow-x-auto">
          <button
            className={`px-6 py-3 font-medium text-sm focus:outline-none ${
              activeTab === 'overview'
                ? 'border-b-2 border-primary-500 text-primary-800'
                : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('overview')}
          >
            Vue d'ensemble
          </button>
          <button
            className={`px-6 py-3 font-medium text-sm focus:outline-none ${
              activeTab === 'loan-request'
                ? 'border-b-2 border-primary-500 text-primary-800'
                : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('loan-request')}
          >
            Demander un prêt
          </button>
          <button
            className={`px-6 py-3 font-medium text-sm focus:outline-none ${
              activeTab === 'loan-status'
                ? 'border-b-2 border-primary-500 text-primary-800'
                : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('loan-status')}
          >
            État des prêts
          </button>
          <button
            className={`px-6 py-3 font-medium text-sm focus:outline-none ${
              activeTab === 'repayment'
                ? 'border-b-2 border-primary-500 text-primary-800'
                : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('repayment')}
          >
            Remboursements
          </button>
          <button
            className={`px-6 py-3 font-medium text-sm focus:outline-none ${
              activeTab === 'transactions'
                ? 'border-b-2 border-primary-500 text-primary-800'
                : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('transactions')}
          >
            Historique
          </button>
        </div>

        <div className="p-4 md:p-6">
          {/* Vue d'ensemble */}
          {activeTab === 'overview' && (
            <div>
              {/* Résumé des prêts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
                <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-primary-200">
                  <h3 className="text-base md:text-lg font-semibold text-gray-600 mb-2">Total emprunté</h3>
                  <p className="text-2xl md:text-3xl font-bold text-primary-700">${statistiques.totalEmprunte.toLocaleString()}</p>
                </div>
                <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-primary-200">
                  <h3 className="text-base md:text-lg font-semibold text-gray-600 mb-2">Prêts actifs</h3>
                  <p className="text-2xl md:text-3xl font-bold text-primary-700">{statistiques.pretsActifs}</p>
                </div>
                <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-primary-200">
                  <h3 className="text-base md:text-lg font-semibold text-gray-600 mb-2">En attente</h3>
                  <p className="text-2xl md:text-3xl font-bold text-yellow-600">{statistiques.pretsEnAttente}</p>
                </div>
                <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-primary-200">
                  <h3 className="text-base md:text-lg font-semibold text-gray-600 mb-2">Total demandes</h3>
                  <p className="text-2xl md:text-3xl font-bold text-primary-700">{prets.length}</p>
                </div>
              </div>

              {/* Prêts récents */}
              <div className="bg-white rounded-xl shadow-md p-6 mb-6 border border-primary-200">
                <h3 className="text-xl font-semibold text-primary-800 mb-4">Mes demandes récentes</h3>
                {prets.length === 0 ? (
                  <div className="text-center py-8">
                    <CreditCard className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-gray-500 mb-4">Aucune demande de prêt trouvée</p>
                    <Link to="/formulaire-pret" className="inline-block px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition">
                      Faire une demande
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {prets.slice(0, 3).map(pret => (
                      <div key={pret._id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold text-lg text-gray-400">{pret.nom}</h4>
                            <p className="text-gray-600">Montant: ${pret.montant.toLocaleString()}</p>
                            <p className="text-gray-600">Durée: {pret.duree} mois</p>
                            <p className="text-sm text-gray-500">Demandé le: {formatDate(pret.dateDemande)}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[pret.statut]}`}>
                            {statusLabels[pret.statut]}
                          </span>
                        </div>
                        {pret.description && (
                          <p className="text-sm text-gray-600 mt-2">{pret.description}</p>
                        )}
                      </div>
                    ))}
                    {prets.length > 3 && (
                      <div className="text-center pt-4">
                        <button 
                          onClick={() => setActiveTab('loan-status')}
                          className="text-primary-600 hover:text-primary-700 font-semibold"
                        >
                          Voir toutes les demandes ({prets.length})
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Demander un prêt */}
          {activeTab === 'loan-request' && (
            <div>
              <h3 className="text-xl font-semibold text-primary-800 mb-6">Soumettre une demande de prêt</h3>
              {prets.filter(p => p.statut === 'en attente' || p.statut === 'approuvé').length > 0 ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
                  <div className="flex items-center mb-4">
                    <AlertCircle className="text-yellow-600 mr-3" size={24} />
                    <h4 className="text-lg font-semibold text-yellow-800">Prêt en cours</h4>
                  </div>
                  <p className="text-yellow-700 mb-4">
                    Vous avez déjà un prêt en cours. Vous devez le rembourser avant de pouvoir faire une nouvelle demande.
                  </p>
                  <div className="bg-white border border-yellow-200 rounded-lg p-4">
                    {prets.filter(p => p.statut === 'en attente' || p.statut === 'approuvé').map(pret => (
                      <div key={pret._id} className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">{pret.motif}</p>
                          <p className="text-sm text-gray-600">Montant: ${pret.montant.toLocaleString()}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[pret.statut]}`}>
                          {statusLabels[pret.statut]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-primary-50 border border-primary-200 rounded-lg p-6 mb-6">
                  <div className="flex items-center mb-4">
                    <AlertCircle className="text-primary-600 mr-3" size={24} />
                    <h4 className="text-lg font-semibold text-primary-800">Nouvelle demande de prêt</h4>
                  </div>
                  <p className="text-primary-700 mb-4">
                    Pour soumettre une nouvelle demande de prêt, utilisez le formulaire dédié qui vous permettra de saisir tous les détails nécessaires.
                  </p>
                  <Link 
                    to="/formulaire-pret" 
                    className="inline-block px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition"
                  >
                    Accéder au formulaire de demande
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* État des prêts */}
          {activeTab === 'loan-status' && (
            <div>
              <h3 className="text-xl font-semibold text-primary-800 mb-6">État de mes demandes de prêt</h3>
              {prets.length === 0 ? (
                <div className="text-center py-12">
                  <CreditCard className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                  <h4 className="text-lg font-semibold text-gray-600 mb-2">Aucune demande de prêt</h4>
                  <p className="text-gray-500 mb-6">Vous n'avez pas encore soumis de demande de prêt.</p>
                  <Link 
                    to="/formulaire-pret" 
                    className="inline-block px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition"
                  >
                    Faire ma première demande
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full table-auto border-collapse border border-gray-300 rounded-lg">
                    <thead className="bg-primary-100">
                      <tr>
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-primary-800">Date</th>
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-primary-800">Motif</th>
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-primary-800">Montant</th>
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-primary-800">Durée</th>
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-primary-800">Statut</th>
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-primary-800">Garantie</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prets.map((pret) => (
                        <tr key={pret._id} className="hover:bg-primary-50 transition-colors duration-200">
                          <td className="border border-gray-300 px-4 py-3">{formatDate(pret.dateDemande)}</td>
                          <td className="border border-gray-300 px-4 py-3 font-semibold">{pret.motif || 'Non spécifié'}</td>
                          <td className="border border-gray-300 px-4 py-3">${pret.montant.toLocaleString()}</td>
                          <td className="border border-gray-300 px-4 py-3">{pret.duree} mois</td>
                          <td className="border border-gray-300 px-4 py-3">
                            <span className={`px-3 py-1 rounded-full font-semibold text-sm ${statusColors[pret.statut]}`}>
                              {statusLabels[pret.statut]}
                            </span>
                          </td>
                          <td className="border border-gray-300 px-4 py-3 max-w-xs truncate">
                            {pret.garantie || 'Aucune garantie'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Remboursements */}
          {activeTab === 'repayment' && (
            <div>
              <h3 className="text-xl font-semibold text-primary-800 mb-6">Gestion des remboursements</h3>
              
              {/* Information sur le remboursement avec intérêt */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-6">
                <h4 className="text-lg font-semibold text-blue-800 flex items-center mb-3">
                  <AlertCircle className="mr-2 text-blue-600" size={20} />
                  Information importante sur les remboursements
                </h4>
                <div className="text-blue-700">
                  <p className="mb-2">
                    Tous les prêts accordés doivent être remboursés avec intérêt selon les conditions acceptées lors de la demande.
                  </p>
                  <p className="mb-2">
                    Le montant total à rembourser comprend :
                  </p>
                  <ul className="list-disc pl-5 mb-2 space-y-1">
                    <li>Le capital emprunté (montant initial du prêt)</li>
                    <li>Les intérêts calculés selon le taux convenu</li>
                  </ul>
                  <p className="mb-3">
                    Les remboursements doivent être effectués selon le calendrier établi pour éviter des frais supplémentaires.
                  </p>
                  
                  <div className="bg-white rounded-lg border border-blue-200 p-3 mt-4">
                    <h5 className="font-semibold text-blue-800 mb-2">Grille des taux d'intérêt</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      <div className="border-b border-blue-100 pb-1">
                        <span className="font-medium">100$ - 499$:</span> <span className="text-blue-800">18,0%</span>
                      </div>
                      <div className="border-b border-blue-100 pb-1">
                        <span className="font-medium">500$ - 999$:</span> <span className="text-blue-800">16,5%</span>
                      </div>
                      <div className="border-b border-blue-100 pb-1">
                        <span className="font-medium">1 000$ - 4 999$:</span> <span className="text-blue-800">14,0%</span>
                      </div>
                      <div className="border-b border-blue-100 pb-1">
                        <span className="font-medium">5 000$ - 9 999$:</span> <span className="text-blue-800">12,0%</span>
                      </div>
                      <div className="border-b border-blue-100 pb-1">
                        <span className="font-medium">10 000$ - 49 999$:</span> <span className="text-blue-800">10,0%</span>
                      </div>
                      <div className="border-b border-blue-100 pb-1">
                        <span className="font-medium">50 000$ et plus:</span> <span className="text-blue-800">8,5%</span>
                      </div>
                    </div>
                    <p className="text-xs text-blue-600 mt-2">
                      * Les taux sont dégressifs selon le montant emprunté pour encourager les investissements plus importants.
                    </p>
                  </div>
                </div>
              </div>
              
              {prets.filter(p => p.statut === 'approuvé').length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                  <h4 className="text-lg font-semibold text-gray-600 mb-2">Aucun prêt approuvé</h4>
                  <p className="text-gray-500">Vous n'avez pas encore de prêt approuvé nécessitant des remboursements.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {prets.filter(p => p.statut === 'approuvé').map(pret => (
                    <div key={pret._id} className="bg-white border border-primary-200 rounded-xl p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="text-lg font-semibold">{pret.nom}</h4>
                          <p className="text-gray-600">Montant initial: ${pret.montant.toLocaleString()}</p>
                          <p className="text-gray-600">Durée: {pret.duree} mois</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[pret.statut]}`}>
                          {statusLabels[pret.statut]}
                        </span>
                      </div>
                      
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-green-800 font-semibold mb-1">Prêt actif - Remboursement disponible</p>
                            <p className="text-green-700 text-sm">
                              Vous pouvez maintenant effectuer le remboursement de ce prêt.
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setSelectedPret(pret);
                              setShowRepaymentForm(true);
                            }}
                            className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition flex items-center"
                          >
                            <DollarSign className="mr-2" size={16} />
                            Rembourser
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Historique des transactions */}
          {activeTab === 'transactions' && (
            <div>
              <h3 className="text-xl font-semibold text-primary-800 mb-6">Historique des demandes</h3>
              {prets.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                  <h4 className="text-lg font-semibold text-gray-600 mb-2">Aucun historique</h4>
                  <p className="text-gray-500">Votre historique de demandes apparaîtra ici.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {prets.map((pret) => (
                    <div key={pret._id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center mb-2">
                            <CreditCard className="text-primary-600 mr-2" size={20} />
                            <h4 className="font-semibold text-lg">{pret.nom}</h4>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                            <div>
                              <span className="font-medium">Montant:</span> ${pret.montant.toLocaleString()}
                            </div>
                            <div>
                              <span className="font-medium">Durée:</span> {pret.duree} mois
                            </div>
                            <div>
                              <span className="font-medium">Date:</span> {formatDate(pret.dateDemande)}
                            </div>
                          </div>
                          {pret.description && (
                            <p className="text-sm text-gray-600 mt-2">{pret.description}</p>
                          )}
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[pret.statut]} ml-4`}>
                          {statusLabels[pret.statut]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal de remboursement */}
      <RepaymentForm
        pret={selectedPret}
        isOpen={showRepaymentForm}
        onClose={() => {
          setShowRepaymentForm(false);
          setSelectedPret(null);
        }}
        onRepayment={async (pretId: string, montant: number, donnesBancaires: any) => {
          try {
            const response = await fetch('http://localhost:3000/api/repay-loan', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                pretId,
                montantRemboursement: montant,
                donnesBancaires,
                useBlockchain: false
              })
            });
            
            if (!response.ok) {
              throw new Error(`Erreur serveur: ${response.status}`);
            }
            
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
              throw new Error('Réponse serveur invalide');
            }
            
            const result = await response.json();
            
            setNotification({
              type: 'success',
              message: `Remboursement effectué avec succès ! Montant: $${montant} - Hash: ${result.hash}`
            });
            
            // Recharger les prêts
            const pretsData = await pretService.obtenirPretsUtilisateur(userId || farmerData?.id);
            setPrets(pretsData || []);
            
            // Masquer la notification après 5 secondes
            setTimeout(() => setNotification(null), 5000);
            
          } catch (error) {
            console.error('Erreur remboursement:', error);
            setNotification({
              type: 'error',
              message: error.message || 'Erreur lors du remboursement'
            });
            
            // Masquer la notification après 5 secondes
            setTimeout(() => setNotification(null), 5000);
          }
        }}
      />
    </div>
  );
};

export default FarmerDashboard;