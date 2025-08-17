import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';
import { Moon, Sun, Home, FileText, User, BarChart3, LogOut } from 'lucide-react';

const Navbar: React.FC = () => {
  const { isAuthenticated, userType, logout } = useUser();
  const { isDark, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Couleurs harmonisées en vert pour tous les types d'utilisateurs
  const bgColor = 'bg-primary-600';
  const hoverColor = 'hover:bg-primary-700';
  const textHoverColor = 'hover:text-primary-200';
  const borderColor = 'border-primary-700';

  // Déterminer le lien du profil et du dashboard en fonction du type d'utilisateur
  const dashboardLink = 
    userType === 'financeur' ? '/financeur-dashboard' : 
    userType === 'admin' ? '/admin-dashboard' :
    userType === 'preteur' ? '/preteur-dashboard' :
    '/farmer-dashboard';
    
  const profileLink = 
    userType === 'financeur' ? '/financeur-profile' : 
    userType === 'admin' ? '/admin-profile' :
    userType === 'preteur' ? '/preteur-profile' :
    '/farmer-profile';

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className={`${bgColor} text-white shadow-md transition-colors duration-300`}>
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <div className="text-xl font-bold">
            <Link to="/">AgroDeFi</Link>
          </div>
          
          {/* Menu pour desktop */}
          <div className="hidden md:flex items-center space-x-6">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-primary-700 dark:hover:bg-gray-700 transition-colors"
              aria-label="Changer de thème"
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <Link to="/" className={`flex items-center space-x-1 ${textHoverColor}`}>
              <Home size={16} />
              <span>Accueil</span>
            </Link>
            
            {isAuthenticated && userType === 'agriculteur' && (
              <Link to="/formulaire-pret" className={`flex items-center space-x-1 ${textHoverColor}`}>
                <FileText size={16} />
                <span>Demande de prêt</span>
              </Link>
            )}
            
            {isAuthenticated && userType === 'financeur' && (
              <Link to="/financeur-form" className={textHoverColor}>Proposer un financement</Link>
            )}
            
            {isAuthenticated && userType === 'admin' && (
              <Link to="/admin-dashboard" className={textHoverColor}>Gestion utilisateurs</Link>
            )}
            
            {isAuthenticated && userType === 'preteur' && (
              <Link to="/preteur-dashboard" className={textHoverColor}>Examiner demandes</Link>
            )}
            
            {isAuthenticated && (
              <>
                <Link to={dashboardLink} className={textHoverColor}>Dashboard</Link>
                <Link to={profileLink} className={textHoverColor}>Mon Profil</Link>
                <button 
                  onClick={handleLogout}
                  className={`flex items-center space-x-1 ${textHoverColor} transition-colors`}
                >
                  <LogOut size={16} />
                  <span>Déconnexion</span>
                </button>
              </>
            )}
            
            {!isAuthenticated && (
              <>
                <Link to="/login" className={textHoverColor}>Connexion</Link>
                <Link to="/signup" className={textHoverColor}>Inscription</Link>
              </>
            )}
          </div>
          
          {/* Bouton hamburger pour mobile */}
          <div className="md:hidden">
            <button 
              onClick={toggleMenu}
              className={`flex items-center p-2 rounded ${hoverColor} focus:outline-none`}
            >
              <svg 
                className="w-6 h-6" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24" 
                xmlns="http://www.w3.org/2000/svg"
              >
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
        
        {/* Menu mobile */}
        {isMenuOpen && (
          <div className={`md:hidden mt-3 pt-3 border-t ${borderColor}`}>
            <div className="flex flex-col space-y-3 pb-3">
              <button
                onClick={toggleTheme}
                className="flex items-center space-x-2 text-left hover:text-primary-200"
              >
                {isDark ? <Sun size={20} /> : <Moon size={20} />}
                <span>{isDark ? 'Mode clair' : 'Mode sombre'}</span>
              </button>
              <Link to="/" className={textHoverColor}>Accueil</Link>
              
              {isAuthenticated && userType === 'agriculteur' && (
                <Link to="/formulaire-pret" className={textHoverColor}>Demande de prêt</Link>
              )}
              
              {isAuthenticated && userType === 'financeur' && (
                <Link to="/financeur-form" className={textHoverColor}>Proposer un financement</Link>
              )}
              
              {isAuthenticated && userType === 'admin' && (
                <Link to="/admin-dashboard" className={textHoverColor}>Gestion utilisateurs</Link>
              )}
              
              {isAuthenticated && userType === 'preteur' && (
                <Link to="/preteur-dashboard" className={textHoverColor}>Examiner demandes</Link>
              )}
              
              {isAuthenticated && (
                <>
                  <Link to={dashboardLink} className={`flex items-center space-x-1 ${textHoverColor}`}>
                    <BarChart3 size={16} />
                    <span>Dashboard</span>
                  </Link>
                  <Link to={profileLink} className={`flex items-center space-x-1 ${textHoverColor}`}>
                    <User size={16} />
                    <span>Mon Profil</span>
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className={`flex items-center space-x-1 ${textHoverColor} text-left transition-colors`}
                  >
                    <LogOut size={16} />
                    <span>Déconnexion</span>
                  </button>
                </>
              )}
              
              {!isAuthenticated && (
                <>
                  <Link to="/login" className={textHoverColor}>Connexion</Link>
                  <Link to="/signup" className={textHoverColor}>Inscription</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;