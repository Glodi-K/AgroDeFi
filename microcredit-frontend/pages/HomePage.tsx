import React from "react";
import { Leaf, Users, DollarSign, Phone, TrendingUp, Wallet, BarChart3, PieChart, Shield, Clock, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useUser } from "../context/UserContext";

const AgriCreditHomePage = () => {
  const { isAuthenticated, userType } = useUser();
  
  // Contenu spécifique pour les financeurs connectés
  if (isAuthenticated && userType === 'financeur') {
    return (
      <div className="bg-white text-gray-800">
        {/* Hero section pour financeur */}
        <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-16 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">Tableau de bord Financeur</h1>
            <p className="text-xl md:text-2xl mb-8 opacity-90">Gérez vos investissements agricoles et maximisez vos rendements</p>
            <div className="flex flex-col md:flex-row gap-4 justify-center">
              <Link to="/financeur-dashboard" className="bg-accent-yellow-400 text-primary-900 px-8 py-4 rounded-xl font-bold shadow-lg hover:bg-accent-yellow-500 transition-colors duration-300">
                Accéder au Dashboard
              </Link>
              <Link to="/financeur-profile" className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-xl font-bold hover:bg-white hover:text-primary-800 transition-colors duration-300">
                Mon Profil
              </Link>
            </div>
          </div>
        </section>

        {/* Statistiques rapides */}
        <section className="py-16 px-6 bg-primary-50">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12 text-primary-800">Votre portefeuille en un coup d'œil</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-2xl shadow-lg p-6 text-center border border-primary-200">
                <Wallet className="mx-auto text-primary-600 mb-4" size={48} />
                <h3 className="font-bold text-2xl text-primary-700 mb-2">5,000,000 FCFA</h3>
                <p className="text-gray-600">Fonds totaux</p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6 text-center border border-primary-200">
                <TrendingUp className="mx-auto text-green-600 mb-4" size={48} />
                <h3 className="font-bold text-2xl text-green-700 mb-2">12.8%</h3>
                <p className="text-gray-600">Rendement moyen</p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6 text-center border border-primary-200">
                <Users className="mx-auto text-blue-600 mb-4" size={48} />
                <h3 className="font-bold text-2xl text-blue-700 mb-2">25</h3>
                <p className="text-gray-600">Clients financés</p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6 text-center border border-primary-200">
                <DollarSign className="mx-auto text-primary-600 mb-4" size={48} />
                <h3 className="font-bold text-2xl text-primary-700 mb-2">185,000 FCFA</h3>
                <p className="text-gray-600">Revenus mensuels</p>
              </div>
            </div>
          </div>
        </section>

        {/* Services pour financeurs */}
        <section className="py-16 px-6 bg-white">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12 text-primary-800">Vos outils de gestion</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-primary-50 rounded-2xl shadow-lg p-8 text-center border border-primary-200">
                <BarChart3 className="mx-auto text-primary-600 mb-6" size={64} />
                <h3 className="font-bold text-xl mb-4 text-primary-800">Gestion de portefeuille</h3>
                <p className="text-gray-700 mb-6">Suivez vos investissements, fonds disponibles et alloués en temps réel.</p>
                <Link to="/financeur-dashboard" className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition">
                  Gérer le portefeuille
                </Link>
              </div>
              <div className="bg-primary-50 rounded-2xl shadow-lg p-8 text-center border border-primary-200">
                <Users className="mx-auto text-primary-600 mb-6" size={64} />
                <h3 className="font-bold text-xl mb-4 text-primary-800">Réseau de partenaires</h3>
                <p className="text-gray-700 mb-6">Gérez vos relations avec les prêteurs et suivez les clients financés.</p>
                <Link to="/financeur-dashboard" className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition">
                  Voir les partenaires
                </Link>
              </div>
              <div className="bg-primary-50 rounded-2xl shadow-lg p-8 text-center border border-primary-200">
                <PieChart className="mx-auto text-primary-600 mb-6" size={64} />
                <h3 className="font-bold text-xl mb-4 text-primary-800">Analyses et statistiques</h3>
                <p className="text-gray-700 mb-6">Consultez des rapports détaillés sur vos performances et ROI.</p>
                <Link to="/financeur-dashboard" className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition">
                  Voir les statistiques
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Opportunités d'investissement */}
        <section className="py-16 px-6 bg-primary-50">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12 text-primary-800">Opportunités d'investissement</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-primary-200">
                <h3 className="font-bold text-xl mb-4 text-primary-800">Prêts à fort rendement</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-primary-50 rounded-lg">
                    <div>
                      <p className="font-semibold">Équipement agricole moderne</p>
                      <p className="text-sm text-gray-600">Durée: 18 mois</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">15.2%</p>
                      <p className="text-sm text-gray-600">Rendement</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-primary-50 rounded-lg">
                    <div>
                      <p className="font-semibold">Système d'irrigation</p>
                      <p className="text-sm text-gray-600">Durée: 24 mois</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">13.8%</p>
                      <p className="text-sm text-gray-600">Rendement</p>
                    </div>
                  </div>
                </div>
                <Link to="/financeur-dashboard" className="block w-full text-center bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition mt-6">
                  Voir toutes les opportunités
                </Link>
              </div>
              
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-primary-200">
                <h3 className="font-bold text-xl mb-4 text-primary-800">Prêteurs recommandés</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-primary-50 rounded-lg">
                    <div>
                      <p className="font-semibold">Pierre Prêteur</p>
                      <p className="text-sm text-gray-600">Banque Agricole</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary-600">98.5%</p>
                      <p className="text-sm text-gray-600">Performance</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-primary-50 rounded-lg">
                    <div>
                      <p className="font-semibold">Jean Capital</p>
                      <p className="text-sm text-gray-600">Micro Finance Plus</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary-600">99.1%</p>
                      <p className="text-sm text-gray-600">Performance</p>
                    </div>
                  </div>
                </div>
                <Link to="/financeur-dashboard" className="block w-full text-center bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition mt-6">
                  Voir tous les prêteurs
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="py-16 px-6 bg-white">
          <div className="max-w-3xl mx-auto text-center">
            <h3 className="text-2xl font-bold mb-4 text-primary-800">Support dédié aux financeurs</h3>
            <p className="mb-6 text-gray-700">Notre équipe d'experts est à votre disposition pour optimiser vos investissements agricoles.</p>
            <button className="bg-primary-600 text-white px-8 py-4 rounded-xl font-bold shadow inline-flex items-center gap-2 hover:bg-primary-700 transition-colors duration-300">
              <Phone size={20} /> Contacter un conseiller
            </button>
          </div>
        </section>
      </div>
    );
  }
  
  // Contenu par défaut pour les utilisateurs non connectés ou autres types d'utilisateurs
  let buttonConfig = {
    link: "/signup",
    text: "Demander un Crédit"
  };
  
  if (isAuthenticated) {
    if (userType === 'agriculteur') {
      buttonConfig = {
        link: "/formulaire-pret",
        text: "Demander un Crédit"
      };
    } else if (userType === 'admin') {
      buttonConfig = {
        link: "/admin-dashboard",
        text: "Accéder au Dashboard Admin"
      };
    } else if (userType === 'preteur') {
      buttonConfig = {
        link: "/preteur-dashboard",
        text: "Examiner les Demandes"
      };
    }
  }

  const mainColor = 'bg-primary-700';
  const buttonBg = 'bg-accent-yellow-400 hover:bg-accent-yellow-500';
  const buttonText = 'text-primary-900';
  const iconColor = 'text-primary-700';

  return (
    <div className="bg-white text-gray-800">
      {/* Hero section */}
      <section className="bg-cover bg-center h-[500px] text-white flex items-center justify-center text-center px-4" style={{ backgroundImage: 'url("/farmers-hero.jpg")' }}>
        <div className={`${mainColor} bg-opacity-70 p-6 rounded-xl max-w-2xl transition-colors duration-300`}>
          <div className="flex items-center justify-center mb-4">
            <Leaf className="text-accent-yellow-400 mr-3" size={40} />
            <h2 className="text-4xl font-bold">Financer vos projets n'a jamais été aussi simple</h2>
          </div>
          <p className="mb-6">AgroDeFi vous accompagne avec des microcrédits adaptés, rapides et sans frais cachés.</p>
          <Link to={buttonConfig.link} className={`${buttonBg} ${buttonText} px-6 py-3 rounded-xl font-bold shadow-lg inline-block text-center transition-colors duration-300`}>
            {buttonConfig.text}
          </Link>
        </div>
      </section>

      {/* Services */}
      <section className="py-16 px-6 bg-gray-50">
        <h3 className="text-3xl font-bold text-center mb-12">Nos Services</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl shadow p-6 text-center">
            <Leaf className={`mx-auto ${iconColor} mb-4 transition-colors duration-300`} size={40} />
            <h4 className="font-bold text-xl mb-2">Crédits pour semences</h4>
            <p>Obtenez un financement pour acheter vos semences de qualité certifiée.</p>
          </div>
          <div className="bg-white rounded-2xl shadow p-6 text-center">
            <Clock className={`mx-auto ${iconColor} mb-4 transition-colors duration-300`} size={40} />
            <h4 className="font-bold text-xl mb-2">Remboursement flexible</h4>
            <p>Des modalités de remboursement adaptées à votre saison de récolte.</p>
          </div>
          <div className="bg-white rounded-2xl shadow p-6 text-center">
            <Shield className={`mx-auto ${iconColor} mb-4 transition-colors duration-300`} size={40} />
            <h4 className="font-bold text-xl mb-2">Accompagnement personnalisé</h4>
            <p>Nos agents vous suivent tout au long de votre projet agricole.</p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className={`py-16 px-6 ${mainColor} text-white transition-colors duration-300`}>
        <div className="grid grid-cols-2 md:grid-cols-4 text-center gap-8">
          <div>
            <Users className="mx-auto mb-2" size={32} />
            <h4 className="text-4xl font-bold">+12,000</h4>
            <p>Clients financés</p>
          </div>
          <div>
            <CheckCircle className="mx-auto mb-2" size={32} />
            <h4 className="text-4xl font-bold">98%</h4>
            <p>Taux de remboursement</p>
          </div>
          <div>
            <TrendingUp className="mx-auto mb-2" size={32} />
            <h4 className="text-4xl font-bold">10</h4>
            <p>Provinces desservies</p>
          </div>
          <div>
            <Phone className="mx-auto mb-2" size={32} />
            <h4 className="text-4xl font-bold">100%</h4>
            <p>Support mobile et WhatsApp</p>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="py-16 px-6 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <h3 className="text-2xl font-bold mb-4">Besoin d'aide ?</h3>
          <p className="mb-6">Contactez-nous sur WhatsApp ou appelez-nous directement pour être mis en relation avec un conseiller.</p>
          <button className={`${mainColor} text-white px-6 py-3 rounded-xl font-bold shadow inline-flex items-center gap-2 transition-colors duration-300`}>
            <Phone size={20} /> Contactez-nous
          </button>
        </div>
      </section>
    </div>
  );
};

export default AgriCreditHomePage;