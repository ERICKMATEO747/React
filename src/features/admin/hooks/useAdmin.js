import { useState, useCallback } from 'react';
import { adminService } from '../services/adminService';

export const useAdmin = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const executeAdminAction = useCallback(async (action, ...args) => {
    try {
      setLoading(true);
      setError(null);
      const result = await action(...args);
      return result;
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Error en operación administrativa';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Dashboard operations
  const getDashboard = useCallback((params) => 
    executeAdminAction(adminService.getDashboard, params), [executeAdminAction]);

  const getStats = useCallback(() => 
    executeAdminAction(adminService.getStats), [executeAdminAction]);

  // Business operations
  const getBusinesses = useCallback((params) => 
    executeAdminAction(adminService.getBusinesses, params), [executeAdminAction]);

  const createBusiness = useCallback((businessData) => 
    executeAdminAction(adminService.createBusiness, businessData), [executeAdminAction]);

  const updateBusiness = useCallback((id, businessData) => 
    executeAdminAction(adminService.updateBusiness, id, businessData), [executeAdminAction]);

  const deleteBusiness = useCallback((id) => 
    executeAdminAction(adminService.deleteBusiness, id), [executeAdminAction]);

  // User operations
  const getUsers = useCallback((params) => 
    executeAdminAction(adminService.getUsers, params), [executeAdminAction]);

  const createUser = useCallback((userData) => 
    executeAdminAction(adminService.createUser, userData), [executeAdminAction]);

  const updateUser = useCallback((id, userData) => 
    executeAdminAction(adminService.updateUser, id, userData), [executeAdminAction]);

  // Subscription operations
  const getSubscriptions = useCallback((params) => 
    executeAdminAction(adminService.getSubscriptions, params), [executeAdminAction]);

  const createSubscription = useCallback((subscriptionData) => 
    executeAdminAction(adminService.createSubscription, subscriptionData), [executeAdminAction]);

  const updateSubscription = useCallback((id, subscriptionData) => 
    executeAdminAction(adminService.updateSubscription, id, subscriptionData), [executeAdminAction]);

  const renewSubscription = useCallback((id) => 
    executeAdminAction(adminService.renewSubscription, id), [executeAdminAction]);

  const grantTrial = useCallback((businessId, trialData) => 
    executeAdminAction(adminService.grantTrial, businessId, trialData), [executeAdminAction]);

  // Payment operations
  const getPayments = useCallback((params) => 
    executeAdminAction(adminService.getPayments, params), [executeAdminAction]);

  const createPayment = useCallback((paymentData) => 
    executeAdminAction(adminService.createPayment, paymentData), [executeAdminAction]);

  const getPaymentLinks = useCallback((params) => 
    executeAdminAction(adminService.getPaymentLinks, params), [executeAdminAction]);

  const createPaymentLink = useCallback((linkData) => 
    executeAdminAction(adminService.createPaymentLink, linkData), [executeAdminAction]);

  // Billing alerts
  const getBillingAlerts = useCallback((params) => 
    executeAdminAction(adminService.getBillingAlerts, params), [executeAdminAction]);

  return {
    loading,
    error,
    clearError,
    // Dashboard
    getDashboard,
    getStats,
    // Businesses
    getBusinesses,
    createBusiness,
    updateBusiness,
    deleteBusiness,
    // Users
    getUsers,
    createUser,
    updateUser,
    // Subscriptions
    getSubscriptions,
    createSubscription,
    updateSubscription,
    renewSubscription,
    grantTrial,
    // Payments
    getPayments,
    createPayment,
    getPaymentLinks,
    createPaymentLink,
    // Alerts
    getBillingAlerts
  };
};