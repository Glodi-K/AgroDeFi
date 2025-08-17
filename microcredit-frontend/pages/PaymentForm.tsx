import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, CreditCard, Lock, CheckCircle } from 'lucide-react';
import { useUser } from '../context/UserContext';

const PaymentForm: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData } = useUser();
  const investmentData = location.state?.investmentData;
  
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    billingAddress: '',
    city: '',
    zipCode: '',
    country: 'US'
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  // Rediriger si pas de données d'investissement
  if (!investmentData) {
    navigate('/investment-form');
    return null;
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts: string[] = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Numéro de carte
    const cardNumber = formData.cardNumber.replace(/\s/g, '');
    if (!cardNumber) {
      newErrors.cardNumber = 'Numéro de carte requis';
    } else if (cardNumber.length !== 16) {
      newErrors.cardNumber = 'Le numéro de carte doit contenir 16 chiffres';
    }

    // Date d'expiration
    if (!formData.expiryDate) {
      newErrors.expiryDate = 'Date d\'expiration requise';
    } else if (!/^\d{2}\/\d{2}$/.test(formData.expiryDate)) {
      newErrors.expiryDate = 'Format: MM/AA';
    } else {
      const [month, year] = formData.expiryDate.split('/');
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear() % 100;
      const currentMonth = currentDate.getMonth() + 1;
      
      if (parseInt(month) < 1 || parseInt(month) > 12) {
        newErrors.expiryDate = 'Mois invalide';
      } else if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
        newErrors.expiryDate = 'Carte expirée';
      }
    }

    // CVV
    if (!formData.cvv) {
      newErrors.cvv = 'CVV requis';
    } else if (!/^\d{3,4}$/.test(formData.cvv)) {
      newErrors.cvv = 'CVV doit contenir 3 ou 4 chiffres';
    }

    // Nom du titulaire
    if (!formData.cardholderName.trim()) {
      newErrors.cardholderName = 'Nom du titulaire requis';
    } else if (formData.cardholderName.trim().length < 2) {
      newErrors.cardholderName = 'Nom trop court';
    }

    // Adresse de facturation
    if (!formData.billingAddress.trim()) {
      newErrors.billingAddress = 'Adresse de facturation requise';
    }

    // Ville
    if (!formData.city.trim()) {
      newErrors.city = 'Ville requise';
    }

    // Code postal
    if (!formData.zipCode.trim()) {
      newErrors.zipCode = 'Code postal requis';
    } else if (!/^\d{5}(-\d{4})?$/.test(formData.zipCode)) {
      newErrors.zipCode = 'Format: 12345 ou 12345-6789';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setProcessing(true);
    
    try {
      // Simuler le traitement du paiement
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Créer l'investissement
      const response = await fetch('http://localhost:3000/api/invest-company', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(investmentData.amount),
          duration: parseInt(investmentData.duration),
          interestRate: investmentData.interestRate,
          financeurId: userData?.id // Inclure l'ID du financeur
        })
      });

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/financeur-dashboard', { 
            state: { 
              message: 'Investissement créé avec succès !',
              activeTab: 'investments' // Rediriger vers l'onglet "Mes Investissements"
            }
          });
        }, 3000);
      } else {
        throw new Error('Erreur lors de la création de l\'investissement');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors du traitement. Veuillez réessayer.');
    } finally {
      setProcessing(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-primary-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center max-w-md">
          <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
          <h2 className="text-2xl font-bold text-green-800 mb-2">Investissement réussi !</h2>
          <p className="text-gray-600 mb-4">
            Votre investissement de ${parseFloat(investmentData.amount).toLocaleString()} a été traité avec succès.
          </p>
          <p className="text-sm text-gray-500">
            Redirection vers votre dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button 
            onClick={() => navigate('/investment-form')}
            className="mr-4 p-2 text-primary-600 hover:bg-primary-100 rounded-lg"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl md:text-3xl font-bold text-primary-800">
            Paiement sécurisé
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Résumé de la commande */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-primary-800 mb-4">Résumé</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>Montant:</span>
                  <span className="font-semibold">${parseFloat(investmentData.amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Durée:</span>
                  <span className="font-semibold">{investmentData.duration} mois</span>
                </div>
                <div className="flex justify-between">
                  <span>Taux:</span>
                  <span className="font-semibold">{investmentData.interestRate}% / an</span>
                </div>
                <div className="flex justify-between">
                  <span>Retour estimé:</span>
                  <span className="font-semibold">${investmentData.expectedReturn.toFixed(2)}</span>
                </div>
                <hr className="my-3" />
                <div className="flex justify-between font-bold text-primary-800">
                  <span>Total à recevoir:</span>
                  <span>${(parseFloat(investmentData.amount) + investmentData.expectedReturn).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Formulaire de paiement */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
              <div className="flex items-center mb-6">
                <Lock className="mr-2 text-green-600" size={20} />
                <span className="text-sm text-green-600 font-medium">Paiement 100% sécurisé</span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Informations de carte */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    <CreditCard className="inline mr-2" size={20} />
                    Informations de carte
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Numéro de carte
                      </label>
                      <input
                        type="text"
                        value={formData.cardNumber}
                        onChange={(e) => setFormData({...formData, cardNumber: formatCardNumber(e.target.value)})}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${
                          errors.cardNumber ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                      />
                      {errors.cardNumber && <p className="text-red-500 text-sm mt-1">{errors.cardNumber}</p>}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date d'expiration
                      </label>
                      <input
                        type="text"
                        value={formData.expiryDate}
                        onChange={(e) => setFormData({...formData, expiryDate: formatExpiryDate(e.target.value)})}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${
                          errors.expiryDate ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="MM/AA"
                        maxLength={5}
                      />
                      {errors.expiryDate && <p className="text-red-500 text-sm mt-1">{errors.expiryDate}</p>}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        CVV
                      </label>
                      <input
                        type="text"
                        value={formData.cvv}
                        onChange={(e) => setFormData({...formData, cvv: e.target.value.replace(/\D/g, '')})}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${
                          errors.cvv ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="123"
                        maxLength={4}
                      />
                      {errors.cvv && <p className="text-red-500 text-sm mt-1">{errors.cvv}</p>}
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nom du titulaire
                      </label>
                      <input
                        type="text"
                        value={formData.cardholderName}
                        onChange={(e) => setFormData({...formData, cardholderName: e.target.value.toUpperCase()})}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${
                          errors.cardholderName ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="JOHN DOE"
                      />
                      {errors.cardholderName && <p className="text-red-500 text-sm mt-1">{errors.cardholderName}</p>}
                    </div>
                  </div>
                </div>

                {/* Adresse de facturation */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Adresse de facturation
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Adresse
                      </label>
                      <input
                        type="text"
                        value={formData.billingAddress}
                        onChange={(e) => setFormData({...formData, billingAddress: e.target.value})}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${
                          errors.billingAddress ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="123 Main Street"
                      />
                      {errors.billingAddress && <p className="text-red-500 text-sm mt-1">{errors.billingAddress}</p>}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ville
                      </label>
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({...formData, city: e.target.value})}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${
                          errors.city ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="New York"
                      />
                      {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Code postal
                      </label>
                      <input
                        type="text"
                        value={formData.zipCode}
                        onChange={(e) => setFormData({...formData, zipCode: e.target.value})}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${
                          errors.zipCode ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="12345"
                      />
                      {errors.zipCode && <p className="text-red-500 text-sm mt-1">{errors.zipCode}</p>}
                    </div>
                  </div>
                </div>

                {/* Boutons */}
                <div className="flex gap-4 pt-6">
                  <button
                    type="button"
                    onClick={() => navigate('/investment-form')}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50"
                    disabled={processing}
                  >
                    Retour
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 disabled:opacity-50"
                    disabled={processing}
                  >
                    {processing ? 'Traitement...' : `Investir`}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentForm;