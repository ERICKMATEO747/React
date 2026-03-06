import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import TemuLoadingTransition from '../TemuLoadingTransition';

describe('TemuLoadingTransition', () => {
  test('should render loading stages correctly', async () => {
    const mockOnComplete = jest.fn();
    
    render(<TemuLoadingTransition onComplete={mockOnComplete} />);
    
    // Debe mostrar el primer stage
    expect(screen.getByText('Cargando premios...')).toBeInTheDocument();
    expect(screen.getByText('Estamos preparando algo especial para ti')).toBeInTheDocument();
    
    // Esperar a que complete
    await waitFor(() => {
      expect(mockOnComplete).toHaveBeenCalled();
    }, { timeout: 4000 });
  });

  test('should show different stages over time', async () => {
    const mockOnComplete = jest.fn();
    
    render(<TemuLoadingTransition onComplete={mockOnComplete} />);
    
    // Stage 0
    expect(screen.getByText('Cargando premios...')).toBeInTheDocument();
    
    // Esperar al stage 1
    await waitFor(() => {
      expect(screen.getByText('Preparando sorpresas...')).toBeInTheDocument();
    }, { timeout: 1000 });
    
    // Esperar al stage 2
    await waitFor(() => {
      expect(screen.getByText('Casi listo...')).toBeInTheDocument();
    }, { timeout: 2000 });
    
    // Esperar al stage final
    await waitFor(() => {
      expect(screen.getByText('¡Listo para celebrar!')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  test('should call onComplete after specified time', async () => {
    const mockOnComplete = jest.fn();
    
    render(<TemuLoadingTransition onComplete={mockOnComplete} />);
    
    // No debe haber llamado onComplete inmediatamente
    expect(mockOnComplete).not.toHaveBeenCalled();
    
    // Debe llamar onComplete después de 3 segundos
    await waitFor(() => {
      expect(mockOnComplete).toHaveBeenCalledTimes(1);
    }, { timeout: 4000 });
  });

  test('should handle missing onComplete prop', () => {
    // No debe fallar si no se pasa onComplete
    expect(() => {
      render(<TemuLoadingTransition />);
    }).not.toThrow();
  });
});