import React from 'react';

const ValidationResultModal = ({ result, onClose }) => {
  if (!result) return null;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl max-w-md w-full mx-4 overflow-hidden animate-in zoom-in-95 duration-300">
        {result.success ? (
          <>
            {/* Success Header */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-white font-bold text-xl mb-2">¡Visita Registrada!</h2>
              <p className="text-green-100 text-sm">Validación exitosa</p>
            </div>

            {/* Success Content */}
            <div className="p-6">
              <div className="text-center mb-6">
                <p className="text-slate-700 text-sm leading-relaxed">
                  {result.message}
                </p>
              </div>

              {result.data && (
                <div className="space-y-4 mb-6">
                  <div className="bg-slate-50 rounded-2xl p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs">Cliente</p>
                        <p className="text-slate-800 font-semibold">{result.data.customer_name}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs">Negocio</p>
                        <p className="text-slate-800 font-semibold">{result.data.business_name}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                        <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs">Fecha y hora</p>
                        <p className="text-slate-800 font-semibold">{formatDate(result.data.visit_date)}</p>
                      </div>
                    </div>
                  </div>

                  {result.user_progress && (
                    <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-2xl p-4 border border-orange-100">
                      <div className="text-center">
                        <p className="text-orange-800 font-semibold mb-2">Progreso del Cliente</p>
                        <p className="text-orange-700 text-sm">
                          Ronda {result.user_progress.current_round} - 
                          {result.user_progress.progress_in_round}/{result.user_progress.max_visits_per_round} visitas
                        </p>
                        {result.user_progress.reward_generated && (
                          <div className="mt-3 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold">
                            🎁 ¡Premio generado!
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={onClose}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 rounded-2xl transition-all"
              >
                Continuar
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Error Header */}
            <div className="bg-gradient-to-r from-red-500 to-pink-600 p-6 text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-white font-bold text-xl mb-2">
                {result.error || 'Error de Validación'}
              </h2>
              <p className="text-red-100 text-sm">No se pudo procesar la visita</p>
            </div>

            {/* Error Content */}
            <div className="p-6">
              <div className="bg-red-50 rounded-2xl p-4 mb-6 border border-red-100">
                <p className="text-red-700 text-sm leading-relaxed text-center">
                  {result.message}
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={onClose}
                  className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium py-3 rounded-2xl transition-colors"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="flex-1 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-bold py-3 rounded-2xl transition-all"
                >
                  Intentar de nuevo
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ValidationResultModal;