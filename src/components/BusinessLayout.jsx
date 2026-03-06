import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { clearStoredAuth } from '../shared/utils/auth';

const BusinessLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    clearStoredAuth();
    navigate('/', { replace: true });
  };

  const menuItems = [
    { path: '/business/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/business/validate-visit', label: 'Validar Visita', icon: '✅' },
    { path: '/business/redeem-reward', label: 'Redimir Premio', icon: '🎁' },
    { path: '/business/menu', label: 'Menú del Negocio', icon: '🍽️' },
    { path: '/business/rewards', label: 'Premios', icon: '🏆' },
    { path: '/business/settings', label: 'Configuración', icon: '⚙️' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-gradient-to-br from-[#111a3b] to-[#1a2347] shadow-lg relative z-50">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-white hover:bg-white/10 p-2 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="text-white font-bold text-xl">Portal Negocio</h1>
          </div>
          <button
            onClick={handleLogout}
            className="text-white hover:bg-white/10 px-4 py-2 rounded-lg transition-colors text-sm"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed left-0 top-0 h-full w-80 bg-white shadow-2xl transform transition-transform duration-300 z-50 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800">Menú Principal</h2>
        </div>
        
        <nav className="p-4">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => {
                navigate(item.path);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl mb-2 transition-all ${
                isActive(item.path)
                  ? 'bg-blue-50 text-blue-600 border border-blue-200'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
          
          <div className="border-t border-slate-200 mt-6 pt-4">
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all"
            >
              <span className="text-xl">🚪</span>
              <span className="font-medium">Cerrar Sesión</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <main className="relative">
        {children}
      </main>
    </div>
  );
};

export default BusinessLayout;