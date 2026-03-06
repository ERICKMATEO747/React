import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import ModernHome from '../ModernHome';

// Mock de los hooks
jest.mock('../../shared/hooks/useBusinesses', () => ({
  useBusinesses: () => ({
    businesses: [],
    loading: false,
    error: null
  })
}));

jest.mock('../../shared/hooks/useVisits', () => ({
  useVisits: () => ({
    visits: [],
    totalVisits: 0,
    createVisit: jest.fn(),
    loading: false
  })
}));

jest.mock('../../shared/hooks/useMunicipalities', () => ({
  useMunicipalities: () => ({
    municipalities: [
      { id: 1, municipio: 'Bogotá' },
      { id: 2, municipio: 'Medellín' }
    ],
    loading: false
  })
}));

jest.mock('../../shared/hooks/useProfile', () => ({
  useProfile: () => ({
    profile: { id: 1, name: 'Test User' }
  })
}));

jest.mock('../../shared/hooks/useBusinessMenu', () => ({
  useBusinessMenu: () => ({
    menuItems: [],
    loading: false,
    error: null
  })
}));

// Mock del componente TemuLoadingTransition
jest.mock('../../components/TemuLoadingTransition', () => {
  const mockReact = require('react');
  return function MockTemuLoadingTransition({ onComplete }) {
    mockReact.useEffect(() => {
      const timer = setTimeout(() => {
        onComplete && onComplete();
      }, 100);
      return () => clearTimeout(timer);
    }, [onComplete]);
    
    return mockReact.createElement('div', { 'data-testid': 'temu-loading' }, 'Loading...');
  };
});

// Mock de navigator.permissions
const mockPermissions = {
  query: jest.fn()
};

// Mock de navigator.geolocation
const mockGeolocation = {
  getCurrentPosition: jest.fn()
};

describe('ModernHome Loading Behavior', () => {
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Setup navigator mocks
    Object.defineProperty(global.navigator, 'permissions', {
      value: mockPermissions,
      writable: true
    });
    
    Object.defineProperty(global.navigator, 'geolocation', {
      value: mockGeolocation,
      writable: true
    });
  });

  test('should show initial loading screen', async () => {
    render(<ModernHome user={{}} onLogout={() => {}} onProfile={() => {}} onShowHelp={() => {}} />);
    
    // Debe mostrar el loading inicial
    expect(screen.getByTestId('temu-loading')).toBeInTheDocument();
  });

  test('should show loading and then home content when no location permissions', async () => {
    // Mock permissions denied
    mockPermissions.query.mockResolvedValue({ state: 'denied' });
    
    render(<ModernHome user={{}} onLogout={() => {}} onProfile={() => {}} onShowHelp={() => {}} />);
    
    // Inicialmente debe mostrar loading
    expect(screen.getByTestId('temu-loading')).toBeInTheDocument();
    
    // Después del loading debe mostrar el contenido
    await waitFor(() => {
      expect(screen.queryByTestId('temu-loading')).not.toBeInTheDocument();
    }, { timeout: 3000 });
  });

  test('should wait for location when permissions are granted', async () => {
    // Mock permissions granted
    mockPermissions.query.mockResolvedValue({ state: 'granted' });
    
    // Mock successful geolocation
    mockGeolocation.getCurrentPosition.mockImplementation((success) => {
      setTimeout(() => {
        success({
          coords: {
            latitude: 4.7110,
            longitude: -74.0721
          }
        });
      }, 200);
    });
    
    // Mock fetch for reverse geocoding
    global.fetch = jest.fn().mockResolvedValue({
      json: () => Promise.resolve({
        city: 'Bogotá',
        locality: 'Bogotá',
        principalSubdivision: 'Bogotá'
      })
    });
    
    render(<ModernHome user={{}} onLogout={() => {}} onProfile={() => {}} onShowHelp={() => {}} />);
    
    // Debe mostrar loading inicial
    expect(screen.getByTestId('temu-loading')).toBeInTheDocument();
    
    // Debe esperar hasta resolver la ubicación
    await waitFor(() => {
      expect(screen.queryByTestId('temu-loading')).not.toBeInTheDocument();
    }, { timeout: 5000 });
    
    // Verificar que se llamó getCurrentPosition
    expect(mockGeolocation.getCurrentPosition).toHaveBeenCalled();
  });

  test('should handle geolocation error gracefully', async () => {
    // Mock permissions granted
    mockPermissions.query.mockResolvedValue({ state: 'granted' });
    
    // Mock geolocation error
    mockGeolocation.getCurrentPosition.mockImplementation((success, error) => {
      setTimeout(() => {
        error(new Error('Location access denied'));
      }, 200);
    });
    
    render(<ModernHome user={{}} onLogout={() => {}} onProfile={() => {}} onShowHelp={() => {}} />);
    
    // Debe mostrar loading inicial
    expect(screen.getByTestId('temu-loading')).toBeInTheDocument();
    
    // Debe proceder después del error
    await waitFor(() => {
      expect(screen.queryByTestId('temu-loading')).not.toBeInTheDocument();
    }, { timeout: 5000 });
  });

  test('should handle permissions API not available', async () => {
    // Mock permissions API not available
    Object.defineProperty(global.navigator, 'permissions', {
      value: undefined,
      writable: true
    });
    
    render(<ModernHome user={{}} onLogout={() => {}} onProfile={() => {}} onShowHelp={() => {}} />);
    
    // Debe mostrar loading inicial
    expect(screen.getByTestId('temu-loading')).toBeInTheDocument();
    
    // Debe proceder sin permisos
    await waitFor(() => {
      expect(screen.queryByTestId('temu-loading')).not.toBeInTheDocument();
    }, { timeout: 3000 });
  });

  test('should handle reverse geocoding failure', async () => {
    // Mock permissions granted
    mockPermissions.query.mockResolvedValue({ state: 'granted' });
    
    // Mock successful geolocation
    mockGeolocation.getCurrentPosition.mockImplementation((success) => {
      setTimeout(() => {
        success({
          coords: {
            latitude: 4.7110,
            longitude: -74.0721
          }
        });
      }, 200);
    });
    
    // Mock fetch failure
    global.fetch = jest.fn().mockRejectedValue(new Error('Network error'));
    
    render(<ModernHome user={{}} onLogout={() => {}} onProfile={() => {}} onShowHelp={() => {}} />);
    
    // Debe mostrar loading inicial
    expect(screen.getByTestId('temu-loading')).toBeInTheDocument();
    
    // Debe proceder después del error de geocoding
    await waitFor(() => {
      expect(screen.queryByTestId('temu-loading')).not.toBeInTheDocument();
    }, { timeout: 5000 });
  });
});

describe('ModernHome Location Logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    Object.defineProperty(global.navigator, 'permissions', {
      value: mockPermissions,
      writable: true
    });
    
    Object.defineProperty(global.navigator, 'geolocation', {
      value: mockGeolocation,
      writable: true
    });
  });

  test('should not request location if municipalities not loaded', async () => {
    // Mock empty municipalities
    jest.doMock('../../shared/hooks/useMunicipalities', () => ({
      useMunicipalities: () => ({
        municipalities: [],
        loading: true
      })
    }));
    
    mockPermissions.query.mockResolvedValue({ state: 'granted' });
    
    render(<ModernHome user={{}} onLogout={() => {}} onProfile={() => {}} onShowHelp={() => {}} />);
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });
    
    // No debe llamar getCurrentPosition si no hay municipios
    expect(mockGeolocation.getCurrentPosition).not.toHaveBeenCalled();
  });

  test('should match detected location with available municipalities', async () => {
    mockPermissions.query.mockResolvedValue({ state: 'granted' });
    
    mockGeolocation.getCurrentPosition.mockImplementation((success) => {
      setTimeout(() => {
        success({
          coords: {
            latitude: 4.7110,
            longitude: -74.0721
          }
        });
      }, 100);
    });
    
    global.fetch = jest.fn().mockResolvedValue({
      json: () => Promise.resolve({
        city: 'Bogotá',
        locality: 'Bogotá'
      })
    });
    
    render(<ModernHome user={{}} onLogout={() => {}} onProfile={() => {}} onShowHelp={() => {}} />);
    
    await waitFor(() => {
      expect(screen.queryByTestId('temu-loading')).not.toBeInTheDocument();
    }, { timeout: 3000 });
    
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('reverse-geocode-client')
    );
  });
});