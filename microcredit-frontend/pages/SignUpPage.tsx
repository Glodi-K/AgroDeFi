import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import type { UserType } from '../context/UserContext';
import { authService } from '../services/api';
import { UserPlus, User, Mail, Phone, MapPin, Leaf, Ruler, Clock, CreditCard, Building, Briefcase, Lock } from 'lucide-react';


const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const { setUserData, setIsAuthenticated, setUserType } = useUser();
  const [userTypeSelection, setUserTypeSelection] = useState<UserType>('agriculteur');

  // Champs communs
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Champs spécifiques aux agriculteurs
  const [farmLocation, setFarmLocation] = useState('');
  const [farmingActivity, setFarmingActivity] = useState('');
  const [farmSize, setFarmSize] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState('');
  const [nationalID, setNationalID] = useState('');

  // Champs spécifiques aux financeurs
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');

  // Champs spécifiques aux prêteurs
  const [institution, setInstitution] = useState('');
  const [loanCapacity, setLoanCapacity] = useState('');

  // Champs spécifiques aux admins
  const [role, setRole] = useState('');
  const [accessLevel, setAccessLevel] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    if (!agreedToTerms) {
      setError("Vous devez accepter les conditions d'utilisation.");
      return;
    }

    setLoading(true);
    setError('');

    try {
      const inscriptionData: any = {
        nom: fullName,
        email,
        motDePasse: password,
        telephone: phoneNumber,
        typeUtilisateur: userTypeSelection
      };

      // Ajouter les champs spécifiques selon le type d'utilisateur
      if (userTypeSelection === 'agriculteur') {
        inscriptionData.farmLocation = farmLocation;
        inscriptionData.farmingActivity = farmingActivity;
        inscriptionData.farmSize = farmSize;
        inscriptionData.yearsOfExperience = yearsOfExperience;
        inscriptionData.nationalID = nationalID;
      } else if (userTypeSelection === 'financeur') {
        inscriptionData.company = company;
        inscriptionData.position = position;
      }

      const response = await authService.inscription(inscriptionData);
      
      localStorage.setItem('token', response.token);
      localStorage.setItem('userType', userTypeSelection);
      localStorage.setItem('userId', response.utilisateur.id);
      
      setUserType(userTypeSelection);
      setIsAuthenticated(true);
      
      if (userTypeSelection === 'agriculteur') {
        setUserData({
          id: response.utilisateur.id,
          fullName,
          email,
          phoneNumber,
          farmLocation,
          farmingActivity,
          farmSize,
          yearsOfExperience,
          nationalID
        });
        navigate('/farmer-dashboard');
      } else {
        setUserData({
          fullName,
          email,
          phoneNumber,
          company,
          position
        });
        navigate('/financeur-dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4">
      <div className="bg-white rounded-3xl shadow-lg w-full max-w-2xl overflow-hidden text-gray-800">
        <div className="p-6 rounded-t-3xl relative bg-emerald-100">
          <div className="flex items-center justify-center">
            <UserPlus className="text-emerald-900 mr-3" size={32} />
            <h2 className="text-3xl font-bold text-center text-emerald-900">Inscription</h2>
          </div>
          
          {/* Sélecteur de type d'utilisateur */}
          <div className="flex justify-center space-x-4 mt-4">
            <button
              onClick={() => setUserTypeSelection('agriculteur')}
              className={`px-6 py-2 rounded-full font-semibold transition ${
                userTypeSelection === 'agriculteur'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-emerald-600'
              }`}
            >
              Client
            </button>
            <button
              onClick={() => setUserTypeSelection('financeur')}
              className={`px-6 py-2 rounded-full font-semibold transition ${
                userTypeSelection === 'financeur'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-emerald-600'
              }`}
            >
              Financeur
            </button>
          </div>
        </div>

        <form className="p-6 space-y-6" onSubmit={handleSubmit}>
          {/* Champs communs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="flex items-center font-semibold mb-1">
                <User className="mr-2" size={16} />
                Nom complet
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-emerald-300 focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="flex items-center font-semibold mb-1">
                <Mail className="mr-2" size={16} />
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-emerald-300 focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="flex items-center font-semibold mb-1">
                <Phone className="mr-2" size={16} />
                Téléphone
              </label>
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-emerald-300 focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            {/* Champs spécifiques aux agriculteurs */}
            {userTypeSelection === 'agriculteur' && (
              <>
                <div>
                  <label className="flex items-center font-semibold mb-1">
                    <MapPin className="mr-2" size={16} />
                    Localisation
                  </label>
                  <input
                    type="text"
                    required
                    value={farmLocation}
                    onChange={(e) => setFarmLocation(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-emerald-300 focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="flex items-center font-semibold mb-1">
                    <Leaf className="mr-2" size={16} />
                    Type d'activité
                  </label>
                  <input
                    type="text"
                    required
                    value={farmingActivity}
                    onChange={(e) => setFarmingActivity(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-emerald-300 focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="flex items-center font-semibold mb-1">
                    <Ruler className="mr-2" size={16} />
                    Superficie (hectares)
                  </label>
                  <input
                    type="text"
                    required
                    value={farmSize}
                    onChange={(e) => setFarmSize(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-emerald-300 focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="flex items-center font-semibold mb-1">
                    <Clock className="mr-2" size={16} />
                    Années d'expérience
                  </label>
                  <input
                    type="number"
                    required
                    value={yearsOfExperience}
                    onChange={(e) => setYearsOfExperience(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-emerald-300 focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="flex items-center font-semibold mb-1">
                    <CreditCard className="mr-2" size={16} />
                    Numéro de pièce d'identité
                  </label>
                  <input
                    type="text"
                    required
                    value={nationalID}
                    onChange={(e) => setNationalID(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-emerald-300 focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              </>
            )}

            {/* Champs spécifiques aux financeurs */}
            {userTypeSelection === 'financeur' && (
              <>
                <div>
                  <label className="flex items-center font-semibold mb-1">
                    <Building className="mr-2" size={16} />
                    Entreprise
                  </label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-emerald-300 focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="flex items-center font-semibold mb-1">
                    <Briefcase className="mr-2" size={16} />
                    Poste
                  </label>
                  <input
                    type="text"
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-emerald-300 focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              </>
            )}



            <div>
              <label className="flex items-center font-semibold mb-1">
                <Lock className="mr-2" size={16} />
                Mot de passe
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-emerald-300 focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="flex items-center font-semibold mb-1">
                <Lock className="mr-2" size={16} />
                Confirmer le mot de passe
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-emerald-300 focus:ring-2 focus:ring-emerald-400"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={() => setAgreedToTerms(!agreedToTerms)}
              className="h-5 w-5 text-emerald-500 focus:ring-emerald-400 border-emerald-400 rounded"
            />
            <label className="text-sm">
              J'accepte les <a href="#" className="underline text-emerald-600">conditions d'utilisation</a>
            </label>
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center mb-4">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 text-white font-bold py-3 rounded-lg hover:bg-emerald-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Inscription...' : 'S\'inscrire'}
          </button>

          <div className="text-center text-sm text-gray-700">
            Déjà un compte ?{' '}
            <Link to="/login" className="underline font-semibold text-emerald-600">
              Connectez-vous
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignUpPage;