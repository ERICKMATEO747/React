import React from 'react';

const PushNotificationModal = ({ 
  isOpen, 
  onAccept, 
  onDeny, 
  isLoading 
}) => {
  if (!isOpen) return null;

  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full mx-4 text-center animate-in zoom-in-95 duration-300">
        {/* Icon */}
        <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4 19h6v-2H4v2zM4 15h8v-2H4v2zM4 11h10V9H4v2zM4 7h12V5H4v2z" />
          </svg>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-slate-800 mb-2">
          🔔 Mantente al día con Flevo
        </h3>

        {/* Description */}
        <p className="text-slate-600 text-sm mb-6 leading-relaxed">
          {isIOS ? (
            <>
              Activa las notificaciones para recibir:
              <br />
              • Nuevos cupones disponibles
              <br />
              • Promociones especiales
              <br />
              • Actualizaciones importantes
              <br />
              <span className="text-xs text-orange-600 mt-2 block">
                Nota: En iOS, las notificaciones web tienen funcionalidad limitada
              </span>
            </>
          ) : (
            <>
              Recibe notificaciones sobre:
              <br />
              • Nuevos cupones disponibles
              <br />
              • Promociones especiales
              <br />
              • Actualizaciones de tus negocios favoritos
            </>
          )}
        </p>

        {/* Benefits */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-4 mb-6 border border-green-100">
          <div className="flex items-center justify-center space-x-2 text-green-700">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            <span className="font-medium text-sm">¡No te pierdas ningún premio!</span>
          </div>
        </div>

        {/* Privacy note */}
        <p className="text-xs text-slate-500 mb-6">
          Puedes desactivar las notificaciones en cualquier momento desde la configuración de tu navegador.
        </p>

        {/* Buttons */}
        <div className="flex space-x-3">
          <button
            onClick={onDeny}
            disabled={isLoading}
            className="flex-1 bg-slate-200 hover:bg-slate-300 disabled:bg-slate-100 text-slate-700 font-medium py-3 rounded-2xl transition-colors disabled:cursor-not-allowed"
          >
            Ahora no
          </button>
          <button
            onClick={onAccept}
            disabled={isLoading}
            className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-blue-300 disabled:to-purple-300 text-white font-bold py-3 rounded-2xl transition-all disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Activando...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Activar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PushNotificationModal;