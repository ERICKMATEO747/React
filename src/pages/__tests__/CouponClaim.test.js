import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ModernHome from '../ModernHome';

// Mock de los hooks
jest.mock('../../shared/hooks/useBusinesses', () => ({
  useBusinesses: () => ({
    businesses: [
      {
        id: 3,
        name: 'Café Vanilla',
        category: 'Restaurante',
        unclaimed_coupons: 0,
        visit_count: 5,
        visits_for_prize: 5
      }
    ],
    loading: false,
    error: null,
    refetch: jest.fn()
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
    municipalities: [{ id: 1, municipio: 'Bogotá' }],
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

// Mock de fetch
global.fetch = jest.fn();

describe('Coupon Claim Functionality', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock localStorage
    Storage.prototype.getItem = jest.fn(() => 'mock-jwt-token');
    
    // Mock navigator
    Object.defineProperty(global.navigator, 'permissions', {
      value: { query: jest.fn().mockResolvedValue({ state: 'denied' }) },
      writable: true
    });
  });

  test('should claim coupon when clicking Ver cupón button', async () => {
    // Mock successful API responses
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: {
            vigentes: [{
              id: 123,
              business_id: 3,
              business_name: 'Café Vanilla',
              reward_title: 'Café Gratis',
              reward_description: 'Un café americano gratis'
            }]
          }
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          message: 'Cupón reclamado exitosamente'
        })
      });

    render(<ModernHome user={{}} onLogout={() => {}} onProfile={() => {}} onShowHelp={() => {}} />);

    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.queryByTestId('temu-loading')).not.toBeInTheDocument();
    });

    // Find and click the "Ver cupón" button
    const viewCouponButton = screen.getByText('🎁 Ver cupón');
    fireEvent.click(viewCouponButton);

    // Wait for API calls
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    // Verify the first call (get rewards)
    expect(global.fetch).toHaveBeenNthCalledWith(1, 
      expect.stringContaining('/rewards/user/1'),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Authorization': 'Bearer mock-jwt-token'
        })
      })
    );

    // Verify the second call (claim reward)
    expect(global.fetch).toHaveBeenNthCalledWith(2,
      expect.stringContaining('/rewards/123/claim'),
      expect.objectContaining({
        method: 'PATCH',
        headers: expect.objectContaining({
          'Authorization': 'Bearer mock-jwt-token'
        })
      })
    );
  });

  test('should handle claim failure gracefully', async () => {
    // Mock API responses - successful rewards fetch, failed claim
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: {
            vigentes: [{
              id: 123,
              business_id: 3,
              business_name: 'Café Vanilla'
            }]
          }
        })
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 400
      });

    render(<ModernHome user={{}} onLogout={() => {}} onProfile={() => {}} onShowHelp={() => {}} />);

    await waitFor(() => {
      expect(screen.queryByTestId('temu-loading')).not.toBeInTheDocument();
    });

    const viewCouponButton = screen.getByText('🎁 Ver cupón');
    fireEvent.click(viewCouponButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    // Should handle the error gracefully (no crash)
    expect(screen.getByText('🎁 Ver cupón')).toBeInTheDocument();
  });

  test('should handle missing token', async () => {
    // Mock no token
    Storage.prototype.getItem = jest.fn(() => null);

    render(<ModernHome user={{}} onLogout={() => {}} onProfile={() => {}} onShowHelp={() => {}} />);

    await waitFor(() => {
      expect(screen.queryByTestId('temu-loading')).not.toBeInTheDocument();
    });

    const viewCouponButton = screen.getByText('🎁 Ver cupón');
    fireEvent.click(viewCouponButton);

    // Should not make API calls without token
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('should claim coupon from notification', async () => {
    // Mock successful API responses
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: {
            vigentes: [{
              id: 456,
              business_id: 3,
              business_name: 'Café Vanilla'
            }]
          }
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          message: 'Cupón reclamado exitosamente'
        })
      });

    render(<ModernHome user={{}} onLogout={() => {}} onProfile={() => {}} onShowHelp={() => {}} />);

    await waitFor(() => {
      expect(screen.queryByTestId('temu-loading')).not.toBeInTheDocument();
    });

    // Should show notification for unclaimed coupon
    const notificationButton = screen.getByText('Ver mi premio');
    expect(notificationButton).toBeInTheDocument();

    fireEvent.click(notificationButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    // Verify claim API call
    expect(global.fetch).toHaveBeenNthCalledWith(2,
      expect.stringContaining('/rewards/456/claim'),
      expect.objectContaining({
        method: 'PATCH'
      })
    );
  });
});