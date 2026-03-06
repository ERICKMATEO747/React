import React, { useState, useEffect } from 'react';

const MobileDebugLogger = () => {
  const [logs, setLogs] = useState([]);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Override console.log to capture logs
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;

    console.log = (...args) => {
      originalLog(...args);
      const message = args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
      ).join(' ');
      
      // Use setTimeout to avoid setState during render
      setTimeout(() => {
        setLogs(prev => [...prev.slice(-20), {
          type: 'log',
          message,
          timestamp: new Date().toLocaleTimeString()
        }]);
      }, 0);
    };

    console.error = (...args) => {
      originalError(...args);
      const message = args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
      ).join(' ');
      
      setTimeout(() => {
        setLogs(prev => [...prev.slice(-20), {
          type: 'error',
          message,
          timestamp: new Date().toLocaleTimeString()
        }]);
      }, 0);
    };

    console.warn = (...args) => {
      originalWarn(...args);
      const message = args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
      ).join(' ');
      
      setTimeout(() => {
        setLogs(prev => [...prev.slice(-20), {
          type: 'warn',
          message,
          timestamp: new Date().toLocaleTimeString()
        }]);
      }, 0);
    };

    return () => {
      console.log = originalLog;
      console.error = originalError;
      console.warn = originalWarn;
    };
  }, []);

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 left-4 bg-red-500 text-white p-2 rounded-full z-50 text-xs"
        style={{ fontSize: '10px' }}
      >
        DEBUG
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 z-50 p-4 overflow-auto">
      <div className="bg-white rounded-lg p-4 max-h-full overflow-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold">Debug Logs</h3>
          <div className="space-x-2">
            <button
              onClick={() => setLogs([])}
              className="bg-yellow-500 text-white px-2 py-1 rounded text-xs"
            >
              Clear
            </button>
            <button
              onClick={() => {
                localStorage.removeItem('flevo_notification_permission');
                localStorage.removeItem('flevo_notification_asked');
                localStorage.removeItem('flevo_notification_denied_time');
                console.log('🔄 Notification permissions reset');
                window.location.reload();
              }}
              className="bg-purple-500 text-white px-2 py-1 rounded text-xs"
            >
              Reset Notifications
            </button>
            <button
              onClick={() => setIsVisible(false)}
              className="bg-red-500 text-white px-2 py-1 rounded text-xs"
            >
              Close
            </button>
          </div>
        </div>
        
        <div className="space-y-2 text-xs">
          {logs.map((log, index) => (
            <div
              key={index}
              className={`p-2 rounded ${
                log.type === 'error' ? 'bg-red-100 text-red-800' :
                log.type === 'warn' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}
            >
              <div className="font-mono text-xs opacity-60">{log.timestamp}</div>
              <div className="whitespace-pre-wrap break-all">{log.message}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MobileDebugLogger;