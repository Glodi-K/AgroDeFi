import React, { useState, useEffect } from 'react';
import { Link2, CheckCircle, Clock } from 'lucide-react';
import { transactionService } from '../services/api';
import { useUser } from '../context/UserContext';

const BlockchainHistory: React.FC = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { userData } = useUser();
  
  useEffect(() => {
    const loadTransactions = async () => {
      try {
        if (userData?.id) {
          const data = await transactionService.obtenirTransactionsBlockchain(userData.id);
          setTransactions(data);
        }
      } catch (error) {
        console.error('Erreur chargement transactions:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadTransactions();
  }, [userData]);
  
  if (loading) {
    return (
      <div className="min-h-screen bg-primary-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <Clock className="mx-auto h-16 w-16 text-gray-400 mb-4 animate-spin" />
          <p className="text-gray-600">Chargement des transactions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-8">
          <Link2 className="text-primary-600 mr-3" size={32} />
          <h1 className="text-3xl font-bold text-primary-800">Mes Transactions Blockchain</h1>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-semibold text-primary-800 mb-6">Historique Blockchain</h3>
          
          {transactions.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h4 className="text-lg font-semibold text-gray-600 mb-2">Aucune transaction blockchain</h4>
              <p className="text-gray-500">Vos transactions blockchain apparaîtront ici après vos remboursements.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map(tx => (
                <div key={tx._id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        {tx.type === 'approbation' ? (
                          <CheckCircle className="text-blue-600 mr-2" size={20} />
                        ) : tx.type === 'remboursement' ? (
                          <CheckCircle className="text-green-600 mr-2" size={20} />
                        ) : (
                          <CheckCircle className="text-gray-600 mr-2" size={20} />
                        )}
                        <h4 className="font-semibold text-lg">
                          {tx.type === 'approbation' ? 'Approbation du contrat' : 
                           tx.type === 'remboursement' ? 'Remboursement' : 
                           tx.type === 'décaissement' ? 'Décaissement' : tx.type}
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Montant:</span> ${tx.montant.toLocaleString()}
                        </div>
                        <div>
                          <span className="font-medium">Date:</span> {new Date(tx.date).toLocaleString()}
                        </div>
                        {tx.statutRemboursement && (
                          <div>
                            <span className="font-medium">Statut de remboursement:</span>
                            <span className={`ml-2 px-2 py-1 rounded-full text-xs font-semibold ${tx.statutRemboursement === 'remboursé' ? 'bg-green-200 text-green-800' : tx.statutRemboursement === 'remboursement partiel' ? 'bg-yellow-200 text-yellow-800' : 'bg-red-200 text-red-800'}`}>
                              {tx.statutRemboursement}
                            </span>
                          </div>
                        )}
                        {tx.transactionHash && (
                          <div className="md:col-span-2">
                            <span className="font-medium">Hash de transaction:</span>
                            <p className="font-mono text-xs break-all text-blue-600">{tx.transactionHash}</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-green-200 text-green-800 rounded-full text-sm font-semibold">
                      {tx.statut}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">🔒 Sécurité Blockchain</h4>
            <p className="text-sm text-blue-700">
              Toutes vos transactions sont enregistrées de manière permanente et sécurisée sur la blockchain. 
              Elles ne peuvent pas être modifiées ou supprimées, garantissant la transparence totale.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlockchainHistory;