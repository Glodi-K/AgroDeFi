import React, { useState } from 'react';
import { X, CreditCard, DollarSign, Calculator, Lock } from 'lucide-react';

interface RepaymentFormProps {
  pret: any;
  isOpen: boolean;
  onClose: () => void;
  onRepayment: (pretId: string, montant: number, donnesBancaires: any) => void;
}

const RepaymentForm: React.FC<RepaymentFormProps> = ({ pret, isOpen, onClose, onRepayment }) => {
  const [montantRemboursement, setMontantRemboursement] = useState('');
  const [donnesBancaires, setDonnesBancaires] = useState({
    numeroCarte: '',
    nomTitulaire: '',
    dateExpiration: '',
    cvv: '',
    typeRemboursement: 'complet'
  });
  const [loading, setLoading] = useState(false);

  if (!isOpen || !pret) return null;

  const interet = (pret.montant * (pret.tauxInteret || 12) * pret.duree) / 1200;
  const montantTotal = pret.montant + interet;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!donnesBancaires.numeroCarte || !donnesBancaires.nomTitulaire || !donnesBancaires.dateExpiration || !donnesBancaires.cvv) {
      alert('Veuillez remplir toutes les informations bancaires');
      return;
    }

    const montant = donnesBancaires.typeRemboursement === 'complet' 
      ? montantTotal 
      : parseFloat(montantRemboursement);

    if (!montant || montant <= 0) {
      alert('Montant invalide');
      return;
    }

    setLoading(true);
    try {
      await onRepayment(pret._id, montant, donnesBancaires);
      onClose();
      setDonnesBancaires({
        numeroCarte: '',
        nomTitulaire: '',
        dateExpiration: '',
        cvv: '',
        typeRemboursement: 'complet'
      });
      setMontantRemboursement('');
    } catch (error) {
      console.error('Erreur remboursement:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-800">Rembourser le prêt</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        {/* Détails du prêt */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
            <Calculator className="mr-2" size={16} />
            Détails du prêt
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Capital emprunté:</span>
              <span className="font-semibold">${pret.montant.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Taux d'intérêt:</span>
              <span>{pret.tauxInteret || 12}%</span>
            </div>
            <div className="flex justify-between">
              <span>Durée:</span>
              <span>{pret.duree} mois</span>
            </div>
            <div className="flex justify-between text-orange-600">
              <span>Intérêts calculés:</span>
              <span className="font-semibold">${interet.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-green-600 border-t pt-2">
              <span>Total à rembourser:</span>
              <span>${montantTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Type de remboursement */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de remboursement
            </label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="typeRemboursement"
                  value="complet"
                  checked={donnesBancaires.typeRemboursement === 'complet'}
                  onChange={(e) => setDonnesBancaires({...donnesBancaires, typeRemboursement: e.target.value})}
                  className="mr-2"
                />
                <span>Remboursement complet (${montantTotal.toFixed(2)})</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="typeRemboursement"
                  value="partiel"
                  checked={donnesBancaires.typeRemboursement === 'partiel'}
                  onChange={(e) => setDonnesBancaires({...donnesBancaires, typeRemboursement: e.target.value})}
                  className="mr-2"
                />
                <span>Remboursement partiel</span>
              </label>
            </div>
          </div>

          {/* Montant personnalisé */}
          {donnesBancaires.typeRemboursement === 'partiel' && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Montant du remboursement
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max={montantTotal}
                  value={montantRemboursement}
                  onChange={(e) => setMontantRemboursement(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                  required
                />
              </div>
            </div>
          )}

          {/* Informations bancaires */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
              <CreditCard className="mr-2" size={16} />
              Informations bancaires
            </h4>
            
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Numéro de carte
                </label>
                <input
                  type="text"
                  value={donnesBancaires.numeroCarte}
                  onChange={(e) => setDonnesBancaires({...donnesBancaires, numeroCarte: e.target.value})}
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom du titulaire
                </label>
                <input
                  type="text"
                  value={donnesBancaires.nomTitulaire}
                  onChange={(e) => setDonnesBancaires({...donnesBancaires, nomTitulaire: e.target.value})}
                  placeholder="Jean Dupont"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date d'expiration
                  </label>
                  <input
                    type="text"
                    value={donnesBancaires.dateExpiration}
                    onChange={(e) => setDonnesBancaires({...donnesBancaires, dateExpiration: e.target.value})}
                    placeholder="MM/AA"
                    maxLength={5}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    CVV
                  </label>
                  <input
                    type="password"
                    value={donnesBancaires.cvv}
                    onChange={(e) => setDonnesBancaires({...donnesBancaires, cvv: e.target.value})}
                    placeholder="123"
                    maxLength={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
            </div>
            
            <div className="flex items-center mt-3 text-xs text-gray-500">
              <Lock className="mr-1" size={12} />
              <span>Vos informations sont sécurisées et cryptées</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {loading ? 'Traitement...' : `Rembourser $${donnesBancaires.typeRemboursement === 'complet' ? montantTotal.toFixed(2) : (montantRemboursement || '0')}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RepaymentForm;