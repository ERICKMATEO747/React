import { useState, useEffect } from 'react';
import { apiService } from '../services/api';

export const useBusinessMenu = (businessId) => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMenu = async () => {
    if (!businessId) {
      console.log('useBusinessMenu: No businessId provided');
      return;
    }
    
    console.log('useBusinessMenu: Fetching menu for businessId:', businessId);
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.getBusinessMenu(businessId);
      console.log('Menu API Response:', response.data);
      const menuData = response.data.data?.menu_items || response.data.menu_items || [];
      console.log('Menu Items:', menuData);
      setMenuItems(menuData);
    } catch (err) {
      console.error('Menu API Error:', err);
      setError(err.response?.data?.message || 'Error al cargar menú');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, [businessId]);

  return {
    menuItems,
    loading,
    error,
    refetch: fetchMenu
  };
};