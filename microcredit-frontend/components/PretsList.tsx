import React, { useState, useEffect } from 'react';
import { pretService, Pret } from '../services/api';
import { CreditCard, User, DollarSign, Calendar, Leaf, Shield, FileText, CheckCircle, Trash2, Clock } from 'lucide-react';

const PretsList: React.FC = () => {
  const [prets, setPrets] = useState<Pret[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    chargerPrets();
  }, []);

  const chargerPrets = async () => {
    try {
      setLoading(true);
      const data = await pretService.obtenirPrets();
      setPrets(data);
    } catch (err) {
      setError('Erreur lors du chargement des prêts');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const validerPret = async (id: string) => {
    try {
      await pretService.validerPret(id);
      alert('Prêt validé avec succès!');
      chargerPrets(); // Recharger la liste
    } catch (err) {
      alert('Erreur lors de la validation du prêt');
      console.error('Erreur:', err);
    }
  };

  const supprimerPret = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce prêt?')) {
      try {
        await pretService.supprimerPret(id);
        alert('Prêt supprimé avec succès!');
        chargerPrets(); // Recharger la liste
      } catch (err) {
        alert('Erreur lors de la suppression du prêt');
        console.error('Erreur:', err);
      }
    }
  };

  if (loading) return <div className="text-center p-4">Chargement...</div>;
  if (error) return <div className="text-red-500 text-center p-4">{error}</div>;

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center mb-6">
        <CreditCard className="text-green-700 mr-3" size={32} />
        <h2 className="text-3xl font-bold text-green-700">Liste des Demandes de Prêt</h2>
      </div>
      
      {prets.length === 0 ? (
        <p className="text-gray-500 text-center">Aucune demande de prêt trouvée.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {prets.map((pret) => (
            <div key={pret._id} className="bg-white rounded-lg shadow-lg p-6 border border-green-100">
              <div className="mb-4">
                <div className="flex items-center mb-2">
                  <User className="text-green-600 mr-2" size={20} />
                  <h3 className="text-xl font-semibold text-green-800">{pret.nom}</h3>
                </div>
                <p className="text-gray-600">Responsable: {pret.responsable}</p>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center">
                  <DollarSign className="text-gray-500 mr-2" size={16} />
                  <span className="font-medium">Montant:</span> ${pret.montant.toLocaleString()}
                </div>
                <div className="flex items-center">
                  <Calendar className="text-gray-500 mr-2" size={16} />
                  <span className="font-medium">Durée:</span> {pret.duree} mois
                </div>
                <div className="flex items-center">
                  <Clock className="text-gray-500 mr-2" size={16} />
                  <span className="font-medium">Date:</span> {pret.dateDemande}
                </div>
                <div className="flex items-center">
                  <Leaf className="text-gray-500 mr-2" size={16} />
                  <span className="font-medium">Culture:</span> {pret.culture}
                </div>
                <div className="flex items-center">
                  <Shield className="text-gray-500 mr-2" size={16} />
                  <span className="font-medium">Garantie:</span> {pret.garantie}
                </div>
              </div>
              
              <div className="mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  pret.statut === 'approuvé' ? 'bg-green-100 text-green-800' :
                  pret.statut === 'rejeté' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {pret.statut}
                </span>
              </div>
              
              {pret.description && (
                <div className="flex items-start mb-4">
                  <FileText className="text-gray-500 mr-2 mt-1" size={16} />
                  <p className="text-gray-700 text-sm">{pret.description}</p>
                </div>
              )}
              
              <div className="flex gap-2">
                <button
                  onClick={() => validerPret(pret._id)}
                  className="flex-1 flex items-center justify-center bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
                >
                  <CheckCircle className="mr-2" size={16} />
                  Valider
                </button>
                <button
                  onClick={() => supprimerPret(pret._id)}
                  className="flex-1 flex items-center justify-center bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
                >
                  <Trash2 className="mr-2" size={16} />
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PretsList;