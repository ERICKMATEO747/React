import React from 'react';

const RewardConfirmationModal = ({ isOpen, onClose, rewardData, onConfirm }) => {
  if (!isOpen || !rewardData) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'No disponible';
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
          <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🎁</span>
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Confirmar Redención de Premio</h3>
          <p className="text-slate-600 text-sm">Verifica los datos del cupón antes de redimir</p>
        </div>

        {/* Reward Data */}
        <div className="p-6 space-y-4">
          <div className="bg-slate-50 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 text-sm font-medium">Cliente:</span>
              <span className="font-semibold text-slate-800">{rewardData.customer_name || rewardData.user_name}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-slate-600 text-sm font-medium">Teléfono:</span>
              <span className="font-semibold text-slate-800">{rewardData.customer_phone || rewardData.phone}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-slate-600 text-sm font-medium">Cupón ID:</span>
              <span className="font-mono text-sm bg-slate-200 px-2 py-1 rounded">{rewardData.coupon_id || rewardData.id}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-slate-600 text-sm font-medium">Fecha de generación:</span>
              <span className="font-semibold text-slate-800">{formatDate(rewardData.created_at || rewardData.generated_at)}</span>
            </div>
          </div>

          {/* Prize Details */}
          <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-2xl p-4">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-12 h-12 bg-orange-200 rounded-full flex items-center justify-center">
                <span className="text-orange-700 text-xl">🏆</span>
              </div>
              <div>
                <h4 className="font-bold text-orange-800">{rewardData.reward_name || rewardData.prize_name || 'Premio'}</h4>
                <p className="text-orange-600 text-sm">{rewardData.reward_description || rewardData.description || 'Premio por completar ronda'}</p>
              </div>
            </div>
            
            {rewardData.conditions && (
              <div className="mt-3 p-3 bg-orange-200/50 rounded-xl">
                <p className="text-orange-800 text-sm font-medium mb-1">Condiciones:</p>
                <p className="text-orange-700 text-sm">{rewardData.conditions}</p>
              </div>
            )}
          </div>

          {/* Status */}
          <div className="flex items-center justify-center space-x-2 p-3 bg-green-50 rounded-xl">
            <span className="text-green-600">✅</span>
            <span className="text-green-800 font-medium text-sm">Cupón válido para redención</span>
          </div>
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
              className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-3 px-4 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl"
            >
              🎁 Redimir Premio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RewardConfirmationModal;