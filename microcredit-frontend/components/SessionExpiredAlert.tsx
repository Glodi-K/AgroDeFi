import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { AlertTriangle } from 'lucide-react';

const SessionExpiredAlert: React.FC = () => {
  const { isAuthenticated } = useUser();
  const [showAlert, setShowAlert] = useState(false);
  const [wasAuthenticated, setWasAuthenticated] = useState(isAuthenticated);

  useEffect(() => {
    // Si l'utilisateur était connecté et ne l'est plus, afficher l'alerte
    if (wasAuthenticated && !isAuthenticated) {
      setShowAlert(true);
      // Masquer l'alerte après 5 secondes
      const timer = setTimeout(() => {
        setShowAlert(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
    setWasAuthenticated(isAuthenticated);
  }, [isAuthenticated, wasAuthenticated]);

  if (!showAlert) return null;

  return (
    <div className="fixed top-4 right-4 z-50 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded shadow-lg max-w-sm">
      <div className="flex items-center">
        <AlertTriangle className="mr-2" size={20} />
        <div>
          <strong className="font-bold">Session expirée</strong>
          <p className="text-sm">Votre session a expiré. Veuillez vous reconnecter.</p>
        </div>
        <button
          onClick={() => setShowAlert(false)}
          className="ml-4 text-red-700 hover:text-red-900"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default SessionExpiredAlert;