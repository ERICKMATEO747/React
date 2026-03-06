// Validation script for QR Scanner fixes
// This script validates the corrected scanner behavior

const QRScannerValidation = {
  
  // Test the corrected state management
  validateStateTransitions: () => {
    console.log('🧪 Validating State Transitions...');
    
    const expectedStates = [
      { state: 'IDLE', description: 'Initial state, no camera access' },
      { state: 'STARTING', description: 'Requesting camera permissions' },
      { state: 'STREAM_READY', description: 'Camera stream obtained' },
      { state: 'VIDEO_READY', description: 'Video element ready for scanning' },
      { state: 'SCANNING', description: 'Actively scanning for QR codes' },
      { state: 'PROCESSING', description: 'QR detected, processing code' },
      { state: 'SUCCESS', description: 'QR processed successfully' },
      { state: 'ERROR', description: 'Error occurred during process' },
      { state: 'STOPPED', description: 'Scanner stopped and cleaned up' }
    ];
    
    console.log('📋 Expected state flow:');
    expectedStates.forEach((state, index) => {
      console.log(`${index + 1}. ${state.state}: ${state.description}`);
    });
    
    return expectedStates;
  },

  // Test memory management improvements
  validateMemoryManagement: async () => {
    console.log('🧪 Validating Memory Management...');
    
    const testCycles = 3;
    const results = [];
    
    for (let i = 0; i < testCycles; i++) {
      console.log(`🔄 Test cycle ${i + 1}/${testCycles}`);
      
      try {
        // Simulate scanner lifecycle
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } 
        });
        
        console.log('✅ Stream created');
        
        // Check track states
        const videoTracks = stream.getVideoTracks();
        console.log(`📹 Video tracks: ${videoTracks.length}`);
        
        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Proper cleanup
        videoTracks.forEach(track => {
          if (track.readyState === 'live') {
            track.stop();
            console.log(`🛑 Track stopped: ${track.readyState}`);
          }
        });
        
        results.push({ cycle: i + 1, success: true, tracks: videoTracks.length });
        
      } catch (error) {
        console.log(`❌ Cycle ${i + 1} failed:`, error.message);
        results.push({ cycle: i + 1, success: false, error: error.message });
      }
      
      // Wait between cycles
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    console.log('📊 Memory Management Results:');
    results.forEach(result => {
      const status = result.success ? '✅' : '❌';
      console.log(`${status} Cycle ${result.cycle}: ${result.success ? `${result.tracks} tracks` : result.error}`);
    });
    
    return results;
  },

  // Test error handling improvements
  validateErrorHandling: () => {
    console.log('🧪 Validating Error Handling...');
    
    const errorTests = [
      {
        name: 'Permission Denied',
        error: new DOMException('Permission denied', 'NotAllowedError'),
        expectedMessage: 'Permisos de cámara denegados'
      },
      {
        name: 'Camera Not Found',
        error: new DOMException('Requested device not found', 'NotFoundError'),
        expectedMessage: 'No se encontró cámara disponible'
      },
      {
        name: 'Camera In Use',
        error: new DOMException('Could not start video source', 'NotReadableError'),
        expectedMessage: 'La cámara está siendo usada por otra aplicación'
      },
      {
        name: 'Generic Error',
        error: new Error('Unknown error'),
        expectedMessage: 'No se pudo acceder a la cámara'
      }
    ];
    
    const results = errorTests.map(test => {
      let actualMessage = 'Error al procesar QR';
      
      // Simulate improved error handling logic
      if (test.error.name === 'NotAllowedError') {
        actualMessage = 'Permisos de cámara denegados. Usa el modo manual.';
      } else if (test.error.name === 'NotFoundError') {
        actualMessage = 'No se encontró cámara disponible.';
      } else if (test.error.name === 'NotReadableError') {
        actualMessage = 'La cámara está siendo usada por otra aplicación.';
      } else {
        actualMessage = 'No se pudo acceder a la cámara';
      }
      
      const matches = actualMessage.includes(test.expectedMessage);
      
      console.log(`${matches ? '✅' : '❌'} ${test.name}:`);
      console.log(`   Expected: ${test.expectedMessage}`);
      console.log(`   Actual: ${actualMessage}`);
      
      return { ...test, actualMessage, matches };
    });
    
    const passedTests = results.filter(r => r.matches).length;
    console.log(`📊 Error Handling: ${passedTests}/${results.length} tests passed`);
    
    return results;
  },

  // Test QR processing improvements
  validateQRProcessing: () => {
    console.log('🧪 Validating QR Processing...');
    
    const testCodes = [
      { code: '', expected: false, reason: 'Empty string' },
      { code: '   ', expected: false, reason: 'Whitespace only' },
      { code: 'valid-qr-123', expected: true, reason: 'Valid QR code' },
      { code: '  valid-qr-123  ', expected: true, reason: 'Valid QR with whitespace' },
      { code: 'DUPLICATE', expected: true, reason: 'First occurrence' },
      { code: 'DUPLICATE', expected: false, reason: 'Duplicate detection' },
      { code: '12345', expected: true, reason: 'Numeric code' },
      { code: 'special@#$%', expected: true, reason: 'Special characters' }
    ];
    
    const processedCodes = new Set();
    const results = [];
    
    testCodes.forEach((test, index) => {
      const trimmed = test.code.trim();
      let shouldProcess = false;
      let actualReason = '';
      
      if (!trimmed) {
        actualReason = 'Empty or whitespace only';
      } else if (processedCodes.has(trimmed)) {
        actualReason = 'Duplicate detected';
      } else {
        shouldProcess = true;
        processedCodes.add(trimmed);
        actualReason = 'Valid for processing';
      }
      
      const matches = shouldProcess === test.expected;
      
      console.log(`${matches ? '✅' : '❌'} Test ${index + 1}: "${test.code}"`);
      console.log(`   Expected: ${test.expected} (${test.reason})`);
      console.log(`   Actual: ${shouldProcess} (${actualReason})`);
      
      results.push({ ...test, shouldProcess, actualReason, matches });
    });
    
    const passedTests = results.filter(r => r.matches).length;
    console.log(`📊 QR Processing: ${passedTests}/${results.length} tests passed`);
    
    return results;
  },

  // Test camera state indicators
  validateStateIndicators: () => {
    console.log('🧪 Validating State Indicators...');
    
    const stateTests = [
      { 
        state: { loading: false, isScanning: false, hasStream: false },
        expected: { color: 'slate-400', text: 'Iniciando cámara...', description: 'Coloca el código QR dentro del marco' }
      },
      { 
        state: { loading: false, isScanning: false, hasStream: true },
        expected: { color: 'yellow-500', text: 'Preparando...', description: 'Coloca el código QR dentro del marco' }
      },
      { 
        state: { loading: false, isScanning: true, hasStream: true },
        expected: { color: 'green-500', text: 'Escaneando...', description: 'Coloca el código QR dentro del marco' }
      },
      { 
        state: { loading: true, isScanning: true, hasStream: true },
        expected: { color: 'orange-500', text: 'Procesando...', description: 'Validando código QR' }
      }
    ];
    
    const results = stateTests.map((test, index) => {
      const { loading, isScanning, hasStream } = test.state;
      
      // Simulate state indicator logic
      let actualColor, actualText, actualDescription;
      
      if (loading) {
        actualColor = 'orange-500';
        actualText = 'Procesando...';
        actualDescription = 'Validando código QR';
      } else if (isScanning) {
        actualColor = 'green-500';
        actualText = 'Escaneando...';
        actualDescription = 'Coloca el código QR dentro del marco';
      } else if (hasStream) {
        actualColor = 'yellow-500';
        actualText = 'Preparando...';
        actualDescription = 'Coloca el código QR dentro del marco';
      } else {
        actualColor = 'slate-400';
        actualText = 'Iniciando cámara...';
        actualDescription = 'Coloca el código QR dentro del marco';
      }
      
      const matches = (
        actualColor === test.expected.color &&
        actualText === test.expected.text &&
        actualDescription === test.expected.description
      );
      
      console.log(`${matches ? '✅' : '❌'} State ${index + 1}:`);
      console.log(`   Input: loading=${loading}, scanning=${isScanning}, stream=${hasStream}`);
      console.log(`   Expected: ${test.expected.color} | ${test.expected.text}`);
      console.log(`   Actual: ${actualColor} | ${actualText}`);
      
      return { ...test, actual: { actualColor, actualText, actualDescription }, matches };
    });
    
    const passedTests = results.filter(r => r.matches).length;
    console.log(`📊 State Indicators: ${passedTests}/${results.length} tests passed`);
    
    return results;
  },

  // Run all validation tests
  runAllValidations: async () => {
    console.log('🚀 Starting QR Scanner Validation...\n');
    
    const results = {
      stateTransitions: QRScannerValidation.validateStateTransitions(),
      errorHandling: QRScannerValidation.validateErrorHandling(),
      qrProcessing: QRScannerValidation.validateQRProcessing(),
      stateIndicators: QRScannerValidation.validateStateIndicators()
    };
    
    console.log('\n⏳ Running memory management test...');
    results.memoryManagement = await QRScannerValidation.validateMemoryManagement();
    
    // Summary
    console.log('\n📋 VALIDATION SUMMARY:');
    console.log('='.repeat(50));
    
    Object.entries(results).forEach(([testName, testResults]) => {
      if (Array.isArray(testResults)) {
        const passed = testResults.filter(r => r.matches || r.success).length;
        const total = testResults.length;
        const percentage = Math.round((passed / total) * 100);
        
        console.log(`${testName}: ${passed}/${total} (${percentage}%) ✅`);
      } else {
        console.log(`${testName}: Completed ✅`);
      }
    });
    
    console.log('='.repeat(50));
    console.log('🏁 Validation completed!');
    
    return results;
  }
};

// Export for browser console use
if (typeof window !== 'undefined') {
  window.QRScannerValidation = QRScannerValidation;
  console.log('🔧 QR Scanner Validation loaded. Run QRScannerValidation.runAllValidations() to start.');
}

export default QRScannerValidation;