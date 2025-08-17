import React, { useState } from 'react';
import { X, DollarSign, Calculator } from 'lucide-react';

interface RepaymentModalProps {
  pret: any;
  isOpen: boolean;
  onClose: () => void;
  onRepayment: (pretId: string, montant: number) => void;
}

const RepaymentModal: React.FC<RepaymentModalProps> = ({ pret, isOpen, onClose, onRepayment }) => {
  const [montantRemboursement, setMontantRemboursement] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !pret) return null;

  // Calculer l'intérêt avec la nouvelle formule
  const interet = (pret.montant * (pret.tauxInteret || 12) * pret.duree) / 1200;
  const montantTotal = pret.montant + interet;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const montant = parseFloat(montantRemboursement);
    
    if (!montant || montant <= 0) {
      alert('Veuillez saisir un montant valide');
      return;
    }

    setLoading(true);
    try {
      await onRepayment(pret._id, montant);
      onClose();
      setMontantRemboursement('');
    } catch (error) {
      console.error('Erreur remboursement:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-800">Rembourser le prêt</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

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
                value={montantRemboursement}
                onChange={(e) => setMontantRemboursement(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"
                required
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Formule: (montant × taux × durée) / 1200
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setMontantRemboursement(montantTotal.toFixed(2))}
              className="flex-1 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition"
            >
              Remboursement complet
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {loading ? 'Traitement...' : 'Rembourser'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RepaymentModal;