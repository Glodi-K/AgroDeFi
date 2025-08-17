import React, { useState, useEffect } from 'react';
import { Link2, CheckCircle, Clock, ExternalLink, Search, Filter, AlertTriangle } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { transactionService } from '../services/api';
import axios from 'axios';

interface BlockchainTransaction {
  _id: string;
  utilisateur: {
    _id: string;
    nom: string;
    email: string;
    typeUtilisateur: string;
  };
  pret: {
    _id: string;
    nom?: string;
    montant: number;
    statut: string;
    motif?: string;
  };
  montant: number;
  type: string;
  methode: string;
  date: string;
  statut: string;
  statutRemboursement?: string;
  transactionHash: string;
}

const AdminBlockchainTransactions: React.FC = () => {
  const [transactions, setTransactions] = useState<BlockchainTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const { userData } = useUser();
  
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Essayer d'abord avec le service API
        try {
          const data = await transactionService.obtenirToutesTransactionsBlockchain();
          setTransactions(data);
          return;
        } catch (serviceError) {
          console.warn('Erreur avec le service API, tentative avec axios direct:', serviceError);
        }
        
        // Si ça échoue, essayer avec axios directement
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/admin/blockchain-transactions', {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        setTransactions(response.data);
      } catch (err: any) {
        console.error('Erreur chargement transactions blockchain:', err);
        setError(err.response?.data?.message || 'Erreur lors du chargement des transactions');
      } finally {
        setLoading(false);
      }
    };
    
    loadTransactions();
  }, []);
  
  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = 
      tx.transactionHash.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.utilisateur?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.pret?.motif?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType ? tx.type === filterType : true;
    
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complété': return 'bg-green-200 text-green-800';
      case 'en attente': return 'bg-yellow-200 text-yellow-800';
      case 'échoué': return 'bg-red-200 text-red-800';
      default: return 'bg-gray-200 text-gray-800';
    }
  };

  const getRemboursementStatusColor = (status?: string) => {
    switch (status) {
      case 'remboursé': return 'bg-green-200 text-green-800';
      case 'remboursement partiel': return 'bg-yellow-200 text-yellow-800';
      case 'non remboursé': return 'bg-red-200 text-red-800';
      default: return 'bg-gray-200 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'approbation': return <CheckCircle className="text-blue-600 mr-2" size={20} />;
      case 'remboursement': return <CheckCircle className="text-green-600 mr-2" size={20} />;
      case 'décaissement': return <CheckCircle className="text-purple-600 mr-2" size={20} />;
      case 'frais': return <CheckCircle className="text-orange-600 mr-2" size={20} />;
      default: return <CheckCircle className="text-gray-600 mr-2" size={20} />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'approbation': return 'Approbation du contrat';
      case 'remboursement': return 'Remboursement';
      case 'décaissement': return 'Décaissement';
      case 'frais': return 'Frais';
      default: return type;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <Clock className="mx-auto h-16 w-16 text-gray-400 mb-4 animate-spin" />
          <p className="text-gray-600">Chargement des transactions blockchain...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="min-h-screen bg-primary-50 p-8 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-xl shadow-md max-w-md">
          <AlertTriangle className="mx-auto h-16 w-16 text-red-500 mb-4" />
          <h2 className="text-xl font-bold text-red-600 mb-2">Erreur</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center mb-8">
          <Link2 className="text-primary-600 mr-3" size={32} />
          <h1 className="text-3xl font-bold text-primary-800">Transactions Blockchain (Admin)</h1>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
            <h3 className="text-xl font-semibold text-primary-800 mb-4 md:mb-0">Historique Complet Blockchain</h3>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher par hash, utilisateur..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
              </div>
              <div className="relative">
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Tous les types</option>
                  <option value="approbation">Approbation</option>
                  <option value="remboursement">Remboursement</option>
                  <option value="décaissement">Décaissement</option>
                  <option value="frais">Frais</option>
                </select>
                <Filter className="absolute left-3 top-2.5 text-gray-400" size={18} />
              </div>
            </div>
          </div>
          
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h4 className="text-lg font-semibold text-gray-600 mb-2">Aucune transaction blockchain</h4>
              <p className="text-gray-500">Aucune transaction blockchain ne correspond à vos critères de recherche.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto border-collapse border border-gray-300 rounded-lg">
                <thead className="bg-primary-100">
                  <tr>
                    <th className="border border-gray-300 px-4 py-2 text-left font-semibold text-primary-800">Type</th>
                    <th className="border border-gray-300 px-4 py-2 text-left font-semibold text-primary-800">Utilisateur</th>
                    <th className="border border-gray-300 px-4 py-2 text-left font-semibold text-primary-800">Montant</th>
                    <th className="border border-gray-300 px-4 py-2 text-left font-semibold text-primary-800">Date</th>
                    <th className="border border-gray-300 px-4 py-2 text-left font-semibold text-primary-800">Statut</th>
                    <th className="border border-gray-300 px-4 py-2 text-left font-semibold text-primary-800">Remboursement</th>
                    <th className="border border-gray-300 px-4 py-2 text-left font-semibold text-primary-800">Hash Blockchain</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map(tx => (
                    <tr key={tx._id} className="hover:bg-primary-50 transition-colors duration-200">
                      <td className="border border-gray-300 px-4 py-2">
                        <div className="flex items-center">
                          {getTypeIcon(tx.type)}
                          <span>{getTypeLabel(tx.type)}</span>
                        </div>
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        <div>
                          <p className="font-medium">{tx.utilisateur?.nom}</p>
                          <p className="text-xs text-gray-500">{tx.utilisateur?.email}</p>
                        </div>
                      </td>
                      <td className="border border-gray-300 px-4 py-2">${tx.montant.toLocaleString()}</td>
                      <td className="border border-gray-300 px-4 py-2">{new Date(tx.date).toLocaleString()}</td>
                      <td className="border border-gray-300 px-4 py-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(tx.statut)}`}>
                          {tx.statut}
                        </span>
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {tx.statutRemboursement && (
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getRemboursementStatusColor(tx.statutRemboursement)}`}>
                            {tx.statutRemboursement}
                          </span>
                        )}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        <div className="flex items-center">
                          <span className="font-mono text-xs break-all text-blue-600">{tx.transactionHash}</span>
                          <a 
                            href={`https://etherscan.io/tx/${tx.transactionHash}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="ml-2 text-blue-600 hover:text-blue-800"
                          >
                            <ExternalLink size={14} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2">🔒 Sécurité Blockchain</h4>
          <p className="text-sm text-blue-700">
            Toutes les transactions sont enregistrées de manière permanente et sécurisée sur la blockchain. 
            Les hash affichés sont les identifiants uniques des transactions sur la blockchain Ethereum.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminBlockchainTransactions;