import React, { useState, useEffect } from 'react';
import { businessService } from '../../shared/services/businessApi';
import { getStoredAuth } from '../../shared/utils/auth';
import BusinessProfile from '../../components/business/BusinessProfile';

const BusinessSettings = () => {
  const [config, setConfig] = useState({
    visits_per_round: 5,
    daily_reward_limit: 10,
    program_active: true,
    auto_generate_rewards: true,
    reward_expiry_days: 30
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('profile');
  const { businessId } = getStoredAuth();

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await businessService.getLoyaltyConfig(businessId);
      const configData = response.data.data || response.data;
      setConfig(configData);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar configuración');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await businessService.updateLoyaltyConfig(businessId, config);
      setSuccess('Configuración guardada exitosamente');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar configuración');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? parseInt(value) : value)
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-gradient-to-br from-[#111a3b] to-[#1a2347] px-6 py-8">
        <h1 className="text-white font-bold text-2xl mb-2">Configuración</h1>
        <p className="text-blue-100 text-sm">Ajusta los parámetros de tu programa de lealtad</p>
      </div>

      <div className="px-4 py-6">
        <div className="max-w-4xl mx-auto">
          {/* Tabs */}
          <div className="flex bg-white rounded-2xl p-2 shadow-lg border border-slate-100 mb-6">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${
                activeTab === 'profile'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              🏪 Perfil del Negocio
            </button>
            <button
              onClick={() => setActiveTab('loyalty')}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${
                activeTab === 'loyalty'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              ⚙️ Programa de Lealtad
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'profile' ? (
            <BusinessProfile />
          ) : (
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Visitas por Ronda
                </label>
                <input
                  type="number"
                  name="visits_per_round"
                  value={config.visits_per_round}
                  onChange={handleChange}
                  min="1"
                  max="20"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-slate-500 text-xs mt-1">
                  Número de visitas necesarias para completar una ronda
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Límite Diario de Premios
                </label>
                <input
                  type="number"
                  name="daily_reward_limit"
                  value={config.daily_reward_limit}
                  onChange={handleChange}
                  min="1"
                  max="100"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-slate-500 text-xs mt-1">
                  Máximo número de premios que se pueden redimir por día
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Días de Expiración del Premio
                </label>
                <input
                  type="number"
                  name="reward_expiry_days"
                  value={config.reward_expiry_days}
                  onChange={handleChange}
                  min="1"
                  max="365"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-slate-500 text-xs mt-1">
                  Días antes de que expire un premio no redimido
                </p>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                <div>
                  <h3 className="font-semibold text-slate-800">Programa Activo</h3>
                  <p className="text-slate-600 text-sm">
                    {config.program_active ? 'El programa de lealtad está activo' : 'El programa de lealtad está pausado'}
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    name="program_active"
                    checked={config.program_active}
                    onChange={handleChange}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>



              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              {success && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <p className="text-green-600 text-sm">{success}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Guardando...' : 'Guardar Configuración'}
              </button>
            </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BusinessSettings;