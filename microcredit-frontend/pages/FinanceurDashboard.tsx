import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Wallet, TrendingUp, DollarSign, AlertCircle, Clock, CheckCircle, ArrowUpCircle, X } from 'lucide-react';

type Investment = {
  id: number;
  amount: number;
  interestRate: number;
  duration: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'completed';
  expectedReturn: number;
  currentReturn: number;
};

const FinanceurDashboard: React.FC = () => {
  const { userData } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'overview');
  const [loading, setLoading] = useState(false);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [totalFunds, setTotalFunds] = useState('10000');
  const [prets, setPrets] = useState<any[]>([]);
  const [notification, setNotification] = useState<string | null>(location.state?.message || null);

  useEffect(() => {
    if (userData?.id) {
      loadInvestments();
      loadTotalFunds();
      loadPrets();
    }
  }, [userData?.id]);
  
  // Effet pour gérer la notification
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);
  
  // Charger les prêts du financeur
  const loadPrets = async () => {
    if (!userData?.id) return;
    
    try {
      const { pretService } = await import('../services/api');
      const pretsData = await pretService.obtenirPrets(userData.id);
      setPrets(pretsData);
    } catch (error) {
      console.error('Erreur chargement prêts:', error);
      setPrets([]);
    }
  };





  const loadInvestments = async () => {
    if (!userData?.id) return;
    
    try {
      setLoading(true);
      // Utiliser l'ID du financeur pour filtrer les investissements
      const response = await fetch(`http://localhost:3000/api/investments?financeurId=${userData.id}`);
      if (response.ok) {
        const data = await response.json();
        const formattedInvestments = data.map((inv: any) => ({
          id: inv._id,
          amount: inv.amount,
          interestRate: inv.interestRate,
          duration: inv.duration,
          startDate: inv.startDate,
          endDate: inv.endDate,
          status: inv.status,
          expectedReturn: inv.expectedReturn,
          currentReturn: inv.currentReturn
        }));
        setInvestments(formattedInvestments);
      }
    } catch (error) {
      console.error('Erreur chargement investissements:', error);
      setInvestments([]);
    } finally {
      setLoading(false);
    }
  };

  const loadTotalFunds = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/total-funds');
      if (response.ok) {
        const data = await response.json();
        setTotalFunds(data.totalFunds || '10000');
      }
    } catch (error) {
      setTotalFunds('10000');
    }
  };

  const calculateProgress = (startDate: string, endDate: string) => {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    const now = new Date().getTime();
    const progress = ((now - start) / (end - start)) * 100;
    return Math.min(Math.max(progress, 0), 100);
  };

  const investmentStats = {
    totalInvested: investments.reduce((sum, inv) => sum + inv.amount, 0),
    totalExpectedReturn: investments.reduce((sum, inv) => sum + inv.expectedReturn, 0),
    totalCurrentReturn: investments.reduce((sum, inv) => sum + inv.currentReturn, 0),
    activeInvestments: investments.filter(inv => inv.status === 'active').length
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-primary-700">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-50 p-4 md:p-8 relative">
      {/* Notification */}
      {notification && (
        <div className="fixed top-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center">
          <span>{notification}</span>
          <button 
            onClick={() => setNotification(null)}
            className="ml-3 text-white hover:text-gray-200"
          >
            <X size={18} />
          </button>
        </div>
      )}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <h1 className="text-2xl md:text-4xl font-extrabold text-primary-800 mb-4 md:mb-0">Tableau de bord Financeur</h1>
        <Link to="/financeur-profile" className="px-4 py-2 md:px-6 md:py-3 bg-primary-600 text-white font-semibold rounded-lg shadow-md hover:bg-primary-700 transition">
          Voir mon profil
        </Link>
      </div>

      {/* Onglets de navigation */}
      <div className="bg-white rounded-xl shadow-xl overflow-hidden mb-8">
        <div className="flex border-b border-gray-200 overflow-x-auto">
          <button
            className={`px-6 py-3 font-medium text-sm focus:outline-none ${
              activeTab === 'overview' ? 'border-b-2 border-primary-500 text-primary-800' : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('overview')}
          >
            Vue d'ensemble
          </button>
          <button
            className={`px-6 py-3 font-medium text-sm focus:outline-none ${
              activeTab === 'investments' ? 'border-b-2 border-primary-500 text-primary-800' : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('investments')}
          >
            Mes Investissements
          </button>
          <button
            className={`px-6 py-3 font-medium text-sm focus:outline-none ${
              activeTab === 'returns' ? 'border-b-2 border-primary-500 text-primary-800' : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('returns')}
          >
            Retours & Gains
          </button>
        </div>

        <div className="p-4 md:p-6">
          {/* Vue d'ensemble */}
          {activeTab === 'overview' && (
            <div>
              {/* Résumé du portefeuille */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 mb-8 text-white">
                <h3 className="text-xl font-bold mb-4">Mon Portefeuille d'Investissement dans AgroDeFi</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-blue-200">Capital Investi</p>
                    <p className="text-3xl font-bold">${investmentStats.totalInvested.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-blue-200">Investissements Actifs</p>
                    <p className="text-3xl font-bold">{investmentStats.activeInvestments}</p>
                  </div>
                  <div>
                    <p className="text-blue-200">Revenus Actuels</p>
                    <p className="text-3xl font-bold">${investmentStats.totalCurrentReturn.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-blue-200">Revenus Attendus</p>
                    <p className="text-3xl font-bold">${investmentStats.totalExpectedReturn.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Investir dans l'entreprise */}
              <div className="bg-white p-6 rounded-xl shadow-md border border-primary-200 mb-8">
                <h4 className="text-lg font-semibold text-primary-800 mb-4">
                  <ArrowUpCircle className="inline mr-2" size={20} />
                  Investir dans AgroDeFi
                </h4>
                <p className="text-gray-600 mb-6">
                  Investissez dans l'entreprise AgroDeFi et recevez des intérêts réguliers. 
                  Vos fonds permettent de financer les prêts agricoles.
                </p>
                <div className="text-center">
                  <Link 
                    to="/investment-form"
                    className="inline-flex items-center px-8 py-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition"
                  >
                    <ArrowUpCircle className="mr-2" size={20} />
                    Faire un investissement
                  </Link>
                </div>
                <div className="bg-green-50 p-4 rounded-lg mt-4">
                  <p className="text-sm text-green-700 text-center">
                    Taux d'intérêt de 7% à 10% selon la durée d'investissement
                  </p>
                </div>
              </div>

              {/* Fonds de l'entreprise */}
              <div className="bg-white p-6 rounded-xl shadow-md border border-primary-200">
                <h4 className="text-lg font-semibold text-primary-800 mb-4">
                  <Wallet className="inline mr-2" size={20} />
                  Fonds Totaux de l'Entreprise
                </h4>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600">Fonds disponibles pour les prêts agricoles</p>
                    <p className="text-3xl font-bold text-green-600">${parseFloat(totalFunds).toLocaleString(undefined, {maximumFractionDigits: 2})}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Alimentés par les investissements des financeurs
                    </p>
                    {/* Bouton de réinitialisation des fonds */}
                    <button
                      onClick={async () => {
                        if (window.confirm('Êtes-vous sûr de vouloir réinitialiser les fonds à 10 000 ETH?')) {
                          try {
                            const response = await fetch('http://localhost:3000/admin/reset-funds', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' }
                            });
                            const data = await response.json();
                            if (data.success) {
                              alert('Fonds réinitialisés avec succès!');
                              setTotalFunds(data.newBalance);
                            } else {
                              alert('Erreur: ' + data.message);
                            }
                          } catch (error) {
                            alert('Erreur de connexion au serveur');
                            console.error(error);
                          }
                        }
                      }}
                      className="mt-3 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                    >
                      Réinitialiser les fonds
                    </button>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                      <TrendingUp className="text-green-600" size={32} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Mes Investissements */}
          {activeTab === 'investments' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-primary-800">Mes Investissements dans AgroDeFi</h3>
                <button 
                  onClick={loadInvestments}
                  className="px-3 py-1 bg-primary-100 text-primary-700 rounded-md hover:bg-primary-200 transition flex items-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Actualiser
                </button>
              </div>
              
              {investments.length === 0 ? (
                <div className="text-center py-12">
                  <Wallet className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                  <h4 className="text-lg font-semibold text-gray-600 mb-2">Aucun investissement</h4>
                  <p className="text-gray-500 mb-6">Commencez à investir dans AgroDeFi pour soutenir l'agriculture.</p>
                  <Link 
                    to="/investment-form"
                    className="inline-flex items-center px-8 py-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition"
                  >
                    <ArrowUpCircle className="mr-2" size={20} />
                    Faire un investissement
                  </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  {investments.map(investment => {
                    const progress = calculateProgress(investment.startDate, investment.endDate);
                    return (
                      <div key={investment.id} className="bg-white border border-primary-200 rounded-xl p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="text-lg font-semibold">Investissement AgroDeFi #{investment.id.toString().slice(-3)}</h4>
                            <p className="text-sm text-gray-600">
                              Période: {new Date(investment.startDate).toLocaleDateString('fr-FR')} - {new Date(investment.endDate).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-green-600">${investment.amount.toLocaleString()}</p>
                            <p className="text-sm text-gray-600">{investment.interestRate}% / an</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div className="text-center p-3 bg-primary-50 rounded-lg">
                            <p className="text-sm text-gray-600">Durée</p>
                            <p className="font-bold text-primary-700">{investment.duration} mois</p>
                          </div>
                          <div className="text-center p-3 bg-green-50 rounded-lg">
                            <p className="text-sm text-gray-600">Revenus actuels</p>
                            <p className="font-bold text-green-700">${investment.currentReturn.toLocaleString()}</p>
                          </div>
                          <div className="text-center p-3 bg-blue-50 rounded-lg">
                            <p className="text-sm text-gray-600">Revenus attendus</p>
                            <p className="font-bold text-blue-700">${investment.expectedReturn.toLocaleString()}</p>
                          </div>
                        </div>
                        
                        <div className="mb-4">
                          <div className="flex justify-between text-sm mb-1">
                            <span>Progrès de l'investissement</span>
                            <span>{Math.round(progress)}% écoulé</span>
                          </div>
                          <div className="bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-500 h-2 rounded-full transition-all duration-300" 
                              style={{width: `${progress}%`}}
                            ></div>
                          </div>
                        </div>
                        
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <p className="text-sm text-blue-700">
                            <strong>Impact:</strong> Votre investissement permet de financer les prêts agricoles et soutient le développement rural.
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          
          {/* Retours & Gains */}
          {activeTab === 'returns' && (
            <div>
              <h3 className="text-xl font-semibold text-primary-800 mb-6">Retours sur Investissement</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white border border-primary-200 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-primary-700 mb-4">Résumé des Gains</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Capital investi:</span>
                      <span className="font-bold text-primary-600">${investmentStats.totalInvested.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Revenus actuels:</span>
                      <span className="font-bold text-green-600">${investmentStats.totalCurrentReturn.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Revenus attendus:</span>
                      <span className="font-bold text-blue-600">${investmentStats.totalExpectedReturn.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Taux de rendement:</span>
                      <span className="font-bold text-primary-600">
                        {investments.length > 0 ? 
                          (investments.reduce((sum, inv) => sum + inv.interestRate, 0) / investments.length).toFixed(1) 
                          : '0'}%
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white border border-primary-200 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-primary-700 mb-4">Prochains Paiements</h4>
                  {investments.filter(inv => inv.status === 'active').length === 0 ? (
                    <p className="text-gray-500">Aucun paiement programmé</p>
                  ) : (
                    <div className="space-y-3">
                      {investments.filter(inv => inv.status === 'active').map(inv => {
                        const nextPaymentDate = new Date();
                        nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);
                        return (
                          <div key={inv.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                            <div>
                              <p className="font-semibold">Investissement #{inv.id.toString().slice(-3)}</p>
                              <p className="text-sm text-gray-600">Prochain: {nextPaymentDate.toLocaleDateString('fr-FR')}</p>
                            </div>
                            <p className="font-bold text-green-600">
                              ${Math.round(inv.amount * inv.interestRate / 1200).toLocaleString()}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <h4 className="text-lg font-semibold text-green-800 mb-2">Impact de vos investissements</h4>
                <p className="text-green-700">
                  Grâce à vos investissements dans AgroDeFi, vous contribuez directement au financement 
                  de l'agriculture et au développement économique rural. Chaque dollar investi aide 
                  les agriculteurs à développer leurs activités.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FinanceurDashboard;