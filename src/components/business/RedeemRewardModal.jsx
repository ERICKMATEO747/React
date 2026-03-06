import React, { useState } from 'react';
import { businessService } from '../../shared/services/businessApi';
import { getStoredAuth } from '../../shared/utils/auth';
import QRScanner from './QRScanner';

const RedeemRewardModal = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState('manual'); // 'manual' | 'qr'
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const { businessId } = getStoredAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      let response;
      if (mode === 'qr') {
        // Validar QR token
        response = await businessService.validateQRReward(couponCode, businessId);
        if (response.data.success) {
          // Si es válido, redimir automáticamente
          const redeemResponse = await businessService.redeemReward(response.data.data.coupon_code);
          setResult(redeemResponse.data);
        } else {
          setError(response.data.message || 'QR inválido');
        }
      } else {
        // Redimir directamente con código
        response = await businessService.redeemReward(couponCode);
        setResult(response.data);
      }
      setCouponCode('');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al redimir premio');
    } finally {
      setLoading(false);
    }
  };

  const handleQRDetected = async (qrData) => {
    setCouponCode(qrData);
    setLoading(true);
    setError('');
    setResult(null);

    try {
      // Validar QR token
      const validateResponse = await businessService.validateQRReward(qrData, businessId);
      if (validateResponse.data.success) {
        // Si es válido, redimir automáticamente
        const redeemResponse = await businessService.redeemReward(validateResponse.data.data.coupon_code);
        setResult(redeemResponse.data);
      } else {
        setError(validateResponse.data.message || 'QR inválido');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al procesar QR');
    } finally {
      setLoading(false);
    }
  };

  const handleQRError = (errorMsg) => {
    if (errorMsg === 'camera_denied') {
      setMode('manual');
    } else {
      setError(errorMsg);
    }
  };

  const handleClose = () => {
    setCouponCode('');
    setError('');
    setResult(null);
    setMode('manual'); // Esto desactiva la cámara
    setTimeout(() => {
      onClose();
    }, 100); // Pequeño delay para asegurar que la cámara se cierre
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-slate-800">Redimir Premio</h3>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="flex mb-4 bg-slate-100 rounded-xl p-1">
          <button
            type="button"
            onClick={() => {
              setMode('manual');
              setError('');
              setResult(null);
              setCouponCode('');
            }}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
              mode === 'manual'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            Manual
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('qr');
              setError('');
              setResult(null);
            }}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
              mode === 'qr'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            Escanear QR
          </button>
        </div>

        {mode === 'qr' ? (
          <div className="mb-4">
            <QRScanner 
              mode="reward"
              onDetected={handleQRDetected}
              onError={handleQRError}
              isActive={mode === 'qr'}
            />
            {couponCode && (
              <div className="mt-3 p-3 bg-orange-50 rounded-xl">
                <p className="text-orange-800 text-sm font-medium">QR Detectado:</p>
                <p className="text-orange-600 text-xs font-mono break-all">{couponCode}</p>
              </div>
            )}
            
            <div className="flex justify-center mt-4">
              <button
                type="button"
                onClick={() => {
                  setMode('manual');
                  setError('');
                  setResult(null);
                  setCouponCode('');
                }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl font-medium transition-colors"
              >
                Usar Ingreso Manual
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Código del Cupón
              </label>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Ingresa el código del cupón"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {result && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl">🎉</span>
                </div>
                <h4 className="font-bold text-green-800 mb-2">¡Premio Redimido!</h4>
                <p className="text-green-600 text-sm mb-3">{result.message}</p>
                {result.reward && (
                  <div className="bg-white rounded-xl p-3 border border-green-200">
                    <p className="font-semibold text-slate-800">{result.reward.name}</p>
                    <p className="text-slate-600 text-sm">{result.reward.description}</p>
                  </div>
                )}
              </div>
            </div>
          )}

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 px-4 rounded-xl font-semibold transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading || !couponCode.trim()}
                className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Redimiendo...' : 'Redimir'}
              </button>
            </div>
          </form>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {result && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">🎉</span>
              </div>
              <h4 className="font-bold text-green-800 mb-2">¡Premio Redimido!</h4>
              <p className="text-green-600 text-sm mb-3">{result.message}</p>
              {result.reward && (
                <div className="bg-white rounded-xl p-3 border border-green-200">
                  <p className="font-semibold text-slate-800">{result.reward.name}</p>
                  <p className="text-slate-600 text-sm">{result.reward.description}</p>
                </div>
              )}
            </div>
          </div>
        )}


      </div>
    </div>
  );
};

export default RedeemRewardModal;