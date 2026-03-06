import { useState, useEffect } from 'react';

export const useRewards = (userId) => {
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRewards = async () => {
    if (!userId) {
      console.log('useRewards: No userId provided');
      return;
    }
    
    console.log('useRewards: Fetching rewards for user:', userId);
    
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
      console.log('useRewards: Token found:', !!token);
      
      if (!token) {
        throw new Error('No authentication token found');
      }
      
      const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
      const url = `${baseUrl}/rewards/user/${userId}`.replace('//rewards', '/rewards');
      console.log('useRewards: Fetching from URL:', url);
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      console.log('useRewards: Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`Error al cargar cupones: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('useRewards: Response data:', data);
      
      if (data.success && data.data) {
        const allCoupons = [
          ...(data.data.vigentes || []).map(c => ({...c, status: 'active'})),
          ...(data.data.reclamados || []).map(c => ({...c, status: 'claimed'})),
          ...(data.data.usados || []).map(c => ({...c, status: 'used'})),
          ...(data.data.expirados || []).map(c => ({...c, status: 'expired'}))
        ];
        setRewards(allCoupons);
      } else {
        setRewards([]);
      }
    } catch (err) {
      console.error('useRewards: Error:', err);
      setError(err.message);
      setRewards([]);
    } finally {
      setLoading(false);
    }
  };

  const useCoupon = async (couponId) => {
    try {
      const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
      const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
      const response = await fetch(`${baseUrl}/rewards/${couponId}/use`.replace('//rewards', '/rewards'), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      
      if (!response.ok) {
        throw new Error('Error al usar el cupón');
      }
      
      // Refresh rewards after using coupon
      await fetchRewards();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  useEffect(() => {
    fetchRewards();
  }, [userId]);

  return {
    rewards,
    loading,
    error,
    refetch: fetchRewards,
    useCoupon
  };
};