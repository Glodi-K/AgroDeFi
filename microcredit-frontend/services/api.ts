import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token d'authentification aux requêtes
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur pour gérer les erreurs d'authentification
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      // Rediriger vers la page de connexion en cas d'erreur d'authentification
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface PretData {
  montant: number;
  duree: number;
  motif: string;
  dateDebutSouhaitee: string;
  garantie?: string;
  rythmeRemboursement: string;
  email?: string;
  financeurId?: string;
  tauxInteret?: number;
  description?: string;
  statut?: string;
  motifRejet?: string;
}

export interface Utilisateur {
  _id: string;
  nom: string;
  email: string;
  telephone?: string;
  adresse?: string;
  typeUtilisateur: string;
  dateInscription: string;
  farmLocation?: string;
  farmingActivity?: string;
  farmSize?: string;
  yearsOfExperience?: string;
  nationalID?: string;
  company?: string;
  position?: string;
}

export interface Pret {
  _id: string;
  utilisateur?: string | Utilisateur;
  financeur?: string | Utilisateur;
  montant: number;
  duree: number;
  motif?: string;
  dateDebutSouhaitee?: string;
  garantie?: string;
  rythmeRemboursement?: string;
  dateDemande: string;
  statut: string;
  montantRembourse?: number;
  tauxInteret?: number;
  dateApprobation?: string;
  dateRejet?: string;
  // Anciens champs pour compatibilité
  nom?: string;
  responsable?: string;
  email?: string;
  telephone?: string;
  culture?: string;
  description?: string;
  emprunteur?: string;
}

export const pretService = {
  // Créer un nouveau prêt
  RequestCredit: async (data: PretData): Promise<{ message: string; pret: Pret }> => {
    const response = await api.post('/pret', data);
    return response.data;
  },

  // Récupérer tous les prêts
  obtenirPrets: async (financeurId?: string): Promise<Pret[]> => {
    const url = financeurId ? `/prets?financeurId=${financeurId}` : '/prets';
    const response = await api.get(url);
    return response.data;
  },

  // Récupérer les prêts d'un utilisateur spécifique
  obtenirPretsUtilisateur: async (utilisateurId: string): Promise<Pret[]> => {
    const response = await api.get(`/prets/utilisateur/${utilisateurId}`);
    return response.data;
  },

  // Mettre à jour un prêt
  mettreAJourPret: async (id: string, data: Partial<PretData>): Promise<{ message: string; pret: Pret }> => {
    const response = await api.put(`/pret/${id}`, data);
    return response.data;
  },

  // Supprimer un prêt
  supprimerPret: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/pret/${id}`);
    return response.data;
  },

  // Valider un prêt via blockchain
  ValidateRoleRequest: async (id: string): Promise<{ message: string; transactionHash: string }> => {
    const response = await api.post(`/pret/${id}/valider`);
    return response.data;
  },

  // Approuver un prêt
  ApproveCredit: async (id: string, utilisateurId: string, montant: number) => {
    const response = await api.post(`/pret/${id}/approuver`, { utilisateurId, montant });
    return response.data;
  }
};

export const analyseService = {
  // Obtenir les statistiques
  obtenirStatistiques: async () => {
    const response = await api.get('/analyse/statistiques');
    return response.data;
  },

  // Obtenir les performances
  obtenirPerformances: async () => {
    const response = await api.get('/analyse/performances');
    return response.data;
  },

  // Générer rapport mensuel
  genererRapport: async (mois: number, annee: number) => {
    const response = await api.get(`/analyse/rapport/${mois}/${annee}`);
    return response.data;
  }
};

export const portefeuilleService = {
  // Obtenir détails du portefeuille
  obtenirPortefeuille: async (utilisateurId: string) => {
    const response = await api.get(`/portefeuille/${utilisateurId}`);
    return response.data;
  }
};

export interface InscriptionData {
  nom: string;
  email: string;
  motDePasse: string;
  telephone?: string;
  adresse?: string;
  typeUtilisateur: 'agriculteur' | 'preteur' | 'financeur' | 'admin';
}

export interface ConnexionData {
  email: string;
  motDePasse: string;
}

export const authService = {
  // Connexion utilisateur
  connexion: async (data: ConnexionData) => {
    const response = await api.post('/connexion', data);
    return response.data;
  },

  // Inscription utilisateur
  inscription: async (data: InscriptionData) => {
    const response = await api.post('/inscription', data);
    return response.data;
  }
};

export const transactionService = {
  // Récupérer les transactions blockchain d'un utilisateur
  obtenirTransactionsBlockchain: async (userId: string) => {
    const response = await api.get(`/transactions/${userId}`);
    return response.data;
  },
  
  // Récupérer toutes les transactions blockchain (admin)
  obtenirToutesTransactionsBlockchain: async () => {
    const response = await api.get('/admin/blockchain-transactions');
    return response.data;
  },
  
  // Récupérer les détails d'une transaction blockchain spécifique (admin)
  obtenirDetailsTransactionBlockchain: async (transactionHash: string) => {
    const response = await api.get(`/admin/blockchain-transaction/${transactionHash}`);
    return response.data;
  },
  
  // Récupérer les prêts avec hash blockchain (admin)
  obtenirPretsBlockchain: async () => {
    const response = await api.get('/admin/blockchain-loans');
    return response.data;
  },
  
  // Récupérer les investissements avec hash blockchain (admin)
  obtenirInvestissementsBlockchain: async () => {
    const response = await api.get('/admin/blockchain-investments');
    return response.data;
  }
};

export const userService = {
  // Récupérer tous les utilisateurs
  obtenirUtilisateurs: async (): Promise<Utilisateur[]> => {
    const response = await api.get('/utilisateurs');
    return response.data;
  },

  // Récupérer un utilisateur par ID
  obtenirUtilisateur: async (id: string): Promise<Utilisateur> => {
    const response = await api.get(`/utilisateur/${id}`);
    return response.data;
  },

  // Supprimer un utilisateur
  supprimerUtilisateur: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/utilisateur/${id}`);
    return response.data;
  },

  // Modifier un utilisateur
  modifierUtilisateur: async (id: string, data: Partial<Utilisateur>): Promise<{ message: string; utilisateur: Utilisateur }> => {
    const response = await api.put(`/utilisateur/${id}`, data);
    return response.data;
  }
};

export default api;