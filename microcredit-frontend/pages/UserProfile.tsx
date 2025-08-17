import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { Navigate } from 'react-router-dom';
import type { FarmerData, FinanceurData } from '../context/UserContext';
import { userService } from '../services/api';

const UserProfile: React.FC = () => {
  const { userData, isAuthenticated, setUserData, userType, userId, logout } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<FarmerData | FinanceurData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Charger les données utilisateur si elles ne sont pas disponibles
  useEffect(() => {
    const loadUserData = async () => {
      if (isAuthenticated && userId && !userData) {
        setLoading(true);
        try {
          const user = await userService.obtenirUtilisateur(userId);
          
          // Convertir les données de l'API vers le format du contexte
          switch (user.typeUtilisateur) {
            case 'agriculteur':
              setUserData({
                id: user._id,
                fullName: user.nom,
                email: user.email,
                phoneNumber: user.telephone || '',
                farmLocation: user.farmLocation || '',
                farmingActivity: user.farmingActivity || '',
                farmSize: user.farmSize || '',
                yearsOfExperience: user.yearsOfExperience || '',
                nationalID: user.nationalID || ''
              });
              break;
            case 'financeur':
              setUserData({
                fullName: user.nom,
                email: user.email,
                phoneNumber: user.telephone || '',
                company: user.company || '',
                position: user.position || ''
              });
              break;
          }
        } catch (err: any) {
          // Si erreur 401 ou 403, déconnecter l'utilisateur
          if (err.response?.status === 401 || err.response?.status === 403) {
            logout();
            return;
          }
          setError('Erreur lors du chargement du profil');
        } finally {
          setLoading(false);
        }
      }
    };
    
    loadUserData();
  }, [isAuthenticated, userId, userData, setUserData]);
  
  // Rediriger vers la page de connexion si l'utilisateur n'est pas authentifié
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  // Afficher un indicateur de chargement
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du profil...</p>
        </div>
      </div>
    );
  }
  
  // Afficher une erreur si les données ne peuvent pas être chargées
  if (error || !userData) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Aucune donnée de profil disponible'}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Recharger
          </button>
        </div>
      </div>
    );
  }

  // Initialiser les données du formulaire lors du passage en mode édition
  const handleEditClick = () => {
    setFormData(userData);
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

  // Déterminer les champs à afficher en fonction du type d'utilisateur
  const renderFields = () => {
    if (isEditing && formData) {
      return (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nom complet</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName || ''}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email || ''}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700">Téléphone</label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber || ''}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          
          {userType === 'agriculteur' && 'farmLocation' in formData && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Localisation</label>
                <input
                  type="text"
                  name="farmLocation"
                  value={formData.farmLocation || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Activité agricole</label>
                <input
                  type="text"
                  name="farmingActivity"
                  value={formData.farmingActivity || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </>
          )}
          
          {userType === 'financeur' && 'company' in formData && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Entreprise</label>
                <input
                  type="text"
                  name="company"
                  value={formData.company || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Poste</label>
                <input
                  type="text"
                  name="position"
                  value={formData.position || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </>
          )}
          
          <div className="flex space-x-4 pt-4">
            <button
              onClick={handleSave}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Enregistrer
            </button>
            <button
              onClick={handleCancel}
              className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Annuler
            </button>
          </div>
        </div>
      );
    } else {
      return (
        <div className="space-y-6">
          <div className="flex items-center">
            <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-500 text-2xl font-bold">
              {userData.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="ml-6">
              <h2 className="text-2xl font-bold text-gray-900">{userData.fullName}</h2>
              <p className="text-sm text-gray-500">{userType === 'agriculteur' ? 'Agriculteur' : 'Financeur'}</p>
            </div>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Informations personnelles</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">Détails du profil</p>
            </div>
            <div className="border-t border-gray-200">
              <dl>
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Nom complet</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{userData.fullName}</dd>
                </div>
                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Email</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{userData.email}</dd>
                </div>
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Téléphone</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{userData.phoneNumber}</dd>
                </div>
                
                {userType === 'agriculteur' && 'farmLocation' in userData && (
                  <>
                    <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Localisation</dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{userData.farmLocation}</dd>
                    </div>
                    <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Activité agricole</dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{userData.farmingActivity}</dd>
                    </div>
                  </>
                )}
                
                {userType === 'financeur' && 'company' in userData && (
                  <>
                    <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Entreprise</dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{userData.company}</dd>
                    </div>
                    <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Poste</dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{userData.position}</dd>
                    </div>
                  </>
                )}
              </dl>
            </div>
          </div>
          
          <button
            onClick={handleEditClick}
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Modifier le profil
          </button>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
          {renderFields()}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;