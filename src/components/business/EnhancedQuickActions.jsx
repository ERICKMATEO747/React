import React from 'react';

const EnhancedQuickActions = ({ onRegisterVisit, onRedeemReward }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Register Visit Card */}
      <button
        onClick={onRegisterVisit}
        className="group bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
      >
        <div className="text-center">
          <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
            <span className="text-4xl">📱</span>
          </div>
          <h3 className="text-2xl font-bold mb-2">Registrar Visita</h3>
          <p className="text-blue-100 text-sm leading-relaxed">
            Escanea el código QR del cliente o ingresa manualmente para registrar su visita
          </p>
          <div className="mt-4 flex items-center justify-center space-x-2 text-blue-100">
            <span className="text-sm">✓ Escaneo QR</span>
            <span className="text-blue-300">•</span>
            <span className="text-sm">✓ Ingreso manual</span>
          </div>
        </div>
      </button>

      {/* Redeem Reward Card */}
      <button
        onClick={onRedeemReward}
        className="group bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
      >
        <div className="text-center">
          <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
            <span className="text-4xl">🎁</span>
          </div>
          <h3 className="text-2xl font-bold mb-2">Redimir Premio</h3>
          <p className="text-orange-100 text-sm leading-relaxed">
            Valida el cupón del cliente para redimir su premio ganado
          </p>
          <div className="mt-4 flex items-center justify-center space-x-2 text-orange-100">
            <span className="text-sm">✓ Validar cupón</span>
            <span className="text-orange-300">•</span>
            <span className="text-sm">✓ Confirmar premio</span>
          </div>
        </div>
      </button>
    </div>
  );
};

export default EnhancedQuickActions;