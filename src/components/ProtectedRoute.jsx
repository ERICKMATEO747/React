import React from 'react';
import { Navigate } from 'react-router-dom';
import { getStoredAuth, USER_TYPES } from '../shared/utils/auth';

const ProtectedRoute = ({ children, allowedUserTypes, requireBusinessId = false }) => {
  const { token, userType, businessId } = getStoredAuth();

  if (!token || !allowedUserTypes.includes(userType)) {
    return <Navigate to="/" replace />;
  }

  if (requireBusinessId && userType === USER_TYPES.BUSINESS && !businessId) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;