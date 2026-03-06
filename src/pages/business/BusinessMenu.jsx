import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { businessService } from '../../shared/services/businessApi';
import { getStoredAuth } from '../../shared/utils/auth';

const BusinessMenu = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { businessId } = getStoredAuth();
  const navigate = useNavigate();
  
  console.log('BusinessMenu component loaded');
  console.log('getStoredAuth() result:', { businessId });
  console.log('localStorage flevo_business_id:', localStorage.getItem('flevo_business_id'));
  console.log('localStorage flevo_user:', localStorage.getItem('flevo_user'));

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    console.log('BusinessMenu: Fetching menu for businessId:', businessId);
    try {
      const response = await businessService.getMenu(businessId);
      console.log('BusinessMenu API Response:', response);
      const menuData = response.data.data || response.data;
      console.log('BusinessMenu menuData:', menuData);
      setMenuItems(Array.isArray(menuData) ? menuData : menuData?.menu_items || []);
    } catch (err) {
      console.error('BusinessMenu API Error:', err);
      setError(err.response?.data?.message || 'Error al cargar menú');
      setMenuItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto?')) return;

    try {
      await businessService.deleteMenuItem(businessId, itemId);
      setMenuItems(menuItems.filter(item => item.id !== itemId));
    } catch (err) {
      setError(err.response?.data?.message || 'Error al eliminar producto');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-gradient-to-br from-[#111a3b] to-[#1a2347] px-6 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white font-bold text-2xl mb-2">Menú del Negocio</h1>
            <p className="text-blue-100 text-sm">Gestiona los productos de tu menú</p>
          </div>
          <button
            onClick={() => navigate('/business/menu/new')}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl font-semibold transition-colors"
          >
            + Nuevo Producto
          </button>
        </div>
      </div>

      <div className="px-4 py-6">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {menuItems.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🍽️</span>
            </div>
            <h3 className="text-lg font-semibold text-slate-800 mb-2">No hay productos</h3>
            <p className="text-slate-600 mb-4">Agrega tu primer producto al menú</p>
            <button
              onClick={() => navigate('/business/menu/new')}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
            >
              Crear Producto
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map((item) => (
              <div key={item.id} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-800 mb-1">{item.name}</h3>
                    <p className="text-slate-600 text-sm mb-2">{item.description}</p>
                    <p className="text-lg font-bold text-blue-600">${item.price}</p>
                  </div>
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover ml-4"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  )}
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => navigate(`/business/menu/edit/${item.id}`)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 px-4 rounded-lg font-medium transition-colors"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 py-2 px-4 rounded-lg font-medium transition-colors"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BusinessMenu;