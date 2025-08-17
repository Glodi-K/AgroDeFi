import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import { Navigate, Link, useNavigate } from 'react-router-dom';
import type { FarmerData } from '../context/UserContext';

const FarmerProfile: React.FC = () => {
  const { userData, isAuthenticated, setUserData, userType, logout } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<FarmerData | null>(null);
  const navigate = useNavigate();
  


  const farmerData = userData as FarmerData;
  
  // Initialiser les données du formulaire lors du passage en mode édition
  const handleEditClick = () => {
    setFormData(farmerData);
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
      setUserData(formData);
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

  if (!farmerData) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-green-700 mb-4">Aucune donnée de profil disponible</p>
          <Link to="/" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-green-800">Profil Client</h1>
          <Link 
            to="/farmer-dashboard" 
            className="px-6 py-3 bg-green-700 text-white font-semibold rounded-lg shadow-md hover:bg-green-800 transition"
          >
            Accéder au tableau de bord
          </Link>
        </div>
        
        <div className="bg-white shadow-lg rounded-lg p-8">
          {isEditing ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-semibold text-green-900 mb-2">Nom complet:</label>
                  <input 
                    type="text" 
                    name="fullName" 
                    value={formData?.fullName || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-green-900 mb-2">Email:</label>
                  <input 
                    type="email" 
                    name="email" 
                    value={formData?.email || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-green-900 mb-2">Téléphone:</label>
                  <input 
                    type="tel" 
                    name="phoneNumber" 
                    value={formData?.phoneNumber || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-green-900 mb-2">Localisation:</label>
                  <input 
                    type="text" 
                    name="farmLocation" 
                    value={formData?.farmLocation || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-green-900 mb-2">Activité:</label>
                  <input 
                    type="text" 
                    name="farmingActivity" 
                    value={formData?.farmingActivity || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-green-900 mb-2">Superficie (hectares):</label>
                  <input 
                    type="text" 
                    name="farmSize" 
                    value={formData?.farmSize || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-green-900 mb-2">Expérience (années):</label>
                  <input 
                    type="text" 
                    name="yearsOfExperience" 
                    value={formData?.yearsOfExperience || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-green-900 mb-2">Numéro d'identité:</label>
                  <input 
                    type="text" 
                    name="nationalID" 
                    value={formData?.nationalID || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>
              
              <div className="flex space-x-4 pt-6">
                <button 
                  onClick={handleSave}
                  className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                >
                  Enregistrer
                </button>
                <button 
                  onClick={handleCancel}
                  className="px-6 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition"
                >
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center mb-8">
                <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-3xl font-bold">
                  {farmerData.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="ml-6">
                  <h2 className="text-2xl font-bold text-gray-900">{farmerData.fullName}</h2>
                  <p className="text-sm text-gray-500">Client</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                <div>
                  <p className="font-semibold text-green-900 mb-1">Email:</p>
                  <p className="text-gray-700">{farmerData.email}</p>
                </div>
                <div>
                  <p className="font-semibold text-green-900 mb-1">Téléphone:</p>
                  <p className="text-gray-700">{farmerData.phoneNumber}</p>
                </div>
                <div>
                  <p className="font-semibold text-green-900 mb-1">Localisation:</p>
                  <p className="text-gray-700">{farmerData.farmLocation}</p>
                </div>
                <div>
                  <p className="font-semibold text-green-900 mb-1">Activité:</p>
                  <p className="text-gray-700">{farmerData.farmingActivity}</p>
                </div>
                <div>
                  <p className="font-semibold text-green-900 mb-1">Superficie:</p>
                  <p className="text-gray-700">{farmerData.farmSize} hectares</p>
                </div>
                <div>
                  <p className="font-semibold text-green-900 mb-1">Expérience:</p>
                  <p className="text-gray-700">{farmerData.yearsOfExperience} ans</p>
                </div>
                <div>
                  <p className="font-semibold text-green-900 mb-1">Numéro d'identité:</p>
                  <p className="text-gray-700">{farmerData.nationalID}</p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <button 
                  onClick={handleEditClick}
                  className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                >
                  Modifier le profil
                </button>
                <button
                  onClick={handleLogout}
                  className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition"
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

export default FarmerProfile;