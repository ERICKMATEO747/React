import React, { useState } from 'react';
import { businessService } from '../../shared/services/businessApi';
import QRScanner from './QRScanner';

const RegisterVisitModal = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState('manual'); // 'manual' | 'qr'
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await businessService.validateQR({ qr_code: code });
      setResult(response.data);
      setCode('');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar visita');
    } finally {
      setLoading(false);
    }
  };

  const handleQRDetected = async (qrData) => {
    setCode(qrData);
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await businessService.validateQR({ qr_code: qrData });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar visita');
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
    setCode('');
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
          <h3 className="text-xl font-bold text-slate-800">Registrar Visita</h3>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="flex mb-4 bg-slate-100 rounded-xl p-1">
          <button
            onClick={() => {
              setMode('manual');
              setError('');
              setResult(null);
              setCode('');
            }}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
              mode === 'manual'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            Manual
          </button>
          <button
            onClick={() => {
              setMode('qr');
              setError('');
              setResult(null);
            }}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
              mode === 'qr'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            Escanear QR
          </button>
        </div>

        {mode === 'qr' ? (
          <div className="mb-4">
            <QRScanner 
              mode="visit"
              onDetected={handleQRDetected}
              onError={handleQRError}
              isActive={mode === 'qr'}
            />
            {code && (
              <div className="mt-3 p-3 bg-blue-50 rounded-xl">
                <p className="text-blue-800 text-sm font-medium">QR Detectado:</p>
                <p className="text-blue-600 text-xs font-mono break-all">{code}</p>
              </div>
            )}
            
            <div className="flex justify-center mt-4">
              <button
                type="button"
                onClick={() => {
                  setMode('manual');
                  setError('');
                  setResult(null);
                  setCode('');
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
                Teléfono o Código
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ingresa teléfono o código"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {result && (
            <div className={`rounded-xl p-4 ${result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <p className={`font-medium ${result.success ? 'text-green-700' : 'text-red-700'}`}>
                {result.message}
              </p>
              {result.success && result.user_progress && (
                <div className="mt-2 text-sm text-green-600">
                  Ronda {result.user_progress.current_round} - 
                  {result.user_progress.progress_in_round}/{result.user_progress.max_visits_per_round} visitas
                  {result.user_progress.reward_generated && (
                    <p className="font-bold text-orange-600 mt-1">¡Premio generado! 🎁</p>
                  )}
                </div>
              )}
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
                disabled={loading || !code.trim()}
                className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Registrando...' : 'Registrar'}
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
          <div className={`rounded-xl p-4 mb-4 ${result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
            <p className={`font-medium ${result.success ? 'text-green-700' : 'text-red-700'}`}>
              {result.message}
            </p>
            {result.success && result.user_progress && (
              <div className="mt-2 text-sm text-green-600">
                Ronda {result.user_progress.current_round} - 
                {result.user_progress.progress_in_round}/{result.user_progress.max_visits_per_round} visitas
                {result.user_progress.reward_generated && (
                  <p className="font-bold text-orange-600 mt-1">¡Premio generado! 🎁</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RegisterVisitModal;