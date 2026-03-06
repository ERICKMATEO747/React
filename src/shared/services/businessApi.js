// Business API service without Redux
export const useBusinessService = () => {
  const validateQR = async (qrData) => {
    try {
      const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
      const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
      
      const response = await fetch(`${baseUrl}/business/validate-qr`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(qrData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw { response: { data: errorData } };
      }
      
      const data = await response.json();
      return { data };
    } catch (error) {
      throw error;
    }
  };

  return {
    validateQR,
    isLoading: false
  };
};

// Legacy export for compatibility
export const businessService = {
  validateQR: async (qrData) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/validate-qr`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(qrData)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  getMenu: async (businessId) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/menu/${businessId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  deleteMenuItem: async (businessId, itemId) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/menu/${itemId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  createMenuItem: async (menuData) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/menu`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(menuData)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  updateMenuItem: async (itemId, menuData) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/menu/${itemId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(menuData)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  getMenuItem: async (itemId) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/menu/${itemId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  getBusinessStats: async () => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/stats`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  getRewards: async (businessId) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/${businessId}/rewards`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  createReward: async (businessId, rewardData) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/${businessId}/rewards`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(rewardData)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  updateReward: async (businessId, rewardId, rewardData) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/${businessId}/rewards/${rewardId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(rewardData)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  deleteReward: async (businessId, rewardId) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/${businessId}/rewards/${rewardId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },



  redeemReward: async (couponCode) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/redeem-reward`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ coupon_code: couponCode })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  getDashboard: async (businessId) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/stats`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  getProfile: async (businessId) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/${businessId}/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  updateProfile: async (businessId, profileData) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/${businessId}/profile`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(profileData)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  getLoyaltyConfig: async (businessId) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/${businessId}/loyalty-config`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  },

  updateLoyaltyConfig: async (businessId, configData) => {
    const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
    
    const response = await fetch(`${baseUrl}/business/${businessId}/loyalty-config`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(configData)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw { response: { data: errorData } };
    }
    
    const data = await response.json();
    return { data };
  }
};