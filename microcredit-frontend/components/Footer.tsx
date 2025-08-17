import React from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';

const Footer: React.FC = () => {
  const { isAuthenticated, userType, logout } = useUser();
  return (
    <footer className="bg-primary-800 text-white mt-10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-lg font-bold mb-4">À propos</h3>
          <p className="text-sm">
            AgroDeFi est une plateforme dédiée à la gestion des prêts agricoles, facilitant la connexion entre agriculteurs et financeurs.
          </p>
        </div>
        <div>
          <h3 className="text-lg font-bold mb-4">Contact</h3>
          <ul className="text-sm space-y-2">
            <li>Téléphone : +243 979 226 624</li>
            <li>Email : contact@agrodefi.com</li>
            <li>Adresse : Lubumbashi, République Démocratique du Congo</li>
          </ul>
        </div>
        <div>
          <h3 className="text-lg font-bold mb-4">Suivez-nous</h3>
          <div className="flex space-x-4">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary-300">Facebook</a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary-300">Twitter</a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary-300">LinkedIn</a>
          </div>
        </div>
        <div>
          <h3 className="text-lg font-bold mb-4">Mon compte</h3>
          <ul className="text-sm space-y-2">
            {isAuthenticated ? (
              <>
                <li><Link to="/profile" className="hover:text-primary-300">Mon profil</Link></li>
                <li><Link to="/dashboard" className="hover:text-primary-300">Tableau de bord</Link></li>
                <li><Link to="/settings" className="hover:text-primary-300">Paramètres</Link></li>
                <li>
                  <button 
                    onClick={logout} 
                    className="hover:text-primary-300 cursor-pointer bg-transparent border-none p-0 text-white text-sm"
                  >
                    Se déconnecter
                  </button>
                </li>
              </>
            ) : (
              <>
                <li><Link to="/login" className="hover:text-primary-300">Connexion</Link></li>
                <li><Link to="/signup" className="hover:text-primary-300">Inscription</Link></li>
              </>
            )}
          </ul>
        </div>
      </div>
      <div className="bg-primary-900 text-center py-4 text-sm transition-colors duration-300">
        © {new Date().getFullYear()} AgroDeFi. Tous droits réservés.
      </div>
    </footer>
  );
};

export default Footer;