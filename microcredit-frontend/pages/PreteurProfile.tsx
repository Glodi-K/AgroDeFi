import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';

interface PreteurData {
  fullName: string;
  email: string;
  phoneNumber: string;
  address: string;
  bankAccount: string;
  preferredSectors: string[];
}

const PreteurProfile: React.FC = () => {
  const navigate = useNavigate();
  const { userData, setUserData, logout } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<PreteurData | null>(null);

  // Utiliser les données utilisateur réelles ou des données par défaut
  const preteurData: PreteurData = {
    fullName: userData?.nom || "Nom non défini",
    email: userData?.email || "Email non défini",
    phoneNumber: userData?.telephone || "Téléphone non défini",
    address: userData?.adresse || "Adresse non définie",
    bankAccount: "Compte bancaire non défini",
    preferredSectors: ["Secteurs non définis"]
  };
  
  // Initialiser les données du formulaire lors du passage en mode édition
  const handleEditClick = () => {
    setFormData(preteurData);
    setIsEditing(true);
  };

  // Gérer les changements dans le formulaire
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (formData) {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value
      });
    }
  };

  // Sauvegarder les modifications
  const handleSave = () => {
    if (formData) {
      // Dans une vraie application, vous enverriez ces données à votre API
      console.log("Données mises à jour:", formData);
      setIsEditing(false);
    }
  };

  // Annuler les modifications
  const handleCancel = () => {
    setIsEditing(false);
  };

  // Déconnexion
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-primary-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-primary-800 mb-4 md:mb-0">Profil Prêteur</h1>
          <Link 
            to="/preteur-dashboard" 
            className="px-4 py-2 md:px-6 md:py-3 bg-primary-600 text-white font-semibold rounded-lg shadow-md hover:bg-primary-700 transition text-center"
          >
            Accéder au tableau de bord
          </Link>
        </div>
        
        <div className="bg-white shadow-lg rounded-lg p-4 md:p-8 border border-primary-200">
          {isEditing ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div>
                  <label className="block font-semibold text-primary-900 mb-2">Nom complet:</label>
                  <input 
                    type="text" 
                    name="fullName" 
                    value={formData?.fullName || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 md:py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-primary-900 mb-2">Email:</label>
                  <input 
                    type="email" 
                    name="email" 
                    value={formData?.email || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 md:py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-primary-900 mb-2">Téléphone:</label>
                  <input 
                    type="tel" 
                    name="phoneNumber" 
                    value={formData?.phoneNumber || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 md:py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-primary-900 mb-2">Adresse:</label>
                  <input 
                    type="text" 
                    name="address" 
                    value={formData?.address || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 md:py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block font-semibold text-primary-900 mb-2">Compte bancaire:</label>
                  <input 
                    type="text" 
                    name="bankAccount" 
                    value={formData?.bankAccount || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 md:py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <button 
                  onClick={handleSave}
                  className="px-6 py-2 md:py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition font-semibold"
                >
                  Enregistrer
                </button>
                <button 
                  onClick={handleCancel}
                  className="px-6 py-2 md:py-3 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition font-semibold"
                >
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-col md:flex-row items-start md:items-center mb-8">
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-2xl md:text-3xl font-bold mb-4 md:mb-0 md:mr-6">
                  {preteurData.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="text-center md:text-left">
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900">{preteurData.fullName}</h2>
                  <p className="text-sm md:text-base text-gray-500">Prêteur</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 md:gap-y-6 gap-x-4 md:gap-x-12">
                <div>
                  <p className="font-semibold text-primary-900 mb-1">Email:</p>
                  <p className="text-gray-700 break-words">{preteurData.email}</p>
                </div>
                <div>
                  <p className="font-semibold text-primary-900 mb-1">Téléphone:</p>
                  <p className="text-gray-700">{preteurData.phoneNumber}</p>
                </div>
                <div>
                  <p className="font-semibold text-primary-900 mb-1">Adresse:</p>
                  <p className="text-gray-700">{preteurData.address}</p>
                </div>
                <div>
                  <p className="font-semibold text-primary-900 mb-1">Compte bancaire:</p>
                  <p className="text-gray-700">{preteurData.bankAccount}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="font-semibold text-primary-900 mb-1">Secteurs préférés:</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {preteurData.preferredSectors.map((sector, index) => (
                      <span 
                        key={index}
                        className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm"
                      >
                        {sector}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Statistiques du prêteur */}
              <div className="mt-8 pt-6 border-t border-primary-200">
                <h3 className="text-lg md:text-xl font-semibold text-primary-800 mb-4">Statistiques de prêt</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-primary-50 p-4 rounded-lg text-center border border-primary-200">
                    <p className="text-2xl md:text-3xl font-bold text-primary-700">15K</p>
                    <p className="text-sm text-gray-600">Montant total prêté ($)</p>
                  </div>
                  <div className="bg-primary-50 p-4 rounded-lg text-center border border-primary-200">
                    <p className="text-2xl md:text-3xl font-bold text-green-700">12.5%</p>
                    <p className="text-sm text-gray-600">Rendement moyen</p>
                  </div>
                  <div className="bg-primary-50 p-4 rounded-lg text-center border border-primary-200">
                    <p className="text-2xl md:text-3xl font-bold text-blue-700">8</p>
                    <p className="text-sm text-gray-600">Prêts actifs</p>
                  </div>
                  <div className="bg-primary-50 p-4 rounded-lg text-center border border-primary-200">
                    <p className="text-2xl md:text-3xl font-bold text-primary-700">5</p>
                    <p className="text-sm text-gray-600">Prêts remboursés</p>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <button 
                  onClick={handleEditClick}
                  className="px-6 py-2 md:py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition font-semibold"
                >
                  Modifier le profil
                </button>
                <button
                  onClick={handleLogout}
                  className="px-6 py-2 md:py-3 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition"
                >
                  Déconnexion
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PreteurProfile;