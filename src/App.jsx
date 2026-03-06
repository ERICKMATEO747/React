import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { USER_TYPES } from './shared/utils/auth';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import ToastContainer from './components/ToastContainer.jsx';

// Auth pages
import LoginPage from './pages/LoginPage.jsx';

// Client pages
import ClientHome from './pages/ClientHome.jsx';
import CouponsPage from './pages/CouponsPage.jsx';

// Business pages
import BusinessLayout from './components/BusinessLayout.jsx';
import BusinessDashboard from './pages/business/BusinessDashboard.jsx';
import ValidateVisit from './pages/business/ValidateVisit.jsx';
import RedeemReward from './pages/business/RedeemReward.jsx';
import BusinessMenu from './pages/business/BusinessMenu.jsx';
import MenuForm from './pages/business/MenuForm.jsx';
import BusinessRewards from './pages/business/BusinessRewards.jsx';
import BusinessSettings from './pages/business/BusinessSettings.jsx';
import RewardForm from './pages/business/RewardForm.jsx';

// Admin pages
import AdminLayout from './components/AdminLayout.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import BusinessesPage from './pages/admin/BusinessesPage.jsx';
import UsersPage from './pages/admin/UsersPage.jsx';
import SubscriptionsPage from './pages/admin/SubscriptionsPage.jsx';
import PaymentsPage from './pages/admin/PaymentsPage.jsx';
import AlertsPage from './pages/admin/AlertsPage.jsx';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LoginPage />} />
          
          {/* Client routes */}
          <Route path="/client/home" element={
            <ProtectedRoute allowedUserTypes={[USER_TYPES.CLIENT]}>
              <ClientHome />
            </ProtectedRoute>
          } />
          <Route path="/client/coupons" element={
            <ProtectedRoute allowedUserTypes={[USER_TYPES.CLIENT]}>
              <CouponsPage />
            </ProtectedRoute>
          } />
          <Route path="/client/*" element={<Navigate to="/client/home" replace />} />
          
          {/* Business routes */}
          <Route path="/business/*" element={
            <ProtectedRoute allowedUserTypes={[USER_TYPES.BUSINESS]} requireBusinessId={true}>
              <BusinessLayout>
                <Routes>
                  <Route path="dashboard" element={<BusinessDashboard />} />
                  <Route path="validate-visit" element={<ValidateVisit />} />
                  <Route path="redeem-reward" element={<RedeemReward />} />
                  <Route path="menu" element={<BusinessMenu />} />
                  <Route path="menu/new" element={<MenuForm />} />
                  <Route path="menu/edit/:id" element={<MenuForm />} />
                  <Route path="rewards" element={<BusinessRewards />} />
                  <Route path="rewards/new" element={<RewardForm />} />
                  <Route path="rewards/edit/:id" element={<RewardForm />} />
                  <Route path="settings" element={<BusinessSettings />} />
                  <Route path="*" element={<Navigate to="/business/dashboard" replace />} />
                </Routes>
              </BusinessLayout>
            </ProtectedRoute>
          } />
          
          {/* Admin routes */}
          <Route path="/admin/*" element={
            <ProtectedRoute allowedUserTypes={[USER_TYPES.ADMIN]}>
              <AdminLayout>
                <Routes>
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="businesses" element={<BusinessesPage />} />
                  <Route path="users" element={<UsersPage />} />
                  <Route path="subscriptions" element={<SubscriptionsPage />} />
                  <Route path="payments" element={<PaymentsPage />} />
                  <Route path="alerts" element={<AlertsPage />} />
                  <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                </Routes>
              </AdminLayout>
            </ProtectedRoute>
          } />
          
          {/* Default redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        
        {/* Global components */}
        <ToastContainer />
      </div>
    </Router>
  );
}

export default App;