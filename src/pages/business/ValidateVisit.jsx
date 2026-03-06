import React, { useState } from 'react';
import { useBusinessService } from '../../shared/services/businessApi';
import CelebrationAnimation from '../../shared/components/CelebrationAnimation';
import ValidationResultModal from '../../components/ValidationResultModal';

const ValidateVisit = () => {
  const [qrCode, setQrCode] = useState('');
  const [result, setResult] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showModal, setShowModal] = useState(false);
  
  const { validateQR, isLoading: loading } = useBusinessService();

  const handleValidateQR = async () => {
    if (!qrCode.trim()) return;
    
    try {
      const response = await validateQR({ qr_code: qrCode });
      setResult(response.data);
      setShowModal(true);
      
      if (response.data.success) {
        setShowCelebration(true);
      }
    } catch (err) {
      const errorData = err.response?.data;
      setResult({
        success: false,
        error: errorData?.error || 'Error desconocido',
        message: errorData?.message || err.response?.data?.message || 'Error al validar QR'
      });
      setShowModal(true);
    }
  };

  return (
    <div>
      <div className="bg-gradient-to-br from-[#111a3b] to-[#1a2347] px-6 py-8">
        <h1 className="text-white font-bold text-2xl mb-2">Validar Visita</h1>
        <p className="text-blue-100 text-sm">Escanea o ingresa el código QR</p>
      </div>

      <div className="px-4 py-6">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 max-w-md mx-auto">
          <div className="mb-6">
            <label className="block text-slate-700 font-medium mb-2">Código QR</label>
            <input
              type="text"
              value={qrCode}
              onChange={(e) => setQrCode(e.target.value)}
              placeholder="Ingresa el código QR"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={handleValidateQR}
            disabled={loading || !qrCode.trim()}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50"
          >
            {loading ? 'Validando...' : 'Validar Visita'}
          </button>


        </div>
      </div>

      <ValidationResultModal 
        result={result}
        onClose={() => {
          setShowModal(false);
          setResult(null);
          setQrCode('');
        }}
      />

      <CelebrationAnimation 
        show={showCelebration}
        type="confetti"
        onComplete={() => setShowCelebration(false)}
      />
    </div>
  );
};

export default ValidateVisit;