import React, { useState, useRef, useEffect } from 'react';
import { useBusinessService } from '../../shared/services/businessApi';
import { getStoredAuth } from '../../shared/utils/auth';
import QRResultNotification from '../QRResultNotification';

// Importar dinámicamente la librería QR solo cuando sea necesario
let QrScanner = null;
const loadQrScanner = async () => {
  if (!QrScanner) {
    const module = await import('qr-scanner');
    QrScanner = module.default;
  }
  return QrScanner;
};

const QRScannerModal = ({ isOpen, onClose, mode, onResult }) => {
  const [activeTab, setActiveTab] = useState('qr');
  const [manualCode, setManualCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  
  const { validateQR } = useBusinessService();

  const qrScannerRef = useRef(null);
  const videoRef = useRef(null);
  const isProcessingRef = useRef(false);
  const cleanupTimeoutRef = useRef(null);

  const { businessId } = getStoredAuth();

  // Función para reproducir sonido de confirmación
  const playBeepSound = () => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
  };

  // Limpieza completa de recursos de cámara
  const forceCleanup = () => {
    console.log('🧽 FORCE cleanup all camera resources...');
    
    // Limpiar timeout si existe
    if (cleanupTimeoutRef.current) {
      clearTimeout(cleanupTimeoutRef.current);
      cleanupTimeoutRef.current = null;
    }
    
    // Limpiar todos los videos de la página
    const allVideos = document.querySelectorAll('video');
    allVideos.forEach((video, index) => {
      if (video.srcObject) {
        const stream = video.srcObject;
        video.pause();
        video.srcObject = null;
        video.removeAttribute('src');
        video.load();
        
        // Detener todos los tracks del stream
        if (stream && stream.getTracks) {
          stream.getTracks().forEach(track => {
            if (track.readyState === 'live') {
              track.stop();
              console.log(`🚫 Stopped track from video ${index}`);
            }
          });
        }
      }
    });
    
    console.log('✅ Force cleanup completed');
  };

  // Detectar navegador para compatibilidad
  const getBrowserInfo = () => {
    const ua = navigator.userAgent;
    return {
      isChrome: /Chrome/.test(ua) && !/Edge/.test(ua),
      isFirefox: /Firefox/.test(ua),
      isSafari: /Safari/.test(ua) && !/Chrome/.test(ua),
      isEdge: /Edge/.test(ua) || /Edg/.test(ua),
      isBrave: navigator.brave !== undefined
    };
  };



  const stopScanner = () => {
    console.log('🛑 Stopping QR scanner...');
    
    setIsScanning(false);
    isProcessingRef.current = false;

    // 1. Detener QR Scanner si existe
    if (qrScannerRef.current) {
      try {
        qrScannerRef.current.stop();
        qrScannerRef.current.destroy();
        console.log('✅ QR Scanner stopped and destroyed');
      } catch (err) {
        console.warn('Error stopping QR scanner:', err);
      }
      qrScannerRef.current = null;
    }

    // 2. Forzar limpieza completa
    forceCleanup();
    
    // 3. Limpieza adicional con delay
    cleanupTimeoutRef.current = setTimeout(() => {
      forceCleanup();
      console.log('✅ Scanner stopped - camera should be OFF');
    }, 200);
  };

  const startScanner = async () => {
    if (isScanning || isProcessingRef.current) {
      console.log('⚠️ Scanner already active, skipping start');
      return;
    }

    console.log('🚀 Starting QR scanner...');
    
    try {
      // Cargar la librería QR Scanner
      const QrScannerClass = await loadQrScanner();
      
      if (!videoRef.current) {
        throw new Error('Video element not available');
      }

      // Crear nueva instancia del scanner
      qrScannerRef.current = new QrScannerClass(
        videoRef.current,
        (result) => {
          console.log('📱 QR detected:', result.data);
          if (!isProcessingRef.current) {
            playBeepSound();
            isProcessingRef.current = true;
            processQRCode(result.data);
          }
        },
        {
          returnDetailedScanResult: true,
          highlightScanRegion: true,
          highlightCodeOutline: true,
          preferredCamera: 'environment'
        }
      );

      // Iniciar el scanner
      await qrScannerRef.current.start();
      setIsScanning(true);
      
      console.log('✅ QR Scanner started successfully');

    } catch (err) {
      console.error('❌ Scanner start error:', err);
      setIsScanning(false);
      
      // Los errores de cámara se manejan silenciosamente
      // El usuario puede usar el modo manual si hay problemas
    }
  };

  const processQRCode = async (qrValue) => {
    console.log('🔄 Processing QR:', qrValue);
    setLoading(true);

    try {
      let response;
      
      if (mode === 'visit') {
        response = await validateQR({ qr_token: qrValue });
      } else if (mode === 'redeem') {
        response = await validateQR({ qr_token: qrValue });
      }

      console.log('✅ QR processed successfully:', response.data);
      
      // Cerrar modal inmediatamente y mostrar notificación
      handleClose();
      
      const successMessage = mode === 'visit' 
        ? 'QR leído correctamente – visita registrada'
        : 'QR leído correctamente – redención exitosa';
      
      onResult?.({ 
        type: 'success', 
        message: successMessage,
        data: response.data 
      });
      
    } catch (err) {
      console.error('❌ QR processing error:', err);
      
      // Cerrar modal inmediatamente y mostrar notificación de error
      handleClose();
      
      onResult?.({ 
        type: 'error', 
        message: 'No se pudo procesar el QR, intenta nuevamente',
        error: err.response?.data?.error || err.response?.data?.message || err.message
      });
    } finally {
      setLoading(false);
      isProcessingRef.current = false;
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualCode.trim() || loading) return;

    setLoading(true);

    try {
      let response;
      
      if (mode === 'visit') {
        response = await validateQR({ qr_token: manualCode });
      } else if (mode === 'redeem') {
        response = await validateQR({ qr_token: manualCode });
      }

      // Cerrar modal inmediatamente y mostrar notificación
      handleClose();
      
      const successMessage = mode === 'visit' 
        ? 'Código procesado correctamente – visita registrada'
        : 'Código procesado correctamente – redención exitosa';
      
      onResult?.({ 
        type: 'success', 
        message: successMessage,
        data: response.data 
      });
      
    } catch (err) {
      // Cerrar modal inmediatamente y mostrar notificación de error
      handleClose();
      
      onResult?.({ 
        type: 'error', 
        message: 'No se pudo procesar el código, intenta nuevamente',
        error: err.response?.data?.error || err.response?.data?.message || err.message
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    if (tab === activeTab) return;
    
    console.log('🔄 Tab change:', activeTab, '→', tab);
    
    // SIEMPRE detener al cambiar de tab QR
    if (activeTab === 'qr' && (qrScannerRef.current || isScanning)) {
      console.log('🚫 FORCING scanner stop on tab change');
      stopScanner();
    }
    
    setActiveTab(tab);
    setLoading(false);
    isProcessingRef.current = false;
  };

  const handleClose = () => {
    console.log('🚪 FORCING scanner stop on modal close');
    if (qrScannerRef.current || isScanning) {
      stopScanner();
    }
    setActiveTab('qr');
    setManualCode('');
    setLoading(false);
    isProcessingRef.current = false;
    onClose();
  };

  useEffect(() => {
    console.log('🔄 Effect triggered - isOpen:', isOpen, 'activeTab:', activeTab);
    
    // Iniciar automáticamente cuando se abre el tab QR
    if (isOpen && activeTab === 'qr' && !isScanning && !qrScannerRef.current) {
      const timer = setTimeout(() => {
        startScanner();
      }, 300);
      
      return () => {
        clearTimeout(timer);
        if (qrScannerRef.current || isScanning) {
          stopScanner();
        }
      };
    } else if (!isOpen || activeTab !== 'qr') {
      // Limpiar cuando no esté en tab QR o modal cerrado
      if (qrScannerRef.current || isScanning) {
        console.log('🧽 Cleaning up scanner resources...');
        stopScanner();
      }
    }
  }, [isOpen, activeTab]);

  useEffect(() => {
    return () => {
      // SIEMPRE limpiar al desmontar
      console.log('🗑️ Component unmounting - forcing cleanup');
      if (qrScannerRef.current || isScanning) {
        stopScanner();
      }
    };
  }, []);

  if (!isOpen) return null;

  const titles = {
    visit: 'Registrar Visita',
    redeem: 'Redimir Premio'
  };

  const placeholders = {
    visit: 'Ingresa código QR o teléfono',
    redeem: 'Ingresa código del cupón'
  };

  return (
    <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 transition-all duration-300 ${
      isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
    }`}>
      <div className={`bg-white rounded-2xl w-full max-w-md shadow-2xl transition-all duration-300 ${
        isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h3 className="text-xl font-bold text-slate-800">{titles[mode]}</h3>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Tabs */}
        <div className="flex bg-slate-100 m-4 rounded-xl p-1">
          <button
            onClick={() => handleTabChange('qr')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
              activeTab === 'qr'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            Escanear QR
          </button>
          <button
            onClick={() => handleTabChange('manual')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
              activeTab === 'manual'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            Ingreso Manual
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {activeTab === 'qr' ? (
            <div className="space-y-4">
              {/* Camera Container */}
              <div className="relative bg-black rounded-2xl overflow-hidden" style={{ aspectRatio: '4/3' }}>
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover transition-opacity duration-300"
                  playsInline
                  muted
                />
                
                {/* Processing Overlay */}
                {loading && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center transition-opacity duration-300">
                    <div className="bg-white rounded-2xl p-4 flex items-center space-x-3 shadow-xl">
                      <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-slate-800 font-medium">Procesando...</span>
                    </div>
                  </div>
                )}
                
                {/* Scanning Frame */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-64 h-64">
                    {/* Corner indicators */}
                    <div className={`absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 rounded-tl-2xl shadow-lg transition-all duration-300 ${
                      loading ? 'border-orange-400 shadow-orange-400/30' :
                      isScanning ? 'border-blue-400 shadow-blue-400/30' : 'border-slate-400 shadow-slate-400/20'
                    }`}></div>
                    <div className={`absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 rounded-tr-2xl shadow-lg transition-all duration-300 ${
                      loading ? 'border-orange-400 shadow-orange-400/30' :
                      isScanning ? 'border-blue-400 shadow-blue-400/30' : 'border-slate-400 shadow-slate-400/20'
                    }`}></div>
                    <div className={`absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 rounded-bl-2xl shadow-lg transition-all duration-300 ${
                      loading ? 'border-orange-400 shadow-orange-400/30' :
                      isScanning ? 'border-blue-400 shadow-blue-400/30' : 'border-slate-400 shadow-slate-400/20'
                    }`}></div>
                    <div className={`absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 rounded-br-2xl shadow-lg transition-all duration-300 ${
                      loading ? 'border-orange-400 shadow-orange-400/30' :
                      isScanning ? 'border-blue-400 shadow-blue-400/30' : 'border-slate-400 shadow-slate-400/20'
                    }`}></div>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="text-center">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <div className={`w-2 h-2 rounded-full transition-colors ${
                    loading ? 'bg-orange-500 animate-pulse' :
                    isScanning ? 'bg-green-500 animate-pulse' : 'bg-slate-400'
                  }`}></div>
                  <p className={`text-sm font-medium transition-colors ${
                    loading ? 'text-orange-600' :
                    isScanning ? 'text-green-600' : 'text-slate-600'
                  }`}>
                    {loading ? 'Procesando...' :
                     isScanning ? 'Escaneando...' : 'Iniciando cámara...'}
                  </p>
                </div>
                <p className="text-slate-600 text-sm">
                  {loading ? 'Validando código QR' : 'Coloca el código QR dentro del marco'}
                </p>
              </div>

              {/* Switch to Manual Button */}
              {!loading && (
                <div className="flex justify-center">
                  <button
                    onClick={() => handleTabChange('manual')}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl font-medium transition-colors"
                  >
                    Usar Ingreso Manual
                  </button>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Código
                </label>
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder={placeholders[mode]}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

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
                  disabled={loading || !manualCode.trim()}
                  className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 ${
                    mode === 'visit'
                      ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
                      : 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white'
                  }`}
                >
                  {loading && (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  )}
                  <span>{loading ? 'Procesando...' : (mode === 'visit' ? 'Registrar' : 'Redimir')}</span>
                </button>
              </div>
            </form>
          )}


        </div>
      </div>
    </div>
  );
};

export default QRScannerModal;