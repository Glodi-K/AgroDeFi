import React, { useState } from 'react';
import { X, DollarSign, Calculator, TrendingUp } from 'lucide-react';

interface InvestmentRepaymentModalProps {
  investment: any;
  isOpen: boolean;
  onClose: () => void;
  onRepayment: (investmentId: string, montant: number) => void;
}

const InvestmentRepaymentModal: React.FC<InvestmentRepaymentModalProps> = ({ 
  investment, 
  isOpen, 
  onClose, 
  onRepayment 
}) => {
  const [loading, setLoading] = useState(false);

  if (!isOpen || !investment) return null;

  // Calculer le rendement avec la nouvelle formule
  const rendement = (investment.amount * investment.interestRate * investment.duration) / 1200;
  const montantTotal = investment.amount + rendement;

  const handleRepayment = async () => {
    setLoading(true);
    try {
      await onRepayment(investment._id, montantTotal);
      onClose();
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
          <h3 className="text-xl font-semibold text-gray-800">Rembourser l'investissement</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
            <Calculator className="mr-2" size={16} />
            Détails de l'investissement
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Capital investi:</span>
              <span className="font-semibold">${investment.amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Taux d'intérêt:</span>
              <span>{investment.interestRate}%</span>
            </div>
            <div className="flex justify-between">
              <span>Durée:</span>
              <span>{investment.duration} mois</span>
            </div>
            <div className="flex justify-between text-orange-600">
              <span>Rendement calculé:</span>
              <span className="font-semibold">${rendement.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-green-600 border-t pt-2">
              <span>Total à rembourser:</span>
              <span>${montantTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800 text-sm">
            <strong>Attention:</strong> Ce remboursement sera déduit du portefeuille d'entreprise.
            Assurez-vous d'avoir suffisamment de fonds disponibles.
          </p>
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
            onClick={handleRepayment}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition flex items-center justify-center"
          >
            {loading ? (
              'Traitement...'
            ) : (
              <>
                <TrendingUp className="mr-2" size={16} />
                Rembourser ${montantTotal.toFixed(2)}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvestmentRepaymentModal;