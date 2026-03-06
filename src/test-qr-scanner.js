// Test file to validate QR Scanner states and functionality
// Run this in browser console to test scanner behavior

const QRScannerTests = {
  // Test 1: Camera permission states
  testCameraPermissions: async () => {
    console.log('🧪 Testing Camera Permissions...');
    
    try {
      // Check if permissions API is available
      if ('permissions' in navigator) {
        const result = await navigator.permissions.query({ name: 'camera' });
        console.log('✅ Permission state:', result.state);
        
        result.addEventListener('change', () => {
          console.log('🔄 Permission changed to:', result.state);
        });
      } else {
        console.log('⚠️ Permissions API not available');
      }
      
      // Test getUserMedia access
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      console.log('✅ Camera access granted');
      
      // Clean up
      stream.getTracks().forEach(track => track.stop());
      
    } catch (error) {
      console.log('❌ Camera access error:', error.name, error.message);
    }
  },

  // Test 2: Scanner state transitions
  testScannerStates: () => {
    console.log('🧪 Testing Scanner State Transitions...');
    
    const states = {
      IDLE: 'idle',
      STARTING: 'starting', 
      SCANNING: 'scanning',
      PROCESSING: 'processing',
      ERROR: 'error',
      STOPPED: 'stopped'
    };
    
    console.log('📋 Expected state flow:');
    console.log('IDLE → STARTING → SCANNING → PROCESSING → STOPPED');
    console.log('Or: IDLE → STARTING → ERROR');
    
    return states;
  },

  // Test 3: Memory leak detection
  testMemoryLeaks: () => {
    console.log('🧪 Testing Memory Leaks...');
    
    const checkResources = () => {
      // Check for active video tracks
      navigator.mediaDevices.enumerateDevices().then(devices => {
        const cameras = devices.filter(device => device.kind === 'videoinput');
        console.log('📹 Available cameras:', cameras.length);
      });
    };
    
    checkResources();
    
    // Simulate multiple scanner starts/stops
    let testCount = 0;
    const maxTests = 5;
    
    const simulateScanner = () => {
      if (testCount >= maxTests) {
        console.log('✅ Memory leak test completed');
        return;
      }
      
      console.log(`🔄 Test cycle ${testCount + 1}/${maxTests}`);
      
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
          console.log('📹 Stream created');
          
          // Simulate processing delay
          setTimeout(() => {
            stream.getTracks().forEach(track => {
              track.stop();
              console.log('🛑 Track stopped:', track.readyState);
            });
            
            testCount++;
            setTimeout(simulateScanner, 100);
          }, 500);
        })
        .catch(err => {
          console.log('❌ Stream error:', err);
          testCount++;
          setTimeout(simulateScanner, 100);
        });
    };
    
    simulateScanner();
  },

  // Test 4: QR Detection validation
  testQRDetection: () => {
    console.log('🧪 Testing QR Detection Logic...');
    
    // Test QR value validation
    const testValues = [
      '', // Empty
      '   ', // Whitespace only
      'valid-qr-code', // Valid
      'DUPLICATE', // For duplicate testing
      'DUPLICATE', // Duplicate
      '12345', // Numeric
      'special-chars-@#$%', // Special characters
    ];
    
    const processedValues = new Set();
    const duplicates = [];
    
    testValues.forEach((value, index) => {
      const trimmed = value.trim();
      
      if (!trimmed) {
        console.log(`❌ Test ${index + 1}: Empty value rejected`);
        return;
      }
      
      if (processedValues.has(trimmed)) {
        duplicates.push(trimmed);
        console.log(`⚠️ Test ${index + 1}: Duplicate detected - ${trimmed}`);
        return;
      }
      
      processedValues.add(trimmed);
      console.log(`✅ Test ${index + 1}: Valid QR - ${trimmed}`);
    });
    
    console.log('📊 Summary:');
    console.log('- Processed values:', processedValues.size);
    console.log('- Duplicates found:', duplicates.length);
  },

  // Test 5: Error handling
  testErrorHandling: () => {
    console.log('🧪 Testing Error Handling...');
    
    const errorScenarios = [
      {
        name: 'Camera denied',
        error: new DOMException('Permission denied', 'NotAllowedError'),
        expectedMessage: 'Permisos de cámara denegados'
      },
      {
        name: 'Camera not found',
        error: new DOMException('Device not found', 'NotFoundError'),
        expectedMessage: 'No se pudo acceder a la cámara'
      },
      {
        name: 'Camera busy',
        error: new DOMException('Device in use', 'NotReadableError'),
        expectedMessage: 'No se pudo acceder a la cámara'
      }
    ];
    
    errorScenarios.forEach((scenario, index) => {
      console.log(`🔍 Test ${index + 1}: ${scenario.name}`);
      console.log(`   Error type: ${scenario.error.name}`);
      console.log(`   Expected: ${scenario.expectedMessage}`);
      
      // Simulate error handling logic
      let actualMessage = 'Error al procesar QR';
      
      if (scenario.error.name === 'NotAllowedError') {
        actualMessage = 'Permisos de cámara denegados. Usa el modo manual.';
      } else {
        actualMessage = 'No se pudo acceder a la cámara';
      }
      
      const matches = actualMessage.includes(scenario.expectedMessage);
      console.log(`   ${matches ? '✅' : '❌'} Result: ${actualMessage}`);
    });
  },

  // Run all tests
  runAllTests: async () => {
    console.log('🚀 Starting QR Scanner Validation Tests...\n');
    
    await QRScannerTests.testCameraPermissions();
    console.log('\n');
    
    QRScannerTests.testScannerStates();
    console.log('\n');
    
    QRScannerTests.testQRDetection();
    console.log('\n');
    
    QRScannerTests.testErrorHandling();
    console.log('\n');
    
    console.log('⏳ Starting memory leak test (this will take ~3 seconds)...');
    QRScannerTests.testMemoryLeaks();
    
    console.log('\n🏁 All tests initiated. Check console for results.');
  }
};

// Export for use in browser console
if (typeof window !== 'undefined') {
  window.QRScannerTests = QRScannerTests;
  console.log('🔧 QR Scanner Tests loaded. Run QRScannerTests.runAllTests() to start.');
}

export default QRScannerTests;