import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { businessService } from '../../shared/services/businessApi';
import { getStoredAuth } from '../../shared/utils/auth';

const BusinessRewards = () => {
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const { businessId } = getStoredAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchRewards();
  }, []);

  const fetchRewards = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await businessService.getRewards(businessId);
      const rewardsData = response.data.data || response.data;
      setRewards(Array.isArray(rewardsData) ? rewardsData : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar premios');
      setRewards([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (rewardId) => {
    if (!window.confirm('¿Estás seguro de eliminar este premio?')) return;

    setDeletingId(rewardId);
    setError('');
    try {
      await businessService.deleteReward(businessId, rewardId);
      setRewards(rewards.filter(reward => reward.id !== rewardId));
    } catch (err) {
      setError(err.response?.data?.message || 'Error al eliminar premio');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div>
        <div className="bg-gradient-to-br from-[#111a3b] to-[#1a2347] px-6 py-8">
          <h1 className="text-white font-bold text-2xl mb-2">Premios</h1>
          <p className="text-blue-100 text-sm">Cargando premios...</p>
        </div>
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-600 text-sm">Cargando lista de premios...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-gradient-to-br from-[#111a3b] to-[#1a2347] px-6 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white font-bold text-2xl mb-2">Premios</h1>
            <p className="text-blue-100 text-sm">Gestiona los premios de tu programa de lealtad</p>
          </div>
          <button
            onClick={() => navigate('/business/rewards/new')}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl font-semibold transition-colors"
          >
            + Nuevo Premio
          </button>
        </div>
      </div>

      <div className="px-4 py-6">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {rewards.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🏆</span>
            </div>
            <h3 className="text-lg font-semibold text-slate-800 mb-2">No hay premios</h3>
            <p className="text-slate-600 mb-4">Crea tu primer premio para el programa de lealtad</p>
            <button
              onClick={() => navigate('/business/rewards/new')}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
            >
              Crear Premio
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rewards.map((reward) => (
              <div key={reward.id} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-800 mb-1">{reward.title}</h3>
                    <p className="text-slate-600 text-sm mb-2">{reward.description}</p>
                    {reward.terms_conditions && (
                      <p className="text-slate-500 text-xs mb-2 italic">{reward.terms_conditions}</p>
                    )}
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-lg">
                        {reward.validity_days} días validez
                      </span>
                      <span className={`px-2 py-1 rounded-lg ${
                        reward.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {reward.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <button 
                    onClick={() => navigate(`/business/rewards/edit/${reward.id}`)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 px-4 rounded-lg font-medium transition-colors"
                  >
                    Editar
                  </button>
                  <button 
                    onClick={() => handleDelete(reward.id)}
                    disabled={deletingId === reward.id}
                    className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 py-2 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {deletingId === reward.id && (
                      <div className="w-3 h-3 border-2 border-red-700 border-t-transparent rounded-full animate-spin mr-1"></div>
                    )}
                    {deletingId === reward.id ? 'Eliminando...' : 'Eliminar'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BusinessRewards;