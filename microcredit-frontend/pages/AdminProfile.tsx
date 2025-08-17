import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import { Navigate, Link, useNavigate } from 'react-router-dom';
import type { AdminData } from '../context/UserContext';
import { Shield, Key, AlertTriangle } from 'lucide-react';

const AdminProfile: React.FC = () => {
  const { userData, isAuthenticated, setUserData, userType, logout } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<AdminData | null>(null);
  const navigate = useNavigate();
  
  // Rediriger vers la page de connexion si l'utilisateur n'est pas authentifié
  if (!isAuthenticated || !userData || userType !== 'admin') {
    return <Navigate to="/login" />;
  }

  const adminData = userData as AdminData;
  
  // Initialiser les données du formulaire lors du passage en mode édition
  const handleEditClick = () => {
    setFormData(adminData);
    setIsEditing(true);
  };

  // Gérer les changements dans le formulaire
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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

  return (
    <div className="min-h-screen bg-primary-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-primary-800 mb-4 md:mb-0">Profil Administrateur</h1>
          <Link 
            to="/admin-dashboard" 
            className="px-4 py-2 md:px-6 md:py-3 bg-primary-600 text-white font-semibold rounded-lg shadow-md hover:bg-primary-700 transition text-center w-full md:w-auto"
          >
            Accéder au tableau de bord
          </Link>
        </div>
        
        <div className="bg-white shadow-lg rounded-lg p-4 md:p-8 border border-primary-200">
          {isEditing ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div>
                  <label className="block font-semibold text-primary-700 mb-2">Nom complet:</label>
                  <input 
                    type="text" 
                    name="fullName" 
                    value={formData?.fullName || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 md:py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-primary-700 mb-2">Email:</label>
                  <input 
                    type="email" 
                    name="email" 
                    value={formData?.email || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 md:py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-primary-700 mb-2">Téléphone:</label>
                  <input 
                    type="tel" 
                    name="phoneNumber" 
                    value={formData?.phoneNumber || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 md:py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-primary-700 mb-2">Rôle:</label>
                  <input 
                    type="text" 
                    name="role" 
                    value={formData?.role || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 md:py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block font-semibold text-primary-700 mb-2">Niveau d'accès:</label>
                  <select 
                    name="accessLevel" 
                    value={formData?.accessLevel || ''} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 md:py-3 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="Limité">Limité</option>
                    <option value="Standard">Standard</option>
                    <option value="Étendu">Étendu</option>
                    <option value="Complet">Complet</option>
                  </select>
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
                  {adminData.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="text-center md:text-left">
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900">{adminData.fullName}</h2>
                  <p className="text-sm md:text-base text-gray-500">Administrateur</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 md:gap-y-6 gap-x-4 md:gap-x-12">
                <div>
                  <p className="font-semibold text-primary-700 mb-1">Email:</p>
                  <p className="text-gray-700 break-words">{adminData.email}</p>
                </div>
                <div>
                  <p className="font-semibold text-primary-700 mb-1">Téléphone:</p>
                  <p className="text-gray-700">{adminData.phoneNumber}</p>
                </div>
                <div>
                  <p className="font-semibold text-primary-700 mb-1">Rôle:</p>
                  <p className="text-gray-700">{adminData.role}</p>
                </div>
                <div>
                  <p className="font-semibold text-primary-700 mb-1">Niveau d'accès:</p>
                  <p className="text-gray-700">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      adminData.accessLevel === 'Complet' ? 'bg-primary-100 text-primary-800' : 
                      adminData.accessLevel === 'Étendu' ? 'bg-primary-100 text-primary-800' :
                      adminData.accessLevel === 'Standard' ? 'bg-primary-100 text-primary-800' :
                      'bg-primary-100 text-primary-800'
                    }`}>
                      {adminData.accessLevel}
                    </span>
                  </p>
                </div>
              </div>
              
              <div className="mt-8 border-t border-primary-200 pt-6">
                <h3 className="text-lg md:text-xl font-semibold text-primary-800 mb-4">Informations de sécurité</h3>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <Shield className="text-primary-600 mr-3 mt-1 flex-shrink-0" size={20} />
                    <div>
                      <p className="font-medium">Authentification à deux facteurs</p>
                      <p className="text-sm text-gray-500">Activée</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Key className="text-primary-600 mr-3 mt-1 flex-shrink-0" size={20} />
                    <div>
                      <p className="font-medium">Dernière modification du mot de passe</p>
                      <p className="text-sm text-gray-500">Il y a 30 jours</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <AlertTriangle className="text-primary-600 mr-3 mt-1 flex-shrink-0" size={20} />
                    <div>
                      <p className="font-medium">Adresse IP unique</p>
                      <p className="text-sm text-gray-500 break-all">192.168.1.1 (Fixe)</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <button 
                  onClick={handleEditClick}
                  className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition"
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

export default AdminProfile;