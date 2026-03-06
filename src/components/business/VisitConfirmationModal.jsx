import React from 'react';

const VisitConfirmationModal = ({ isOpen, onClose, visitData, onConfirm }) => {
  if (!isOpen || !visitData) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'Primera visita';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl transform transition-all duration-300 scale-100">
        {/* Header */}
        <div className="p-6 text-center border-b border-slate-100">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✅</span>
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Confirmar Registro de Visita</h3>
          <p className="text-slate-600 text-sm">Verifica los datos del cliente antes de confirmar</p>
        </div>

        {/* Customer Data */}
        <div className="p-6 space-y-4">
          <div className="bg-slate-50 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 text-sm font-medium">Cliente:</span>
              <span className="font-semibold text-slate-800">{visitData.customer_name || visitData.name}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-slate-600 text-sm font-medium">Teléfono:</span>
              <span className="font-semibold text-slate-800">{visitData.customer_phone || visitData.phone}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-slate-600 text-sm font-medium">Municipio:</span>
              <span className="font-semibold text-slate-800">{visitData.customer_municipio || visitData.municipio}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-slate-600 text-sm font-medium">Última visita:</span>
              <span className="font-semibold text-slate-800">{formatDate(visitData.last_visit)}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-slate-600 text-sm font-medium">Visitas acumuladas:</span>
              <span className="font-semibold text-blue-600">{visitData.total_visits || 0}</span>
            </div>
          </div>

          {/* Additional Info */}
          {visitData.current_round && (
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-800 font-semibold">Ronda Actual: {visitData.current_round}</p>
                  <p className="text-blue-600 text-sm">Progreso: {visitData.round_progress}/{visitData.round_goal} visitas</p>
                </div>
                <div className="w-12 h-12 bg-blue-200 rounded-full flex items-center justify-center">
                  <span className="text-blue-700 font-bold">{visitData.round_progress + 1}</span>
                </div>
              </div>
              <div className="mt-3">
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500" 
                    style={{ width: `${((visitData.round_progress + 1) / visitData.round_goal) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-slate-100">
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 px-4 rounded-xl font-semibold transition-colors"
            >
              ✖ Cancelar
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 px-4 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl"
            >
              ✔ Confirmar Visita
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisitConfirmationModal;