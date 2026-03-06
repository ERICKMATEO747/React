import React, { useRef, useEffect, useState, useCallback } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';

const QRScanner = ({ mode, onDetected, onError, isActive }) => {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [hasPermission, setHasPermission] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanned, setLastScanned] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const codeReaderRef = useRef(null);

  const messages = {
    visit: "Escaneando automáticamente… coloca el código dentro del marco",
    reward: "Escanea el código del cupón para redimirlo"
  };

  // Debounce para evitar lecturas dobles
  const debounceDetection = useCallback((value) => {
    if (value === lastScanned) return;
    setLastScanned(value);
    
    // Animación de éxito
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 1000);
    
    // Callback con delay para mostrar animación
    setTimeout(() => {
      onDetected(value);
    }, 500);
  }, [lastScanned, onDetected]);

  const checkCameraPermission = async () => {
    try {
      const result = await navigator.permissions.query({ name: 'camera' });
      setHasPermission(result.state === 'granted');
      return result.state === 'granted';
    } catch (err) {
      // Fallback: intentar acceder directamente
      return true;
    }
  };

  const startCamera = async () => {
    try {
      const hasAccess = await checkCameraPermission();
      if (!hasAccess) {
        setHasPermission(false);
        onError('Permisos de cámara denegados');
        return;
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      setStream(mediaStream);
      setHasPermission(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        
        // Esperar a que el video esté listo antes de iniciar escaneo
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().then(() => {
            // Delay adicional para asegurar que el video se muestre
            setTimeout(() => {
              if (isActive) {
                startScanning(mediaStream);
              }
            }, 500);
          }).catch(err => console.log('Play error:', err));
        };
      }
    } catch (err) {
      setHasPermission(false);
      if (err.name === 'NotAllowedError') {
        onError('Permisos de cámara denegados. Usa el modo manual.');
      } else {
        onError('No se pudo acceder a la cámara');
      }
    }
  };

  const stopCamera = () => {
    console.log('🛑 Stopping camera...');
    setIsScanning(false);
    
    // Detener el codeReader primero
    if (codeReaderRef.current) {
      try {
        if (typeof codeReaderRef.current.reset === 'function') {
          codeReaderRef.current.reset();
        }
      } catch (err) {
        console.warn('Error resetting code reader:', err);
      }
      codeReaderRef.current = null;
    }
    
    // Detener el video
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
    
    // Detener el stream al final
    if (stream) {
      stream.getTracks().forEach(track => {
        if (track.readyState === 'live') {
          track.stop();
        }
      });
      setStream(null);
    }
    
    setLastScanned('');
    setShowSuccess(false);
    console.log('✅ Camera stopped');
  };

  const startScanning = async (currentStream = stream) => {
    if (!videoRef.current || !currentStream || isScanning || !isActive) {
      console.log('⚠️ Cannot start scanning - conditions not met');
      return;
    }
    
    console.log('🚀 Starting QR scanning...');
    
    try {
      // Verificar que el video esté reproduciendo
      if (videoRef.current.readyState < 2) {
        console.log('⚠️ Video not ready, waiting...');
        await new Promise((resolve) => {
          const checkReady = () => {
            if (videoRef.current.readyState >= 2) {
              resolve();
            } else {
              setTimeout(checkReady, 100);
            }
          };
          checkReady();
        });
      }
      
      setIsScanning(true);
      const codeReader = new BrowserMultiFormatReader();
      codeReaderRef.current = codeReader;
      
      codeReader.decodeFromVideoDevice(
        undefined,
        videoRef.current,
        (result, error) => {
          if (result && isScanning && isActive) {
            const qrValue = result.getText();
            console.log('📱 QR detected:', qrValue);
            if (qrValue && qrValue.trim()) {
              debounceDetection(qrValue.trim());
            }
          }
          // Los errores son normales cuando no hay QR en el frame
        }
      );
      
      console.log('✅ QR scanning started successfully');

    } catch (err) {
      console.error('❌ Error starting QR scanner:', err);
      setIsScanning(false);
      onError('Error al iniciar el escaneo');
    }
  };

  useEffect(() => {
    console.log('🔄 QRScanner effect - isActive:', isActive, 'hasStream:', !!stream);
    
    if (isActive && !stream) {
      const timer = setTimeout(() => {
        startCamera();
      }, 100);
      
      return () => {
        clearTimeout(timer);
        stopCamera();
      };
    } else if (!isActive && stream) {
      stopCamera();
    }

    return () => {
      if (stream) {
        stopCamera();
      }
    };
  }, [isActive]);

  if (!isActive) return null;

  if (hasPermission === false) {
    return (
      <div className="relative bg-slate-100 rounded-2xl p-8 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">📷</span>
        </div>
        <h3 className="font-bold text-slate-800 mb-2">Cámara no disponible</h3>
        <p className="text-slate-600 text-sm mb-4">
          No se pudo acceder a la cámara. Verifica los permisos o usa el modo manual.
        </p>
        <button
          onClick={() => onError('camera_denied')}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl font-medium transition-colors"
        >
          Usar Modo Manual
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Video Container */}
      <div className="relative bg-black rounded-2xl overflow-hidden" style={{ aspectRatio: '4/3' }}>
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          playsInline
          muted
          autoPlay
        />
        
        {/* Scanning Frame */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`relative w-48 h-48 transition-all duration-300 ${showSuccess ? 'scale-110' : ''}`}>
            {/* Corner indicators */}
            <div className={`absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 rounded-tl-2xl transition-colors duration-300 ${
              showSuccess ? 'border-green-400 shadow-lg shadow-green-400/50' : 'border-blue-400 shadow-lg shadow-blue-400/30'
            }`}></div>
            <div className={`absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 rounded-tr-2xl transition-colors duration-300 ${
              showSuccess ? 'border-green-400 shadow-lg shadow-green-400/50' : 'border-blue-400 shadow-lg shadow-blue-400/30'
            }`}></div>
            <div className={`absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 rounded-bl-2xl transition-colors duration-300 ${
              showSuccess ? 'border-green-400 shadow-lg shadow-green-400/50' : 'border-blue-400 shadow-lg shadow-blue-400/30'
            }`}></div>
            <div className={`absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 rounded-br-2xl transition-colors duration-300 ${
              showSuccess ? 'border-green-400 shadow-lg shadow-green-400/50' : 'border-blue-400 shadow-lg shadow-blue-400/30'
            }`}></div>
            
            {/* Success overlay */}
            {showSuccess && (
              <div className="absolute inset-0 bg-green-400/20 rounded-2xl flex items-center justify-center animate-pulse">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-2xl">✓</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Success Flash */}
        {showSuccess && (
          <div className="absolute inset-0 bg-green-400/30 animate-ping"></div>
        )}
      </div>

      {/* Status and Info */}
      <div className="mt-4 text-center">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <div className={`w-2 h-2 rounded-full transition-colors ${
            isScanning ? 'bg-green-500 animate-pulse' : (stream ? 'bg-yellow-500 animate-pulse' : 'bg-slate-400')
          }`}></div>
          <p className={`text-sm font-medium transition-colors ${
            isScanning ? 'text-green-600' : (stream ? 'text-yellow-600' : 'text-slate-600')
          }`}>
            {isScanning ? 'Cámara activa' : (stream ? 'Preparando escaneo...' : 'Iniciando cámara...')}
          </p>
        </div>
        
        <p className="text-slate-600 text-sm">
          {messages[mode]}
        </p>
      </div>
    </div>
  );
};

export default QRScanner;