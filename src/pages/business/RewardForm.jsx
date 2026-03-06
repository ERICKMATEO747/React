import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { businessService } from '../../shared/services/businessApi';
import { getStoredAuth } from '../../shared/utils/auth';

const RewardForm = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    terms_conditions: '',
    validity_days: 30,
    is_active: true
  });
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { id } = useParams();
  const { businessId } = getStoredAuth();
  const isEdit = !!id;

  useEffect(() => {
    if (isEdit) {
      fetchReward();
    }
  }, [id]);

  const fetchReward = async () => {
    setInitialLoading(true);
    setError('');
    try {
      const response = await businessService.getRewards(businessId);
      const rewardsData = response.data.data || response.data;
      const rewards = Array.isArray(rewardsData) ? rewardsData : [];
      const reward = rewards.find(r => r.id === parseInt(id));
      
      if (reward) {
        setFormData(reward);
      } else {
        setError('Premio no encontrado');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar premio');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isEdit) {
        await businessService.updateReward(businessId, id, formData);
      } else {
        await businessService.createReward(businessId, { ...formData, business_id: businessId });
      }
      navigate('/business/rewards');
    } catch (err) {
      setError(err.response?.data?.message || `Error al ${isEdit ? 'actualizar' : 'crear'} premio`);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? parseInt(value) : value)
    }));
  };

  if (initialLoading) {
    return (
      <div>
        <div className="bg-gradient-to-br from-[#111a3b] to-[#1a2347] px-6 py-8">
          <h1 className="text-white font-bold text-2xl mb-2">{isEdit ? 'Editar Premio' : 'Nuevo Premio'}</h1>
          <p className="text-blue-100 text-sm">{isEdit ? 'Cargando datos del premio...' : 'Crea un nuevo premio para tu programa de lealtad'}</p>
        </div>
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-600 text-sm">Cargando información del premio...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-gradient-to-br from-[#111a3b] to-[#1a2347] px-6 py-8">
        <h1 className="text-white font-bold text-2xl mb-2">{isEdit ? 'Editar Premio' : 'Nuevo Premio'}</h1>
        <p className="text-blue-100 text-sm">{isEdit ? 'Modifica los datos del premio' : 'Crea un nuevo premio para tu programa de lealtad'}</p>
      </div>

      <div className="px-4 py-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Título del Premio
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ej: Café Gratis"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Descripción
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe el premio..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Términos y Condiciones
                </label>
                <textarea
                  name="terms_conditions"
                  value={formData.terms_conditions}
                  onChange={handleChange}
                  rows={2}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Condiciones para redimir el premio..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Días de Validez
                </label>
                <input
                  type="number"
                  name="validity_days"
                  value={formData.validity_days}
                  onChange={handleChange}
                  required
                  min="1"
                  max="365"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-slate-500 text-xs mt-1">
                  Número de días que el premio estará válido
                </p>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                />
                <label className="ml-2 text-sm font-medium text-slate-700">
                  Premio activo
                </label>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => navigate('/business/rewards')}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 px-6 rounded-xl font-semibold transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loading && (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  )}
                  {loading ? (isEdit ? 'Actualizando...' : 'Creando...') : (isEdit ? 'Actualizar Premio' : 'Crear Premio')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RewardForm;