import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import FormulairePret from './pages/FormulairePret';
import PretsList from './components/PretsList';
import FarmerProfile from './pages/FarmerProfile';
import FarmerDashboard from './pages/FarmerDashboard';
import FinanceurProfile from './pages/FinanceurProfile';
import FinanceurDashboard from './pages/FinanceurDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminProfile from './pages/AdminProfile';
import AdminBlockchainTransactions from './pages/AdminBlockchainTransactions';
import PreteurDashboard from './pages/PreteurDashboard';
import PreteurProfile from './pages/PreteurProfile';
import FinanceurForm from './pages/FinanceurForm';
import InvestmentForm from './pages/InvestmentForm';
import PaymentForm from './pages/PaymentForm';
import LoginPage from './pages/LoginPage';
import UserProfile from './pages/UserProfile';
import SignUpPage from './pages/SignUpPage';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

const AppRoutes: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Routes with navbar and footer */}
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          
          {/* Routes protégées nécessitant une authentification */}
          <Route path="/formulaire-pret" element={
            <ProtectedRoute>
              <FormulairePret />
            </ProtectedRoute>
          } />
          <Route path="/prets" element={
            <ProtectedRoute>
              <PretsList />
            </ProtectedRoute>
          } />
          <Route path="/financeur-form" element={
            <ProtectedRoute>
              <FinanceurForm />
            </ProtectedRoute>
          } />
          
          {/* Dashboards protégés par type d'utilisateur */}
          <Route path="/farmer-dashboard" element={
            <ProtectedRoute requiredUserType={['agriculteur']}>
              <FarmerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/farmer-profile" element={
            <ProtectedRoute requiredUserType={['agriculteur']}>
              <FarmerProfile />
            </ProtectedRoute>
          } />
          <Route path="/financeur-dashboard" element={
            <ProtectedRoute requiredUserType={['financeur']}>
              <FinanceurDashboard />
            </ProtectedRoute>
          } />
          <Route path="/financeur-profile" element={
            <ProtectedRoute requiredUserType={['financeur']}>
              <FinanceurProfile />
            </ProtectedRoute>
          } />

          <Route path="/admin-dashboard" element={
            <ProtectedRoute requiredUserType={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin-profile" element={
            <ProtectedRoute requiredUserType={['admin']}>
              <AdminProfile />
            </ProtectedRoute>
          } />
          <Route path="/admin-blockchain" element={
            <ProtectedRoute requiredUserType={['admin']}>
              <AdminBlockchainTransactions />
            </ProtectedRoute>
          } />
          <Route path="/preteur-dashboard" element={
            <ProtectedRoute requiredUserType={['preteur']}>
              <PreteurDashboard />
            </ProtectedRoute>
          } />
          <Route path="/preteur-profile" element={
            <ProtectedRoute requiredUserType={['preteur']}>
              <PreteurProfile />
            </ProtectedRoute>
          } />
          
          {/* Profil utilisateur générique */}
          <Route path="/profile" element={
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          } />
        </Route>
        
        {/* Routes without navbar and footer */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/investment-form" element={
          <ProtectedRoute requiredUserType={['financeur']}>
            <InvestmentForm />
          </ProtectedRoute>
        } />
        <Route path="/payment-form" element={
          <ProtectedRoute requiredUserType={['financeur']}>
            <PaymentForm />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
};

export default AppRoutes;