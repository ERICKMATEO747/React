import React from 'react';

const QuickActions = ({ onRegisterVisit, onRedeemReward }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
      <h3 className="text-lg font-bold text-slate-800 mb-4">Accesos Rápidos</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={onRegisterVisit}
          className="flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-xl border border-blue-200 transition-all group"
        >
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <span className="text-white text-2xl">✅</span>
            </div>
            <h4 className="font-bold text-blue-800 mb-1">Registrar Visita</h4>
            <p className="text-blue-600 text-sm">Escanear QR o ingreso manual</p>
          </div>
        </button>

        <button
          onClick={onRedeemReward}
          className="flex items-center justify-center p-6 bg-gradient-to-br from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200 rounded-xl border border-orange-200 transition-all group"
        >
          <div className="text-center">
            <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <span className="text-white text-2xl">🎁</span>
            </div>
            <h4 className="font-bold text-orange-800 mb-1">Redimir Premio</h4>
            <p className="text-orange-600 text-sm">Validar cupón de cliente</p>
          </div>
        </button>
      </div>
    </div>
  );
};

export default QuickActions;