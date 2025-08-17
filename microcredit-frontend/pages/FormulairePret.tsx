import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, DollarSign, Calendar, User, Shield } from 'lucide-react';

const NouveauPret: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    montant: '',
    duree: '12',
    tauxInteret: '10',
    emprunteur: '',
    motif: '',
    garantie: ''
  });

  // Fonction pour calculer automatiquement le taux d'intérêt basé sur le montant
  const calculerTauxInteretAuto = (montant: number): string => {
    if (montant < 200) return '5';
    if (montant <= 500) return '6';
    if (montant <= 1000) return '8';
    if (montant <= 2500) return '10';
    if (montant <= 5000) return '12';
    if (montant <= 10000) return '15';
    if (montant <= 20000) return '18';
    return '20';
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (name === 'montant') {
      const montant = parseFloat(value) || 0;
      const nouveauTaux = calculerTauxInteretAuto(montant);
      
      setFormData(prev => ({
        ...prev,
        [name]: value,
        tauxInteret: nouveauTaux
      }));
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      const userId = userData.id;
      
      if (!userId) {
        alert('Erreur: Utilisateur non connecté');
        return;
      }
      
      const pretData = {
        utilisateurId: userId,
        montant: parseFloat(formData.montant),
        duree: parseInt(formData.duree),
        motif: formData.motif,
        garantie: formData.garantie,
        tauxInteret: parseFloat(formData.tauxInteret),
        dateDebutSouhaitee: new Date().toISOString().split('T')[0]
      };
      
      const response = await fetch('http://localhost:3000/RequestCredit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(pretData)
      });
      
      if (response.ok) {
        alert('Votre demande de prêt a été soumise avec succès!');
        navigate('/farmer-dashboard');
      } else {
        const error = await response.json();
        alert('Erreur: ' + error.message);
      }
    } catch (err) {
      console.error('Erreur lors de la soumission:', err);
      alert('Erreur lors de la soumission de la demande');
    }
  };

  // Calculer le montant total à rembourser
  const calculerRemboursement = () => {
    const montant = parseFloat(formData.montant);
    const duree = parseInt(formData.duree);
    const tauxMensuel = parseFloat(formData.tauxInteret) / 100 / 12;
    
    if (!montant || !duree || isNaN(tauxMensuel)) return { mensualite: 0, total: 0, interets: 0 };
    
    const mensualite = (montant * tauxMensuel * Math.pow(1 + tauxMensuel, duree)) / (Math.pow(1 + tauxMensuel, duree) - 1);
    const total = mensualite * duree;
    const interets = total - montant;
    
    return { mensualite, total, interets };
  };

  const { mensualite, total, interets } = calculerRemboursement();

  return (
    <div className="min-h-screen bg-primary-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button 
            onClick={() => navigate('/farmer-dashboard')}
            className="mr-4 p-2 text-primary-600 hover:bg-primary-100 rounded-lg"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl md:text-3xl font-bold text-primary-800">
            Demander un prêt
          </h1>
        </div>

        {/* Formulaire de prêt */}
        <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-primary-800 mb-2">
              Détails du prêt
            </h2>
            <p className="text-gray-600">
              Remplissez les informations ci-dessous pour demander un prêt à un agriculteur.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Informations de l'emprunteur */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <User className="inline mr-2" size={20} />
                Informations de l'emprunteur
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom du client
                  </label>
                  <input
                    type="text"
                    name="emprunteur"
                    value={formData.emprunteur}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Nom complet de l'agriculteur"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Motif du prêt
                  </label>
                  <input
                    type="text"
                    name="motif"
                    value={formData.motif}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Ex: Achat de semences, équipement agricole, etc."
                    required
                  />
                </div>
              </div>
            </div>

            {/* Détails du prêt */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <DollarSign className="inline mr-2" size={20} />
                Conditions du prêt
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Montant du prêt ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">$</span>
                    <input
                      type="number"
                      name="montant"
                      value={formData.montant}
                      onChange={handleChange}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="1000"
                      min="100"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Durée (mois)
                  </label>
                  <select
                    name="duree"
                    value={formData.duree}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    required
                  >
                    <option value="3">3 mois</option>
                    <option value="6">6 mois</option>
                    <option value="12">12 mois</option>
                    <option value="18">18 mois</option>
                    <option value="24">24 mois</option>
                    <option value="36">36 mois</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Taux d'intérêt annuel (%)
                    <span className="ml-2 text-xs text-gray-500">(calculé automatiquement)</span>
                  </label>
                  <input
                    type="number"
                    name="tauxInteret"
                    value={formData.tauxInteret}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-700"
                    placeholder="10"
                    min="1"
                    max="20"
                    step="0.5"
                    required
                    readOnly
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Garantie
                  </label>
                  <input
                    type="text"
                    name="garantie"
                    value={formData.garantie}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Ex: Terrain, équipement, etc."
                  />
                </div>
              </div>
            </div>

            {/* Résumé du prêt */}
            {formData.montant && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-3">
                  <Calendar className="inline mr-1" size={16} />
                  Résumé du prêt
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Montant du prêt:</p>
                    <p className="font-bold text-green-700">${parseFloat(formData.montant).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Taux d'intérêt:</p>
                    <p className="font-bold text-green-700">{formData.tauxInteret}% / an</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Durée:</p>
                    <p className="font-bold text-green-700">{formData.duree} mois</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Mensualité:</p>
                    <p className="font-bold text-green-700">${mensualite.toFixed(2)}</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-green-200">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Intérêts totaux:</span>
                    <span className="font-bold text-green-700">${interets.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-gray-600">Montant total à rembourser:</span>
                    <span className="font-bold text-green-800">${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Conditions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 mb-2">Informations importantes</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• L'agriculteur recevra une notification de votre offre de prêt</li>
                <li>• Les remboursements seront effectués mensuellement</li>
                <li>• Vous recevrez des notifications pour chaque remboursement</li>
                <li>• Le prêt est sécurisé par la blockchain</li>
              </ul>
            </div>

            {/* Boutons */}
            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={() => navigate('/farmer-dashboard')}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700"
              >
                Demander le prêt
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NouveauPret;
