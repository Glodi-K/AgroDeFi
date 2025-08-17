import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { Navigate, Link } from 'react-router-dom';
import { Search, Filter, Eye, CheckCircle, XCircle, AlertCircle, Wallet, Users, TrendingUp, Clock, DollarSign } from 'lucide-react';
import { pretService, type Pret, type Utilisateur } from '../services/api';
import CompanyWalletWidget from '../components/CompanyWalletWidget';
import InvestmentRepaymentModal from '../components/InvestmentRepaymentModal';

const PreteurDashboard: React.FC = () => {
  const { isAuthenticated, userType } = useUser();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [prets, setPrets] = useState<Pret[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPret, setSelectedPret] = useState<Pret | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [motifRejet, setMotifRejet] = useState('');
  const [investments, setInvestments] = useState<any[]>([]);
  const [showRepaymentModal, setShowRepaymentModal] = useState(false);
  const [selectedInvestment, setSelectedInvestment] = useState<any>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);

  useEffect(() => {
    const chargerDonnees = async () => {
      try {
        setLoading(true);
        const pretsData = await pretService.obtenirPrets();
        setPrets(pretsData);
        
        // Charger les investissements
        const investmentsResponse = await fetch('http://localhost:3000/api/investments');
        const investmentsData = await investmentsResponse.json();
        setInvestments(investmentsData);
      } catch (err) {
        console.error('Erreur lors du chargement des données:', err);
      } finally {
        setLoading(false);
      }
    };

    chargerDonnees();
    
    // Actualisation automatique toutes les 5 secondes
    const interval = setInterval(() => {
      chargerDonnees();
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);
  
  const chargerPrets = async () => {
    try {
      const pretsData = await pretService.obtenirPrets();
      setPrets(pretsData);
    } catch (err) {
      console.error('Erreur lors du chargement des prêts:', err);
    }
  };

  const approuverPret = async (pretId: string) => {
    try {
      const blockchainResponse = await fetch('http://localhost:3000/approve-loan-blockchain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pretId })
      });
      
      const result = await blockchainResponse.json();
      
      if (blockchainResponse.ok) {
        setPrets(prets.map(p => p._id === pretId ? { ...p, statut: 'approuvé' } : p));
        alert(`Prêt approuvé avec succès !\nHash blockchain: ${result.hash}`);
      } else {
        alert('Erreur: ' + result.message);
      }
    } catch (err) {
      console.error("Erreur lors de l'approbation:", err);
      alert("Erreur lors de l'approbation du prêt");
    }
  };

  const rejeterPret = async (pretId: string) => {
    if (!motifRejet.trim()) {
      alert('Veuillez saisir un motif de rejet');
      return;
    }
    
    try {
      await pretService.mettreAJourPret(pretId, { 
        statut: 'rejeté',
        motifRejet: motifRejet
      });
      setPrets(prets.map(p => p._id === pretId ? { ...p, statut: 'rejeté' } : p));
      setShowRejectModal(false);
      setShowModal(false);
      setMotifRejet('');
    } catch (err) {
      console.error('Erreur lors du rejet:', err);
      alert('Erreur lors du rejet du prêt');
    }
  };

  const voirDetails = (pret: Pret) => {
    setSelectedPret(pret);
    setShowModal(true);
  };

  const statistiques = {
    totalDemandes: prets.length,
    demandesEnAttente: prets.filter(p => p.statut === 'en attente').length,
    demandesApprouvees: prets.filter(p => p.statut === 'approuvé').length,
    montantTotal: prets.reduce((sum, p) => sum + p.montant, 0),
  };

  const filteredLoans = prets.filter(pret => {
    const utilisateurNom = typeof pret.utilisateur === 'object' ? pret.utilisateur?.nom || '' : '';
    const utilisateurEmail = typeof pret.utilisateur === 'object' ? pret.utilisateur?.email || '' : '';
    return (
      utilisateurNom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      utilisateurEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (pret.motif && pret.motif.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (pret.nom && pret.nom.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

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

  return (
    <div className="min-h-screen bg-primary-50 p-4 md:p-8 relative">
      {/* Notification */}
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
        <h1 className="text-2xl md:text-4xl font-extrabold text-primary-800 mb-4 md:mb-0">Tableau de bord Prêteur</h1>
        <Link to="/preteur-profile" className="px-4 py-2 md:px-6 md:py-3 bg-primary-600 text-white font-semibold rounded-lg shadow-md hover:bg-primary-700 transition">
          Voir mon profil
        </Link>
      </div>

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
              activeTab === 'loan-requests'
                ? 'border-b-2 border-primary-500 text-primary-800'
                : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('loan-requests')}
          >
            Demandes de prêts
          </button>
          <button
            className={`px-6 py-3 font-medium text-sm focus:outline-none ${
              activeTab === 'investments'
                ? 'border-b-2 border-primary-500 text-primary-800'
                : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('investments')}
          >
            Investissements
          </button>
        </div>

        <div className="p-4 md:p-6">
          {activeTab === 'overview' && (
            <div>
              {/* Portefeuille d'entreprise */}
              <CompanyWalletWidget />
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
                <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-primary-200">
                  <div className="flex items-center mb-2">
                    <Wallet className="text-primary-600 mr-2" size={20} />
                    <h3 className="text-base md:text-lg font-semibold text-gray-600">Total demandes</h3>
                  </div>
                  <p className="text-2xl md:text-3xl font-bold text-primary-700">{statistiques.totalDemandes}</p>
                </div>
                <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-primary-200">
                  <div className="flex items-center mb-2">
                    <TrendingUp className="text-primary-600 mr-2" size={20} />
                    <h3 className="text-base md:text-lg font-semibold text-gray-600">Montant total</h3>
                  </div>
                  <p className="text-2xl md:text-3xl font-bold text-primary-700">${statistiques.montantTotal.toLocaleString()}</p>
                </div>
                <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-primary-200">
                  <div className="flex items-center mb-2">
                    <Users className="text-primary-600 mr-2" size={20} />
                    <h3 className="text-base md:text-lg font-semibold text-gray-600">Approuvées</h3>
                  </div>
                  <p className="text-2xl md:text-3xl font-bold text-green-700">{statistiques.demandesApprouvees}</p>
                </div>
                <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-primary-200">
                  <div className="flex items-center mb-2">
                    <AlertCircle className="text-primary-600 mr-2" size={20} />
                    <h3 className="text-base md:text-lg font-semibold text-gray-600">En attente</h3>
                  </div>
                  <p className="text-2xl md:text-3xl font-bold text-yellow-600">{statistiques.demandesEnAttente}</p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6 border border-primary-200">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold text-primary-800">Demandes récentes</h3>
                  <button 
                    onClick={chargerPrets}
                    className="px-3 py-1 bg-primary-100 text-primary-700 rounded-md hover:bg-primary-200 transition flex items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Actualiser
                  </button>
                </div>
                {prets.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-gray-500">Aucune demande de prêt trouvée</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {prets.slice(0, 3).map(pret => (
                      <div key={pret._id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold">{pret.motif || pret.nom || 'Demande de prêt'}</h4>
                            <p className="text-gray-600 text-sm">{pret.garantie || pret.description}</p>
                          </div>
                          <span className="text-primary-700 font-semibold">${pret.montant.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Durée: {pret.duree} mois</span>
                          <span>Date: {formatDate(pret.dateDemande)}</span>
                        </div>
                        <div className="mt-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            pret.statut === 'approuvé' ? 'bg-green-200 text-green-800' :
                            pret.statut === 'rejeté' ? 'bg-red-200 text-red-800' :
                            'bg-yellow-200 text-yellow-800'
                          }`}>
                            {pret.statut === 'approuvé' ? 'Approuvé' :
                             pret.statut === 'rejeté' ? 'Rejeté' : 'En attente'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'loan-requests' && (
            <div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                <h3 className="text-lg font-semibold text-primary-800 mb-4 md:mb-0">Examiner les demandes de prêts</h3>
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Rechercher..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                  </div>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full table-auto border-collapse border border-gray-300 rounded-lg">
                  <thead className="bg-primary-100">
                    <tr>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Demandeur</th>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Motif</th>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Montant</th>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Durée</th>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Date demande</th>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Date décision</th>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Statut</th>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLoans.map(pret => (
                      <tr key={pret._id} className="hover:bg-primary-50 transition-colors duration-200">
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">
                          <div>
                            <div className="font-semibold">
                              {typeof pret.utilisateur === 'object' && pret.utilisateur?.nom
                                ? pret.utilisateur.nom
                                : pret.nom || pret.emprunteur || 'Demandeur inconnu'}
                            </div>
                            <div className="text-sm text-gray-600">
                              {typeof pret.utilisateur === 'object' && pret.utilisateur?.email 
                                ? pret.utilisateur.email 
                                : pret.email || 'Email non disponible'}
                            </div>
                          </div>
                        </td>
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">{pret.motif || 'Non spécifié'}</td>
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">${pret.montant.toLocaleString()}</td>
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">{pret.duree} mois</td>
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-sm">
                          {formatDate(pret.dateDemande)}
                        </td>
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-sm">
                          {pret.statut === 'approuvé' && pret.dateApprobation 
                            ? formatDate(pret.dateApprobation)
                            : pret.statut === 'rejeté' && pret.dateRejet 
                            ? formatDate(pret.dateRejet)
                            : '-'}
                        </td>
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            pret.statut === 'approuvé' ? 'bg-green-200 text-green-800' :
                            pret.statut === 'rejeté' ? 'bg-red-200 text-red-800' :
                            'bg-yellow-200 text-yellow-800'
                          }`}>
                            {pret.statut === 'approuvé' ? 'Approuvé' :
                             pret.statut === 'rejeté' ? 'Rejeté' : 'En attente'}
                          </span>
                        </td>
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">
                          <button 
                            onClick={() => voirDetails(pret)}
                            className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700" 
                            title="Voir les détails complets"
                          >
                            Détails
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'investments' && (
            <div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                <h3 className="text-lg font-semibold text-primary-800 mb-4 md:mb-0">Gestion des investissements</h3>
              </div>
              
              {investments.length === 0 ? (
                <div className="text-center py-12">
                  <TrendingUp className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                  <h4 className="text-lg font-semibold text-gray-600 mb-2">Aucun investissement</h4>
                  <p className="text-gray-500">Aucun investissement à rembourser pour le moment.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full table-auto border-collapse border border-gray-300 rounded-lg">
                    <thead className="bg-primary-100">
                      <tr>
                        <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Date</th>
                        <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Montant</th>
                        <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Taux</th>
                        <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Durée</th>
                        <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Rendement</th>
                        <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {investments.map(investment => {
                        const rendement = (investment.amount * investment.interestRate * investment.duration) / 1200;
                        const montantTotal = investment.amount + rendement;
                        
                        return (
                          <tr key={investment._id} className="hover:bg-primary-50 transition-colors duration-200">
                            <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">
                              {new Date(investment.createdAt).toLocaleDateString('fr-FR')}
                            </td>
                            <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">
                              ${investment.amount.toLocaleString()}
                            </td>
                            <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">
                              {investment.interestRate}%
                            </td>
                            <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">
                              {investment.duration} mois
                            </td>
                            <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-green-600 font-semibold">
                              ${montantTotal.toFixed(2)}
                            </td>
                            <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">
                              {investment.status === 'remboursé' ? (
                                <span className="px-2 py-1 bg-green-200 text-green-800 rounded-full text-xs font-semibold">
                                  Remboursé
                                </span>
                              ) : (
                                <button 
                                  onClick={() => {
                                    setSelectedInvestment(investment);
                                    setShowRepaymentModal(true);
                                  }}
                                  className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 flex items-center"
                                >
                                  <DollarSign className="mr-1" size={14} />
                                  Rembourser
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal de détails */}
      {showModal && selectedPret && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-semibold mb-6 text-primary-800">Détails complets du prêt</h3>
            
            <div className="grid grid-cols-1 gap-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-3 text-primary-700">Informations complètes du demandeur</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div><strong>Nom complet:</strong> {
                      typeof selectedPret.utilisateur === 'object' && selectedPret.utilisateur?.nom 
                        ? selectedPret.utilisateur.nom 
                        : selectedPret.nom || selectedPret.emprunteur || 'Non disponible'
                    }</div>
                    <div><strong>Email:</strong> {
                      typeof selectedPret.utilisateur === 'object' && selectedPret.utilisateur?.email 
                        ? selectedPret.utilisateur.email 
                        : selectedPret.email || 'Non disponible'
                    }</div>
                    <div><strong>Téléphone:</strong> {
                      typeof selectedPret.utilisateur === 'object' && selectedPret.utilisateur?.telephone 
                        ? selectedPret.utilisateur.telephone 
                        : selectedPret.telephone || 'Non renseigné'
                    }</div>
                    <div><strong>Type d'utilisateur:</strong> {
                      typeof selectedPret.utilisateur === 'object' && selectedPret.utilisateur?.typeUtilisateur 
                        ? selectedPret.utilisateur.typeUtilisateur 
                        : 'Client (par défaut)'
                    }</div>
                    <div><strong>Adresse:</strong> {
                      typeof selectedPret.utilisateur === 'object' && selectedPret.utilisateur?.adresse 
                        ? selectedPret.utilisateur.adresse 
                        : 'Non renseignée'
                    }</div>
                  </div>
                  <div className="space-y-2">
                    {typeof selectedPret.utilisateur === 'object' && selectedPret.utilisateur?.typeUtilisateur === 'agriculteur' && (
                      <>
                        <div><strong>Localisation ferme:</strong> {
                          selectedPret.utilisateur.farmLocation || 'Non renseignée'
                        }</div>
                        <div><strong>Activité agricole:</strong> {
                          selectedPret.utilisateur.farmingActivity || 'Non renseignée'
                        }</div>
                        <div><strong>Taille de la ferme:</strong> {
                          selectedPret.utilisateur.farmSize || 'Non renseignée'
                        }</div>
                        <div><strong>Années d'expérience:</strong> {
                          selectedPret.utilisateur.yearsOfExperience || 'Non renseignées'
                        }</div>
                        <div><strong>ID National:</strong> {
                          selectedPret.utilisateur.nationalID || 'Non renseigné'
                        }</div>
                      </>
                    )}
                    {typeof selectedPret.utilisateur === 'object' && selectedPret.utilisateur?.typeUtilisateur === 'financeur' && (
                      <>
                        <div><strong>Entreprise:</strong> {
                          selectedPret.utilisateur.company || 'Non renseignée'
                        }</div>
                        <div><strong>Poste:</strong> {
                          selectedPret.utilisateur.position || 'Non renseigné'
                        }</div>
                      </>
                    )}
                    <div><strong>Date d'inscription:</strong> {
                      typeof selectedPret.utilisateur === 'object' && selectedPret.utilisateur?.dateInscription 
                        ? new Date(selectedPret.utilisateur.dateInscription).toLocaleDateString('fr-FR')
                        : 'Non disponible'
                    }</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-500 p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-3 text-primary-700">Détails du prêt</h4>
                <div className="space-y-2">
                  <div><strong>Motif:</strong> {selectedPret.motif || 'Non spécifié'}</div>
                  <div><strong>Montant:</strong> <span className="text-green-600 font-semibold">${selectedPret.montant.toLocaleString()}</span></div>
                  <div><strong>Durée:</strong> {selectedPret.duree} mois</div>
                  <div><strong>Garantie:</strong> {selectedPret.garantie || 'Aucune'}</div>
                  <div><strong>Date de demande:</strong> {formatDate(selectedPret.dateDemande)}</div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
              <div className="flex items-center">
                <strong className="mr-2">Statut actuel:</strong>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  selectedPret.statut === 'approuvé' ? 'bg-green-200 text-green-800' :
                  selectedPret.statut === 'rejeté' ? 'bg-red-200 text-red-800' :
                  'bg-yellow-200 text-yellow-800'
                }`}>
                  {selectedPret.statut === 'approuvé' ? 'Approuvé' :
                   selectedPret.statut === 'rejeté' ? 'Rejeté' : 'En attente de validation'}
                </span>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6 justify-end">
              {selectedPret.statut === 'en attente' && (
                <>
                  <button 
                    onClick={() => {
                      approuverPret(selectedPret._id);
                      setShowModal(false);
                    }}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
                  >
                    ✓ Approuver le prêt
                  </button>
                  <button 
                    onClick={() => setShowRejectModal(true)}
                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold"
                  >
                    ✗ Rejeter le prêt
                  </button>
                </>
              )}
              <button 
                onClick={() => setShowModal(false)}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de rejet */}
      {showRejectModal && selectedPret && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4 text-red-600">Rejeter le prêt</h3>
            <p className="mb-4 text-gray-600">Veuillez indiquer le motif du rejet :</p>
            <textarea
              value={motifRejet}
              onChange={(e) => setMotifRejet(e.target.value)}
              placeholder="Saisissez le motif du rejet..."
              className="w-full p-3 border border-gray-300 rounded-lg resize-none h-24 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <div className="flex gap-3 mt-4 justify-end">
              <button 
                onClick={() => rejeterPret(selectedPret._id)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Confirmer le rejet
              </button>
              <button 
                onClick={() => {
                  setShowRejectModal(false);
                  setMotifRejet('');
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de remboursement d'investissement */}
      <InvestmentRepaymentModal
        investment={selectedInvestment}
        isOpen={showRepaymentModal}
        onClose={() => {
          setShowRepaymentModal(false);
          setSelectedInvestment(null);
        }}
        onRepayment={async (investmentId: string, montant: number) => {
          try {
            const response = await fetch('http://localhost:3000/api/repay-investment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                investmentId,
                montantRemboursement: montant
              })
            });
            
            if (!response.ok) {
              throw new Error(`Erreur serveur: ${response.status}`);
            }
            
            const result = await response.json();
            
            setNotification({
              type: 'success',
              message: `Investissement remboursé avec succès ! Montant: $${montant} - Hash: ${result.hash}`
            });
            
            // Recharger les investissements
            const investmentsResponse = await fetch('http://localhost:3000/api/investments');
            const investmentsData = await investmentsResponse.json();
            setInvestments(investmentsData);
            
            setTimeout(() => setNotification(null), 5000);
            
          } catch (error) {
            console.error('Erreur remboursement investissement:', error);
            setNotification({
              type: 'error',
              message: error.message || 'Erreur lors du remboursement'
            });
            
            setTimeout(() => setNotification(null), 5000);
          }
        }}
      />
    </div>
  );
};

export default PreteurDashboard;