// Palette de couleurs harmonisée pour l'application
export const colors = {
  // Couleurs principales (vert)
  primary: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',    // Couleur principale
    600: '#16a34a',    // Hover
    700: '#15803d',    // Active
    800: '#166534',
    900: '#14532d',
  },
  
  // Couleurs d'accentuation
  accent: {
    yellow: {
      400: '#facc15',  // Boutons d'action
      500: '#eab308',
      600: '#ca8a04',
    },
    red: {
      500: '#ef4444',  // Erreurs, alertes
      600: '#dc2626',
    },
  },
  
  // Couleurs neutres
  neutral: {
    50: '#f9fafb',     // Arrière-plan clair
    100: '#f3f4f6',    // Arrière-plan secondaire
    200: '#e5e7eb',    // Bordures légères
    300: '#d1d5db',    // Bordures
    400: '#9ca3af',    // Texte désactivé
    500: '#6b7280',    // Texte secondaire
    600: '#4b5563',    // Texte
    700: '#374151',    // Texte important
    800: '#1f2937',    // Titres
    900: '#111827',    // Texte très important
  },
};

// Mappages spécifiques pour les types d'utilisateurs (tous en vert)
export const userTypeColors = {
  agriculteur: {
    main: colors.primary,
    bg: colors.primary[50],
    light: colors.primary[100],
    border: colors.primary[200],
    text: colors.primary[700],
    button: colors.primary[600],
    buttonHover: colors.primary[700],
  },
  financeur: {
    main: colors.primary,
    bg: colors.primary[50],
    light: colors.primary[100],
    border: colors.primary[200],
    text: colors.primary[700],
    button: colors.primary[600],
    buttonHover: colors.primary[700],
  },
  admin: {
    main: colors.primary,
    bg: colors.primary[50],
    light: colors.primary[100],
    border: colors.primary[200],
    text: colors.primary[700],
    button: colors.primary[600],
    buttonHover: colors.primary[700],
  },
  preteur: {
    main: colors.primary,
    bg: colors.primary[50],
    light: colors.primary[100],
    border: colors.primary[200],
    text: colors.primary[700],
    button: colors.primary[600],
    buttonHover: colors.primary[700],
  },
};

export default colors;