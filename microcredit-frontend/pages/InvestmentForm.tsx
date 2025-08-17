import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, DollarSign, Calendar, TrendingUp } from 'lucide-react';

const InvestmentForm: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    amount: '',
    duration: '12',
    acceptTerms: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const getDurationRate = (duration: string) => {
    switch (duration) {
      case '6': return 7;
      case '12': return 8.5;
      case '24': return 10;
      default: return 8.5;
    }
  };

  const calculateReturn = () => {
    if (!formData.amount) return 0;
    const amount = parseFloat(formData.amount);
    const rate = getDurationRate(formData.duration);
    const duration = parseInt(formData.duration);
    return (amount * rate * duration) / (100 * 12);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.amount) {
      newErrors.amount = 'Le montant est requis';
    } else if (parseFloat(formData.amount) < 100) {
      newErrors.amount = 'Le montant minimum est de 100$';
    } else if (parseFloat(formData.amount) > 100000) {
      newErrors.amount = 'Le montant maximum est de 100,000$';
    }

    if (!formData.acceptTerms) {
      newErrors.acceptTerms = 'Vous devez accepter les conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // Passer les données au formulaire de paiement
      navigate('/payment-form', { 
        state: { 
          investmentData: {
            ...formData,
            interestRate: getDurationRate(formData.duration),
            expectedReturn: calculateReturn()
          }
        }
      });
    }
  };

  return (
    <div className="min-h-screen bg-primary-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button 
            onClick={() => navigate('/financeur-dashboard')}
            className="mr-4 p-2 text-primary-600 hover:bg-primary-100 rounded-lg"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl md:text-3xl font-bold text-primary-800">
            Investir dans AgroDeFi
          </h1>
        </div>

        {/* Formulaire d'investissement */}
        <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-primary-800 mb-2">
              Détails de votre investissement
            </h2>
            <p className="text-gray-600">
              Investissez dans AgroDeFi et soutenez l'agriculture tout en générant des revenus.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Montant */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <DollarSign className="inline mr-1" size={16} />
                Montant à investir
              </label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500">$</span>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className={`w-full pl-8 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                    errors.amount ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="1,000"
                  min="100"
                  max="100000"
                />
              </div>
              {errors.amount && <p className="text-red-500 text-sm mt-1">{errors.amount}</p>}
              <p className="text-xs text-gray-500 mt-1">Minimum: $100 - Maximum: $100,000</p>
            </div>

            {/* Durée */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="inline mr-1" size={16} />
                Durée d'investissement
              </label>
              <select
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="6">6 mois (7% par an)</option>
                <option value="12">12 mois (8.5% par an)</option>
                <option value="24">24 mois (10% par an)</option>
              </select>
            </div>

            {/* Résumé de l'investissement */}
            {formData.amount && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-3">
                  <TrendingUp className="inline mr-1" size={16} />
                  Résumé de votre investissement
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Capital investi:</p>
                    <p className="font-bold text-green-700">${parseFloat(formData.amount).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Taux d'intérêt:</p>
                    <p className="font-bold text-green-700">{getDurationRate(formData.duration)}% / an</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Durée:</p>
                    <p className="font-bold text-green-700">{formData.duration} mois</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Retour estimé:</p>
                    <p className="font-bold text-green-700">${calculateReturn().toFixed(2)}</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-green-200">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total à recevoir:</span>
                    <span className="font-bold text-green-800">
                      ${(parseFloat(formData.amount) + calculateReturn()).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Conditions */}
            <div>
              <label className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  checked={formData.acceptTerms}
                  onChange={(e) => setFormData({...formData, acceptTerms: e.target.checked})}
                  className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="text-sm text-gray-700">
                  J'accepte les{' '}
                  <a href="#" className="text-primary-600 hover:underline">
                    conditions d'investissement
                  </a>{' '}
                  et je comprends que tout investissement comporte des risques.
                </span>
              </label>
              {errors.acceptTerms && <p className="text-red-500 text-sm mt-1">{errors.acceptTerms}</p>}
            </div>

            {/* Informations importantes */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 mb-2">Informations importantes</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Vos fonds seront utilisés pour financer les prêts agricoles</li>
                <li>• Les intérêts sont calculés mensuellement</li>
                <li>• Retrait anticipé possible avec pénalité de 10%</li>
                <li>• Investissement sécurisé par la blockchain</li>
              </ul>
            </div>

            {/* Boutons */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/financeur-dashboard')}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700"
              >
                Continuer vers le paiement
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InvestmentForm;