import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../shared/services/adminService';

const AlertsPage = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ priority: '', status: '' });

  const priorityOptions = [
    { value: '', label: 'Todas las prioridades' },
    { value: 'high', label: 'Alta' },
    { value: 'medium', label: 'Media' },
    { value: 'low', label: 'Baja' }
  ];

  const statusOptions = [
    { value: '', label: 'Todos los estados' },
    { value: 'active', label: 'Activa' },
    { value: 'resolved', label: 'Resuelta' },
    { value: 'dismissed', label: 'Descartada' }
  ];

  useEffect(() => {
    fetchAlerts();
  }, [filters]);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const response = await adminService.getBillingAlerts(filters);
      setAlerts(response.data.data.alerts);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar alertas');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-blue-600 bg-blue-100 border-blue-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return '🔴';
      case 'medium': return '🟡';
      case 'low': return '🔵';
      default: return '⚪';
    }
  };

  const getAlertTypeIcon = (type) => {
    switch (type) {
      case 'payment_overdue': return '💳';
      case 'subscription_expiring': return '⏰';
      case 'trial_ending': return '🆓';
      case 'payment_failed': return '❌';
      case 'grace_period_ending': return '⚠️';
      default: return '📋';
    }
  };

  const getAlertTypeLabel = (type) => {
    switch (type) {
      case 'payment_overdue': return 'Pago Vencido';
      case 'subscription_expiring': return 'Suscripción por Vencer';
      case 'trial_ending': return 'Trial Terminando';
      case 'payment_failed': return 'Pago Fallido';
      case 'grace_period_ending': return 'Período de Gracia Terminando';
      default: return 'Alerta General';
    }
  };

  const getSuggestedAction = (alert) => {
    switch (alert.alert_type) {
      case 'payment_overdue':
        return {
          text: 'Generar Link de Pago',
          action: () => console.log('Generate payment link for business', alert.business_id),
          className: 'bg-red-600 hover:bg-red-700 text-white'
        };
      case 'subscription_expiring':
        return {
          text: 'Ver Suscripción',
          action: () => console.log('View subscription for business', alert.business_id),
          className: 'bg-yellow-600 hover:bg-yellow-700 text-white'
        };
      case 'trial_ending':
        return {
          text: 'Contactar Cliente',
          action: () => console.log('Contact business', alert.business_id),
          className: 'bg-blue-600 hover:bg-blue-700 text-white'
        };
      default:
        return {
          text: 'Ver Detalles',
          action: () => console.log('View details for alert', alert.id),
          className: 'bg-gray-600 hover:bg-gray-700 text-white'
        };
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Hace menos de 1 hora';
    if (diffInHours < 24) return `Hace ${diffInHours} horas`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `Hace ${diffInDays} días`;
    
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Alertas de Facturación</h1>
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white p-6 rounded-lg shadow animate-pulse">
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Alertas de Facturación</h1>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600">
            {alerts.filter(a => a.status === 'active').length} alertas activas
          </span>
          <button
            onClick={fetchAlerts}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Actualizar
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex space-x-4">
        <select
          value={filters.priority}
          onChange={(e) => setFilters({...filters, priority: e.target.value})}
          className="px-4 py-2 border border-gray-300 rounded-md"
        >
          {priorityOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        
        <select
          value={filters.status}
          onChange={(e) => setFilters({...filters, status: e.target.value})}
          className="px-4 py-2 border border-gray-300 rounded-md"
        >
          {statusOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {/* Alerts List */}
      <div className="space-y-4">
        {alerts.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">¡No hay alertas!</h3>
            <p className="text-gray-500">Todas las alertas han sido resueltas o no hay problemas de facturación.</p>
          </div>
        ) : (
          alerts.map((alert) => {
            const suggestedAction = getSuggestedAction(alert);
            
            return (
              <div
                key={alert.id}
                className={`bg-white rounded-lg shadow border-l-4 ${getPriorityColor(alert.priority).split(' ')[2]} p-6`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <span className="text-2xl">{getAlertTypeIcon(alert.alert_type)}</span>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(alert.priority)}`}>
                          {getPriorityIcon(alert.priority)} {alert.priority.toUpperCase()}
                        </span>
                        <span className="text-sm text-gray-500">
                          {getAlertTypeLabel(alert.alert_type)}
                        </span>
                      </div>
                      
                      <h3 className="text-lg font-medium text-gray-900 mb-1">
                        {alert.business_name}
                      </h3>
                      
                      <p className="text-gray-600 mb-3">
                        {alert.message}
                      </p>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>Negocio ID: {alert.business_id}</span>
                        <span>•</span>
                        <span>{formatTimeAgo(alert.created_at)}</span>
                        {alert.due_date && (
                          <>
                            <span>•</span>
                            <span>Vence: {new Date(alert.due_date).toLocaleDateString()}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={suggestedAction.action}
                      className={`px-4 py-2 text-sm font-medium rounded-md ${suggestedAction.className}`}
                    >
                      {suggestedAction.text}
                    </button>
                    
                    <div className="flex space-x-1">
                      <button
                        onClick={() => console.log('Mark as resolved', alert.id)}
                        className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-md"
                        title="Marcar como resuelta"
                      >
                        ✓
                      </button>
                      <button
                        onClick={() => console.log('Dismiss alert', alert.id)}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-md"
                        title="Descartar"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* Additional Details */}
                {alert.metadata && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      {alert.metadata.amount_due && (
                        <div>
                          <span className="text-gray-500">Monto Adeudado:</span>
                          <span className="ml-2 font-medium text-red-600">
                            ${alert.metadata.amount_due}
                          </span>
                        </div>
                      )}
                      {alert.metadata.days_overdue && (
                        <div>
                          <span className="text-gray-500">Días Vencido:</span>
                          <span className="ml-2 font-medium text-red-600">
                            {alert.metadata.days_overdue}
                          </span>
                        </div>
                      )}
                      {alert.metadata.subscription_end_date && (
                        <div>
                          <span className="text-gray-500">Fin Suscripción:</span>
                          <span className="ml-2 font-medium">
                            {new Date(alert.metadata.subscription_end_date).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      {alert.metadata.trial_days_remaining && (
                        <div>
                          <span className="text-gray-500">Días Trial:</span>
                          <span className="ml-2 font-medium text-blue-600">
                            {alert.metadata.trial_days_remaining}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Quick Actions Summary */}
      {alerts.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-medium text-blue-900 mb-2">Acciones Rápidas Sugeridas</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <span className="text-red-600">🔴</span>
              <span className="text-gray-700">
                {alerts.filter(a => a.priority === 'high').length} alertas de alta prioridad
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-yellow-600">💳</span>
              <span className="text-gray-700">
                {alerts.filter(a => a.alert_type === 'payment_overdue').length} pagos vencidos
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-blue-600">⏰</span>
              <span className="text-gray-700">
                {alerts.filter(a => a.alert_type === 'subscription_expiring').length} suscripciones por vencer
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlertsPage;