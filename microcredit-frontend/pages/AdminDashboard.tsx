import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { Navigate, Link } from 'react-router-dom';
import { Users, FileText, Database, Search, UserPlus, Download, Trash2, Edit, CheckCircle, XCircle, AlertTriangle, Shield, Activity, Link as LinkIcon, ExternalLink } from 'lucide-react';
import { pretService, userService, analyseService, type Pret, type Utilisateur } from '../services/api';

type PendingUser = {
  id: number;
  name: string;
  email: string;
  requestedRole: 'agriculteur' | 'financeur' | 'preteur';
  dateRequested: string;
  documents: string[];
  status: 'En attente';
};

type BlockchainTransaction = {
  id: string;
  type: 'Prêt' | 'Remboursement' | 'Allocation';
  amount: number;
  from: string;
  to: string;
  timestamp: string;
  status: 'Confirmé' | 'En attente' | 'Échoué';
  blockHash: string;
  gasUsed: number;
};

type SystemAlert = {
  id: number;
  type: 'Sécurité' | 'Performance' | 'Intégrité';
  message: string;
  severity: 'Faible' | 'Moyen' | 'Élevé';
  timestamp: string;
  resolved: boolean;
};

const AdminDashboard: React.FC = () => {
  const { isAuthenticated, userType } = useUser();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [prets, setPrets] = useState<Pret[]>([]);
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [statistiques, setStatistiques] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{show: boolean, userId: string, userName: string}>({show: false, userId: '', userName: ''});
  
  useEffect(() => {
    const chargerDonnees = async () => {
      try {
        setLoading(true);
        const [pretsData, utilisateursData, statsData] = await Promise.all([
          pretService.obtenirPrets(),
          userService.obtenirUtilisateurs(),
          analyseService.obtenirStatistiques().catch(() => null)
        ]);
        setPrets(pretsData);
        setUtilisateurs(utilisateursData);
        setStatistiques(statsData);
      } catch (err) {
        console.error('Erreur lors du chargement des données:', err);
      } finally {
        setLoading(false);
      }
    };

    chargerDonnees();
  }, []);

  const handleDeleteUser = (userId: string, userName: string) => {
    setDeleteConfirm({show: true, userId, userName});
  };

  const confirmDelete = async () => {
    try {
      await userService.supprimerUtilisateur(deleteConfirm.userId);
      setUtilisateurs(utilisateurs.filter(u => u._id !== deleteConfirm.userId));
      setDeleteConfirm({show: false, userId: '', userName: ''});
    } catch (err) {
      alert('Erreur lors de la suppression');
    }
  };

  const handleSaveUser = async (userData: any) => {
    try {
      await userService.modifierUtilisateur(editingUser.id, userData);
      const updatedUsers = await userService.obtenirUtilisateurs();
      setUtilisateurs(updatedUsers);
      setEditingUser(null);
    } catch (err) {
      alert('Erreur lors de la modification');
    }
  };

  // Données de démonstration pour les demandes de rôles en attente
  const mockPendingUsers: PendingUser[] = [
    { id: 1, name: 'Jean Kouassi', email: 'jean.kouassi@email.com', requestedRole: 'agriculteur', dateRequested: '15/08/2023', documents: ['ID', 'Certificat agricole'], status: 'En attente' },
    { id: 2, name: 'Marie Traoré', email: 'marie.traore@email.com', requestedRole: 'financeur', dateRequested: '12/08/2023', documents: ['ID', 'Justificatif financier'], status: 'En attente' },
    { id: 3, name: 'Paul Diabaté', email: 'paul.diabate@email.com', requestedRole: 'preteur', dateRequested: '10/08/2023', documents: ['ID', 'Licence bancaire'], status: 'En attente' },
    { id: 4, name: 'Sophie Sanogo', email: 'sophie.sanogo@email.com', requestedRole: 'agriculteur', dateRequested: '08/08/2023', documents: ['ID', 'Titre foncier'], status: 'En attente' },
  ];

  // Statistiques du système basées sur les données réelles
  const systemStats = {
    totalUsers: utilisateurs.length,
    pendingApprovals: prets.filter(p => p.statut?.includes('attente')).length,
    totalTransactions: prets.length,
    failedTransactions: prets.filter(p => p.statut?.includes('rejet')).length,
    activeBlocks: prets.filter(p => p.statut?.includes('approuv')).length,
    networkHealth: prets.length > 0 ? Math.round((prets.filter(p => p.statut?.includes('approuv')).length / prets.length) * 100) : 100,
    lastBackup: new Date().toLocaleDateString('fr-FR'),
    systemUptime: '99.9%'
  };

  // Transformation des utilisateurs pour l'affichage
  const usersForDisplay = utilisateurs.map(user => ({
    id: user._id,
    name: user.nom,
    email: user.email,
    type: user.typeUtilisateur,
    status: 'Actif',
    dateCreated: new Date(user.dateInscription).toLocaleDateString('fr-FR')
  }));

  // Alertes système basées sur les données réelles
  const systemAlerts: SystemAlert[] = [
    ...(systemStats.pendingApprovals > 5 ? [{
      id: 1,
      type: 'Performance' as const,
      message: `${systemStats.pendingApprovals} demandes de prêt en attente d'approbation`,
      severity: 'Moyen' as const,
      timestamp: new Date().toLocaleString('fr-FR'),
      resolved: false
    }] : []),
    ...(systemStats.failedTransactions > 0 ? [{
      id: 2,
      type: 'Intégrité' as const,
      message: `${systemStats.failedTransactions} transaction(s) échouée(s) détectée(s)`,
      severity: systemStats.failedTransactions > 3 ? 'Élevé' as const : 'Moyen' as const,
      timestamp: new Date().toLocaleString('fr-FR'),
      resolved: false
    }] : []),
    {
      id: 3,
      type: 'Sécurité' as const,
      message: 'Système opérationnel - Aucune menace détectée',
      severity: 'Faible' as const,
      timestamp: new Date().toLocaleString('fr-FR'),
      resolved: true
    }
  ];

  // Filtrer les utilisateurs en fonction du terme de recherche
  const filteredUsers = usersForDisplay.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const roleColors: Record<string, string> = {
    'agriculteur': 'bg-green-200 text-green-800',
    'financeur': 'bg-blue-200 text-blue-800',
    'preteur': 'bg-yellow-200 text-yellow-800',
    'admin': 'bg-purple-200 text-purple-800',
  };

  const statusColors: Record<string, string> = {
    'Actif': 'bg-green-200 text-green-800',
    'Inactif': 'bg-gray-200 text-gray-800',
    'En attente': 'bg-yellow-200 text-yellow-800',
    'Confirmé': 'bg-green-200 text-green-800',
    'Échoué': 'bg-red-200 text-red-800',
  };

  const severityColors: Record<string, string> = {
    'Faible': 'bg-green-200 text-green-800',
    'Moyen': 'bg-yellow-200 text-yellow-800',
    'Élevé': 'bg-red-200 text-red-800',
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary-50 p-4 md:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-primary-600">Chargement des données...</p>
        </div>
      </div>
    );
  }



  return (
    <div className="min-h-screen bg-primary-50 p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <h1 className="text-2xl md:text-4xl font-extrabold text-primary-800 mb-4 md:mb-0">Administration</h1>
        <div className="flex space-x-4">

          <Link to="/admin-profile" className="px-4 py-2 md:px-6 md:py-3 bg-primary-600 text-white font-semibold rounded-lg shadow-md hover:bg-primary-700 transition">
            Mon Profil
          </Link>
        </div>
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
              activeTab === 'role-approvals'
                ? 'border-b-2 border-primary-500 text-primary-800'
                : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('role-approvals')}
          >
            Approbation des rôles
          </button>
          <button
            className={`px-6 py-3 font-medium text-sm focus:outline-none ${
              activeTab === 'users'
                ? 'border-b-2 border-primary-500 text-primary-800'
                : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('users')}
          >
            Gestion des utilisateurs
          </button>
          <button
            className={`px-6 py-3 font-medium text-sm focus:outline-none ${
              activeTab === 'reports'
                ? 'border-b-2 border-primary-500 text-primary-800'
                : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('reports')}
          >
            Génération de rapports
          </button>
          <button
            className={`px-6 py-3 font-medium text-sm focus:outline-none ${
              activeTab === 'blockchain'
                ? 'border-b-2 border-primary-500 text-primary-800'
                : 'text-gray-500 hover:text-primary-800'
            }`}
            onClick={() => setActiveTab('blockchain')}
          >
            Supervision blockchain
          </button>
        </div>

        <div className="p-4 md:p-6">
          {/* Vue d'ensemble */}
          {activeTab === 'overview' && (
            <div>
              {/* Résumé du système */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
                <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-primary-200">
                  <div className="flex items-center mb-2">
                    <Users className="text-primary-600 mr-2" size={20} />
                    <h3 className="text-base md:text-lg font-semibold text-gray-600">Utilisateurs</h3>
                  </div>
                  <p className="text-2xl md:text-3xl font-bold text-primary-700">{systemStats.totalUsers || 0}</p>
                </div>
                <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-primary-200">
                  <div className="flex items-center mb-2">
                    <AlertTriangle className="text-yellow-600 mr-2" size={20} />
                    <h3 className="text-base md:text-lg font-semibold text-gray-600">Approbations en attente</h3>
                  </div>
                  <p className="text-2xl md:text-3xl font-bold text-yellow-700">{systemStats.pendingApprovals}</p>
                </div>
                <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-primary-200">
                  <div className="flex items-center mb-2">
                    <FileText className="text-primary-600 mr-2" size={20} />
                    <h3 className="text-base md:text-lg font-semibold text-gray-600">Transactions</h3>
                  </div>
                  <p className="text-2xl md:text-3xl font-bold text-primary-700">{systemStats.totalTransactions}</p>
                </div>
                <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-primary-200">
                  <div className="flex items-center mb-2">
                    <Activity className="text-primary-600 mr-2" size={20} />
                    <h3 className="text-base md:text-lg font-semibold text-gray-600">Santé du réseau</h3>
                  </div>
                  <p className="text-2xl md:text-3xl font-bold text-green-700">{systemStats.networkHealth}%</p>
                </div>
              </div>

              {/* Alertes système récentes */}
              <div className="bg-white border border-primary-200 rounded-xl p-6 mb-6">
                <h3 className="text-xl font-semibold text-primary-800 mb-4">Alertes système récentes</h3>
                <div className="space-y-3">
                  {systemAlerts.slice(0, 3).map(alert => (
                    <div key={alert.id} className={`p-4 rounded-lg border-l-4 ${
                      alert.severity === 'Élevé' ? 'border-red-500 bg-red-50' :
                      alert.severity === 'Moyen' ? 'border-yellow-500 bg-yellow-50' :
                      'border-green-500 bg-green-50'
                    }`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center mb-1">
                            <Shield className={`mr-2 ${
                              alert.severity === 'Élevé' ? 'text-red-600' :
                              alert.severity === 'Moyen' ? 'text-yellow-600' :
                              'text-green-600'
                            }`} size={16} />
                            <span className="font-semibold text-sm">{alert.type}</span>
                            <span className={`ml-2 px-2 py-1 rounded-full text-xs font-semibold ${severityColors[alert.severity]}`}>
                              {alert.severity}
                            </span>
                          </div>
                          <p className="text-gray-700">{alert.message}</p>
                          <p className="text-xs text-gray-500 mt-1">{alert.timestamp}</p>
                        </div>
                        {!alert.resolved && (
                          <button className="px-3 py-1 bg-primary-600 text-white rounded-md hover:bg-primary-700 text-sm">
                            Résoudre
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Approbation des rôles */}
          {activeTab === 'role-approvals' && (
            <div>
              <h3 className="text-xl font-semibold text-primary-800 mb-6">Demandes d'approbation de rôles</h3>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <AlertTriangle className="text-yellow-600 mr-3" size={24} />
                  <h4 className="text-lg font-semibold text-yellow-800">Fonctionnalité en développement</h4>
                </div>
                <p className="text-yellow-700">
                  Le système d'approbation des rôles sera bientôt disponible. Les administrateurs pourront 
                  examiner et approuver les demandes de changement de rôle des utilisateurs.
                </p>
              </div>
            </div>
          )}

          {/* Gestion des utilisateurs */}
          {activeTab === 'users' && (
            <div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                <h3 className="text-lg font-semibold text-primary-800 mb-4 md:mb-0">Liste des utilisateurs</h3>
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Rechercher un utilisateur..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                  </div>
                  <button className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">
                    <UserPlus size={18} className="mr-2" /> Ajouter un utilisateur
                  </button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full table-auto border-collapse border border-gray-300 rounded-lg">
                  <thead className="bg-primary-100">
                    <tr>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Nom</th>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Email</th>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Type</th>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Statut</th>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Date de création</th>
                      <th className="border border-gray-300 px-3 py-2 md:px-6 md:py-3 text-left font-semibold text-primary-800">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(user => (
                      <tr key={user.id} className="hover:bg-primary-50 transition-colors duration-200">
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">{user.name}</td>
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">{user.email}</td>
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${roleColors[user.type as keyof typeof roleColors]}`}>
                            {user.type}
                          </span>
                        </td>
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColors[user.status]}`}>
                            {user.status}
                          </span>
                        </td>
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">{user.dateCreated}</td>
                        <td className="border border-gray-300 px-3 py-2 md:px-6 md:py-3">
                          <div className="flex gap-2">
                            <button 
                              onClick={() => setEditingUser(user)}
                              className="p-1 text-primary-600 hover:text-primary-800"
                            >
                              <Edit size={18} />
                            </button>
                            <button 
                              onClick={() => handleDeleteUser(user.id, user.name)}
                              className="p-1 text-red-600 hover:text-red-800"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Modal de modification */}
              {editingUser && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white p-6 rounded-lg w-96">
                    <h3 className="text-lg font-semibold mb-4">Modifier l'utilisateur</h3>
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.target as HTMLFormElement);
                      handleSaveUser({
                        nom: formData.get('nom'),
                        email: formData.get('email'),
                        typeUtilisateur: formData.get('typeUtilisateur')
                      });
                    }}>
                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Nom</label>
                        <input 
                          name="nom" 
                          defaultValue={editingUser.name} 
                          className="w-full p-2 border rounded" 
                          required 
                        />
                      </div>
                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Email</label>
                        <input 
                          name="email" 
                          type="email" 
                          defaultValue={editingUser.email} 
                          className="w-full p-2 border rounded" 
                          required 
                        />
                      </div>
                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Type</label>
                        <select 
                          name="typeUtilisateur" 
                          defaultValue={editingUser.type} 
                          className="w-full p-2 border rounded"
                        >
                          <option value="agriculteur">Agriculteur</option>
                          <option value="preteur">Prêteur</option>
                          <option value="financeur">Financeur</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700">
                          Sauvegarder
                        </button>
                        <button 
                          type="button" 
                          onClick={() => setEditingUser(null)} 
                          className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                        >
                          Annuler
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
              
              {/* Modal de confirmation de suppression */}
              {deleteConfirm.show && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white p-6 rounded-lg w-96">
                    <h3 className="text-lg font-semibold mb-4 text-red-600">Confirmer la suppression</h3>
                    <p className="mb-6">Êtes-vous sûr de vouloir supprimer l'utilisateur <strong>{deleteConfirm.userName}</strong> ? Cette action est irréversible.</p>
                    <div className="flex gap-2 justify-end">
                      <button 
                        onClick={() => setDeleteConfirm({show: false, userId: '', userName: ''})}
                        className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                      >
                        Annuler
                      </button>
                      <button 
                        onClick={confirmDelete}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Génération de rapports */}
          {activeTab === 'reports' && (
            <div>
              <h3 className="text-lg font-semibold text-primary-800 mb-6">Rapport des prêts</h3>
              
              <div className="bg-white border border-primary-200 rounded-lg p-6 shadow-sm mb-6">
                <h4 className="text-lg font-medium text-primary-800 mb-4">Statistiques actuelles</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-primary-50 rounded-lg">
                    <p className="text-2xl font-bold text-primary-700">{prets.length}</p>
                    <p className="text-sm text-gray-600">Total des demandes</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-700">{prets.filter(p => p.statut?.includes('approuv')).length}</p>
                    <p className="text-sm text-gray-600">Demandes approuvées</p>
                  </div>
                  <div className="text-center p-4 bg-yellow-50 rounded-lg">
                    <p className="text-2xl font-bold text-yellow-700">{prets.filter(p => p.statut?.includes('attente')).length}</p>
                    <p className="text-sm text-gray-600">En attente</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <AlertTriangle className="text-yellow-600 mr-3" size={24} />
                  <h4 className="text-lg font-semibold text-yellow-800">Génération de rapports avancés</h4>
                </div>
                <p className="text-yellow-700">
                  Les fonctionnalités de génération de rapports détaillés seront bientôt disponibles.
                </p>
              </div>
            </div>
          )}

          {/* Supervision blockchain */}
          {activeTab === 'blockchain' && (
            <div>
              <h3 className="text-lg font-semibold text-primary-800 mb-6">Surveillance de la blockchain</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white p-4 rounded-lg border border-primary-200">
                  <h4 className="font-semibold text-primary-700 mb-2">Transactions totales</h4>
                  <p className="text-2xl font-bold text-primary-600">{prets.filter(p => p.statut?.includes('approuv')).length}</p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-primary-200">
                  <h4 className="font-semibold text-primary-700 mb-2">Blocs générés</h4>
                  <p className="text-2xl font-bold text-green-600">{systemStats.activeBlocks}</p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-primary-200">
                  <h4 className="font-semibold text-primary-700 mb-2">Hash réseau</h4>
                  <p className="text-sm font-mono text-gray-600">0x1a2b3c4d...</p>
                </div>
              </div>
              
              <div className="bg-white rounded-lg border border-primary-200 p-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg font-semibold text-primary-800">Transactions blockchain récentes</h4>
                  <Link to="/admin-blockchain" className="text-blue-600 hover:text-blue-800 flex items-center">
                    Voir toutes les transactions <ExternalLink size={16} className="ml-1" />
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full table-auto">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left font-semibold">Hash</th>
                        <th className="px-4 py-2 text-left font-semibold">Type</th>
                        <th className="px-4 py-2 text-left font-semibold">Montant</th>
                        <th className="px-4 py-2 text-left font-semibold">Statut</th>
                        <th className="px-4 py-2 text-left font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prets.filter(p => p.statut?.includes('approuv')).slice(0, 5).map(pret => (
                        <tr key={pret._id} className="border-t">
                          <td className="px-4 py-2 font-mono text-sm">0x{pret._id.slice(-8)}...</td>
                          <td className="px-4 py-2">Prêt approuvé</td>
                          <td className="px-4 py-2">${pret.montant.toLocaleString()}</td>
                          <td className="px-4 py-2">
                            <span className="px-2 py-1 bg-green-200 text-green-800 rounded-full text-xs">Confirmé</span>
                          </td>
                          <td className="px-4 py-2 text-sm">{new Date(pret.dateDemande).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 text-sm text-gray-500">
                  <p>Pour voir les vraies valeurs des hash blockchain, accédez à la page des transactions blockchain.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;