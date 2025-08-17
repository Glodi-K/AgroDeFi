import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import type { UserType } from '../context/UserContext';
import { authService } from '../services/api';
import { LogIn, Mail, Lock } from 'lucide-react';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { isAuthenticated, userType, setIsAuthenticated, setUserData, setUserType } = useUser();

  // Rediriger si déjà connecté
  useEffect(() => {
    if (isAuthenticated) {
      switch (userType) {
        case 'agriculteur':
          navigate('/farmer-dashboard', { replace: true });
          break;
        case 'financeur':
          navigate('/financeur-dashboard', { replace: true });
          break;
        case 'admin':
          navigate('/admin-dashboard', { replace: true });
          break;
        case 'preteur':
          navigate('/preteur-dashboard', { replace: true });
          break;
        default:
          navigate('/', { replace: true });
      }
    }
  }, [isAuthenticated, userType, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const connexionData = {
        email,
        motDePasse: password
      };

      const response = await authService.connexion(connexionData);
      
      localStorage.setItem('token', response.token);
      localStorage.setItem('userType', response.utilisateur.typeUtilisateur);
      localStorage.setItem('userId', response.utilisateur.id);
      
      setUserType(response.utilisateur.typeUtilisateur);
      setIsAuthenticated(true);
      
      // Utiliser les vraies données de l'utilisateur
      const user = response.utilisateur;
      
      switch (user.typeUtilisateur) {
        case 'agriculteur':
          setUserData({
            id: user.id,
            fullName: user.nom,
            email: user.email,
            phoneNumber: user.telephone || '',
            farmLocation: user.farmLocation || '',
            farmingActivity: user.farmingActivity || '',
            farmSize: user.farmSize || '',
            yearsOfExperience: user.yearsOfExperience || '',
            nationalID: user.nationalID || ''
          });
          navigate('/farmer-dashboard');
          break;
        case 'financeur':
          setUserData({
            id: user.id,
            fullName: user.nom,
            email: user.email,
            phoneNumber: user.telephone || '',
            company: user.company || '',
            position: user.position || ''
          });
          navigate('/financeur-dashboard');
          break;
        default:
          navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-100 p-4">
      <div className="bg-white rounded-3xl shadow-lg w-full max-w-md overflow-hidden">
        <div className="bg-green-800 p-6 rounded-t-3xl relative">
          <div className="absolute top-4 left-4 w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
            <div className="w-6 h-6 bg-green-400 rounded-full"></div>
          </div>
          <div className="flex items-center justify-center">
            <LogIn className="text-white mr-3" size={32} />
            <h2 className="text-white text-3xl font-bold text-center">Connexion</h2>
          </div>
        </div>
        <form className="p-6 space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="flex items-center text-gray-700 font-semibold mb-1">
              <Mail className="mr-2" size={16} />
              Email
            </label>
            <input
              type="email"
              id="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-600"
              placeholder="agrodefi@gmail.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="flex items-center text-gray-700 font-semibold mb-1">
              <Lock className="mr-2" size={16} />
              Mot de passe
            </label>
            <input
              type="password"
              id="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-600"
              placeholder="***************"
            />
          </div>
          

          
          <div className="flex items-center justify-between text-sm text-gray-600">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={() => setRememberMe(!rememberMe)}
                className="form-checkbox h-4 w-4 text-green-600"
              />
              <span>Se souvenir de moi</span>
            </label>
            <a href="#" className="text-green-700 hover:underline">
              Mot de passe oublié ?
            </a>
          </div>
          {error && (
            <div className="text-red-600 text-sm text-center mb-4">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-gray-900 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
          <div className="text-center text-gray-500 text-sm mt-4">
            Or Sign In with
          </div>
          <div className="flex justify-center space-x-6 mt-3">
            <button className="text-blue-600 hover:text-blue-800 text-2xl">
              <i className="fi fi-brands-facebook"></i>
            </button>
            <button aria-label="Sign in with Google" className="text-red-600 hover:text-red-800 text-2xl">
              <i className="fi fi-brands-google"></i>
            </button>
            <button aria-label="Sign in with Apple" className="text-gray-800 hover:text-black text-2xl">
              <i className="fi fi-brands-apple"></i>
            </button>
          </div>
          <div className="text-center text-gray-600 text-sm mt-6">
            Vous n'avez pas de compte ?{' '}
            <Link to="/signup" className="text-green-700 font-semibold hover:underline">
              S'inscrire ici !
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;