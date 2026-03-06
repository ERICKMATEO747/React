import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../../shared/services/api';
import { getStoredAuth, USER_TYPES, getRedirectPath } from '../../shared/utils/auth';
import TemuLoadingTransition from '../../components/TemuLoadingTransition';
import VisitsChart from '../../components/business/VisitsChart';
import EnhancedQuickActions from '../../components/business/EnhancedQuickActions';
import MonthlyVisitorsList from '../../components/business/MonthlyVisitorsList';
import DashboardSummary from '../../components/business/DashboardSummary';
import QRScannerModal from '../../components/business/QRScannerModal';
import QRResultNotification from '../../components/QRResultNotification';

const BusinessDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showStatistics, setShowStatistics] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrMode, setQrMode] = useState('visit');
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const { businessId, userType } = getStoredAuth();
  const navigate = useNavigate();
  
  console.log('BusinessDashboard loaded');
  console.log('BusinessId:', businessId);
  console.log('UserType:', userType);

  // Security check
  useEffect(() => {
    if (userType !== USER_TYPES.BUSINESS) {
      navigate(getRedirectPath(userType), { replace: true });
      return;
    }
  }, [userType, navigate]);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        console.log('Fetching dashboard data for businessId:', businessId);
        const response = await apiService.api.get(`/business/${businessId}/dashboard`);
        console.log('Dashboard API response:', response.data);
        setDashboardData(response.data.data || response.data);
      } catch (err) {
        console.error('Dashboard API error:', err);
        setError(err.response?.data?.message || 'Error al cargar dashboard');
      } finally {
        setLoading(false);
      }
    };

    if (businessId) {
      fetchDashboard();
    }
  }, [businessId]);

  const handleQRResult = (result) => {
    // For now, show direct notifications until confirmation modals are properly integrated
    setNotification({
      show: true,
      type: result.type,
      message: result.message
    });
    
    // Refresh dashboard data on success
    if (result.type === 'success') {
      const refreshData = async () => {
        try {
          const response = await apiService.api.get(`/business/${businessId}/dashboard`);
          setDashboardData(response.data.data || response.data);
        } catch (err) {
          console.error('Error refreshing dashboard:', err);
        }
      };
      refreshData();
    }
  };

  // Removed confirmation handlers as we're using direct QR processing for now

  if (loading) {
    return <TemuLoadingTransition onComplete={() => setLoading(false)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#111a3b] to-[#1a2347] px-6 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white font-bold text-2xl mb-2">Dashboard del Negocio</h1>
            <p className="text-blue-100 text-sm">Panel de control y gestión</p>
          </div>
          <div className="text-right">
            <p className="text-white font-semibold text-lg">{dashboardData?.business_name || 'Cargando...'}</p>
            <p className="text-blue-200 text-sm">{dashboardData?.business_address}</p>
            <p className="text-blue-200 text-sm">{dashboardData?.business_municipio}</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Enhanced Quick Actions - Most Prominent */}
        <EnhancedQuickActions 
          onRegisterVisit={() => {
            setQrMode('visit');
            setShowQRModal(true);
          }}
          onRedeemReward={() => {
            setQrMode('redeem');
            setShowQRModal(true);
          }}
        />

        {/* Recent Customers List */}
        <MonthlyVisitorsList 
          visitors={dashboardData?.recent_customers || []}
          newCustomers={dashboardData?.new_customers_month || []}
          onRefresh={async () => {
            const response = await apiService.api.get(`/business/${businessId}/dashboard`);
            setDashboardData(response.data.data || response.data);
          }}
        />

        {/* Statistics Toggle Button */}
        <div className="flex justify-center">
          <button
            onClick={() => setShowStatistics(!showStatistics)}
            className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-sm hover:shadow-md flex items-center space-x-2"
          >
            <span className="text-lg">{showStatistics ? '📊' : '📈'}</span>
            <span>{showStatistics ? 'Ocultar Estadísticas' : 'Ver Estadísticas'}</span>
            <span className={`transform transition-transform duration-300 ${showStatistics ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>
        </div>

        {/* Collapsible Statistics Section */}
        <div className={`transition-all duration-500 ease-in-out overflow-hidden ${
          showStatistics ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
        }`}>
          <div className="space-y-6 pt-2">
            <div className="text-center">
              <h2 className="text-xl font-bold text-slate-800 mb-6">📊 Estadísticas del Negocio</h2>
            </div>
            
            {/* Summary Cards */}
            <DashboardSummary dashboardData={dashboardData} />

            {/* Enhanced Visits Chart */}
            <div className="transform transition-all duration-300">
              <VisitsChart data={dashboardData?.visits_breakdown} />
            </div>

            {/* Program Status & Active Rounds */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Program Status */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                  <span className="mr-2">⚙️</span>
                  Estado del Programa
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <span className="text-slate-600 font-medium">Estado:</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      dashboardData?.program_status?.active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {dashboardData?.program_status?.active ? '✅ Activo' : '❌ Inactivo'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <span className="text-slate-600 font-medium">Visitas por ronda:</span>
                    <span className="font-bold text-blue-600">{dashboardData?.program_status?.visits_per_round || 0}</span>
                  </div>
                </div>
              </div>

              {/* Active Rounds */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                  <span className="mr-2">🔄</span>
                  Rondas Activas ({dashboardData?.active_rounds?.length || 0})
                </h3>
                {dashboardData?.active_rounds?.length > 0 ? (
                  <div className="space-y-3">
                    {dashboardData.active_rounds.map((round, index) => (
                      <div key={round.user_id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                        <div>
                          <p className="font-semibold text-slate-800">{round.user_name}</p>
                          <p className="text-slate-600 text-sm">Ronda {round.current_round}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-slate-600 font-medium">{round.progress}/{round.goal} visitas</p>
                          <div className="w-24 bg-slate-200 rounded-full h-2 mt-1">
                            <div 
                              className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500" 
                              style={{ width: `${(round.progress / round.goal) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <span className="text-4xl mb-2 block">🎯</span>
                    <p>No hay rondas activas</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* QR Scanner Modal */}
      <QRScannerModal 
        isOpen={showQRModal}
        onClose={() => setShowQRModal(false)}
        mode={qrMode}
        onResult={handleQRResult}
      />


      
      {/* Notification */}
      <QRResultNotification
        show={notification.show}
        type={notification.type}
        message={notification.message}
        onClose={() => setNotification({ show: false, type: '', message: '' })}
      />
    </div>
  );
};

export default BusinessDashboard;