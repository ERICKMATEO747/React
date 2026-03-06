import React from 'react';
import HamburgerMenu from '../../../components/layout/HamburgerMenu';
import flevoLogo from '../../../assets/images/flvo.jpg';

const Header = ({ profile, user, onProfile, onLogout, searchTerm, setSearchTerm, unclaimedCoupons = 0, onShowCoupons }) => {
  return (
    <div className="relative bg-gradient-to-br from-[#111a3b] to-[#1a2347] px-6 py-8 overflow-hidden">
      {/* Subtle background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-8 right-8 w-32 h-32 bg-white rounded-full blur-3xl"></div>
        <div className="absolute bottom-8 left-8 w-24 h-24 bg-white rounded-full blur-2xl"></div>
      </div>
      
      {/* Header content */}
      <div className="relative z-10">
        {/* Top section with menu */}
        <div className="flex items-center justify-between mb-8">
          <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-3xl flex items-center justify-center overflow-hidden shadow-lg">
            <img src={flevoLogo} alt="Flevo" className="w-full h-full object-cover" />
          </div>
          
          <div className="flex items-center space-x-3">
            {/* Premios Button */}
            {unclaimedCoupons > 0 && (
              <button
                onClick={onShowCoupons}
                className="bg-gradient-to-r from-orange-400 to-yellow-500 hover:from-orange-500 hover:to-yellow-600 text-white font-bold px-4 py-2 rounded-2xl text-sm shadow-lg hover:shadow-xl transition-all duration-200 flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                <span>Premios</span>
                {unclaimedCoupons > 1 && (
                  <span className="bg-white/20 text-white px-2 py-1 rounded-full text-xs font-bold">
                    {unclaimedCoupons}
                  </span>
                )}
              </button>
            )}
            
            <HamburgerMenu onProfile={onProfile} onLogout={onLogout} />
          </div>
        </div>

        {/* Main greeting */}
        <div className="mb-8">
          <h1 className="text-white font-bold text-3xl mb-2">
            ¡Hola, {profile?.name || user?.nombre || 'Usuario'}!
          </h1>
          {unclaimedCoupons > 0 && (
            <p className="text-white/80 text-sm">
              🎁 Tienes {unclaimedCoupons} cupón{unclaimedCoupons > 1 ? 'es' : ''} disponible{unclaimedCoupons > 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Search bar */}
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Buscar negocios…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-14 pr-6 py-4 bg-white rounded-3xl shadow-lg border-0 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all"
          />
        </div>
      </div>
    </div>
  );
};

export default Header;