// Test específico para Edge - Liberación de cámara
// Ejecutar en consola del navegador Edge

const EdgeCameraTest = {
  
  // Test básico de liberación de cámara
  testBasicRelease: async () => {
    console.log('🧪 Testing basic camera release in Edge...');
    
    try {
      // 1. Obtener stream
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      console.log('✅ Got camera stream');
      
      // 2. Crear elemento video
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();
      console.log('✅ Video element created and playing');
      
      // 3. Esperar 2 segundos
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 4. Detener de forma estándar
      stream.getTracks().forEach(track => {
        console.log(`🔴 Stopping track: ${track.kind} - ${track.readyState}`);
        track.stop();
        console.log(`⚫ Track after stop: ${track.readyState}`);
      });
      
      // 5. Limpiar video
      video.pause();
      video.srcObject = null;
      video.load();
      
      console.log('🔍 Standard release completed. Check if camera LED is OFF.');
      
    } catch (err) {
      console.error('❌ Test failed:', err);
    }
  },

  // Test con BrowserMultiFormatReader
  testWithZXing: async () => {
    console.log('🧪 Testing with BrowserMultiFormatReader...');
    
    try {
      const { BrowserMultiFormatReader } = await import('@zxing/browser');
      
      // 1. Crear reader
      const reader = new BrowserMultiFormatReader();
      console.log('✅ BrowserMultiFormatReader created');
      
      // 2. Obtener stream
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      console.log('✅ Got camera stream');
      
      // 3. Crear video
      const video = document.createElement('video');
      video.srcObject = stream;
      await video.play();
      console.log('✅ Video playing');
      
      // 4. Iniciar decode
      reader.decodeFromVideoDevice(null, video, (result, error) => {
        if (result) {
          console.log('📱 QR detected:', result.getText());
        }
      });
      console.log('✅ Decode started');
      
      // 5. Esperar 3 segundos
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // 6. Detener reader
      if (typeof reader.stopContinuousDecode === 'function') {
        reader.stopContinuousDecode();
        console.log('✅ stopContinuousDecode called');
      }
      if (typeof reader.reset === 'function') {
        reader.reset();
        console.log('✅ reset called');
      }
      
      // 7. Detener stream
      stream.getTracks().forEach(track => {
        console.log(`🔴 Stopping track: ${track.kind} - ${track.readyState}`);
        track.stop();
        console.log(`⚫ Track after stop: ${track.readyState}`);
      });
      
      // 8. Limpiar video
      video.pause();
      video.srcObject = null;
      video.load();
      
      console.log('🔍 ZXing test completed. Check if camera LED is OFF.');
      
    } catch (err) {
      console.error('❌ ZXing test failed:', err);
    }
  },

  // Test de liberación agresiva
  testAggressiveRelease: async () => {
    console.log('🧪 Testing aggressive camera release...');
    
    try {
      // 1. Obtener stream
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      console.log('✅ Got camera stream');
      
      // 2. Crear video
      const video = document.createElement('video');
      video.srcObject = stream;
      await video.play();
      console.log('✅ Video playing');
      
      // 3. Esperar 2 segundos
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 4. Liberación agresiva
      console.log('💥 Starting aggressive release...');
      
      // Detener tracks
      stream.getTracks().forEach(track => {
        track.enabled = false;
        track.stop();
        console.log(`🔴 Aggressively stopped: ${track.kind}`);
      });
      
      // Limpiar video agresivamente
      video.pause();
      video.srcObject = null;
      video.removeAttribute('src');
      video.load();
      
      // Crear stream dummy
      try {
        const dummyStream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1, height: 1 } 
        });
        dummyStream.getTracks().forEach(track => track.stop());
        console.log('✅ Dummy stream created and stopped');
      } catch (err) {
        console.log('⚠️ Dummy stream failed:', err.message);
      }
      
      // Forzar garbage collection
      if (window.gc) {
        window.gc();
        console.log('🗑️ Forced garbage collection');
      }
      
      console.log('🔍 Aggressive release completed. Check if camera LED is OFF.');
      
    } catch (err) {
      console.error('❌ Aggressive test failed:', err);
    }
  },

  // Test de enumeración de dispositivos
  testDeviceEnumeration: async () => {
    console.log('🧪 Testing device enumeration...');
    
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cameras = devices.filter(d => d.kind === 'videoinput');
      
      console.log('📷 Camera devices found:');
      cameras.forEach((camera, index) => {
        console.log(`  ${index}: ${camera.label || 'Unknown Camera'}`);
        console.log(`      ID: ${camera.deviceId}`);
        console.log(`      Group: ${camera.groupId}`);
      });
      
      console.log(`Total cameras: ${cameras.length}`);
      
    } catch (err) {
      console.error('❌ Device enumeration failed:', err);
    }
  },

  // Ejecutar todos los tests
  runAllTests: async () => {
    console.log('🚀 Starting Edge Camera Tests...\n');
    
    console.log('='.repeat(50));
    await EdgeCameraTest.testDeviceEnumeration();
    
    console.log('\n' + '='.repeat(50));
    await EdgeCameraTest.testBasicRelease();
    
    console.log('\n' + '='.repeat(50));
    console.log('⏳ Waiting 5 seconds before next test...');
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    await EdgeCameraTest.testWithZXing();
    
    console.log('\n' + '='.repeat(50));
    console.log('⏳ Waiting 5 seconds before final test...');
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    await EdgeCameraTest.testAggressiveRelease();
    
    console.log('\n' + '='.repeat(50));
    console.log('🏁 All tests completed!');
    console.log('Check if camera LED is OFF after each test.');
  }
};

// Exportar para uso en consola
if (typeof window !== 'undefined') {
  window.EdgeCameraTest = EdgeCameraTest;
  console.log('🔧 Edge Camera Test loaded.');
  console.log('Run EdgeCameraTest.runAllTests() to start all tests.');
  console.log('Or run individual tests:');
  console.log('- EdgeCameraTest.testBasicRelease()');
  console.log('- EdgeCameraTest.testWithZXing()');
  console.log('- EdgeCameraTest.testAggressiveRelease()');
}

export default EdgeCameraTest;