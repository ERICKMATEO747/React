// Utilidades de autenticación y roles
export const USER_TYPES = {
  CLIENT: 1,
  BUSINESS: 2,
  ADMIN: 3
};

export const getStoredAuth = () => {
  const token = localStorage.getItem('flevo_token');
  const userType = localStorage.getItem('flevo_user_type');
  const businessId = localStorage.getItem('flevo_business_id');
  const userStr = localStorage.getItem('flevo_user');
  
  let user = null;
  if (userStr) {
    try {
      user = JSON.parse(userStr);
    } catch (error) {
      console.error('Error parsing stored user:', error);
    }
  }
  
  return {
    token: token ? token.replace(/"/g, '') : null,
    userType: userType ? parseInt(userType) : null,
    businessId: businessId ? parseInt(businessId) : null,
    user
  };
};

// Helper to get auth from Redux store (to be used with useSelector)
export const selectAuth = (state) => state.auth;

export const setStoredAuth = (token, userType, businessId = null) => {
  localStorage.setItem('flevo_token', token);
  localStorage.setItem('flevo_user_type', userType.toString());
  if (businessId) {
    localStorage.setItem('flevo_business_id', businessId.toString());
  } else {
    localStorage.removeItem('flevo_business_id');
  }
};

export const clearStoredAuth = () => {
  localStorage.removeItem('flevo_token');
  localStorage.removeItem('flevo_user_type');
  localStorage.removeItem('flevo_business_id');
  localStorage.removeItem('flevo_user');
};

export const getRedirectPath = (userType) => {
  switch (userType) {
    case USER_TYPES.CLIENT:
      return '/client/home';
    case USER_TYPES.BUSINESS:
      return '/business/dashboard';
    case USER_TYPES.ADMIN:
      return '/admin/dashboard';
    default:
      return '/';
  }
};

export const isValidUserType = (userType) => {
  return Object.values(USER_TYPES).includes(userType);
};