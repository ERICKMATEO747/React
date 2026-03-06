import React, { useState } from 'react';
import { businessService } from '../../shared/services/businessApi';

const RedeemReward = () => {
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleRedeem = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await businessService.redeemReward(couponCode);
      setResult(response.data);
      setCouponCode('');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al redimir premio');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="bg-gradient-to-br from-[#111a3b] to-[#1a2347] px-6 py-8">
        <h1 className="text-white font-bold text-2xl mb-2">Redimir Premio</h1>
        <p className="text-blue-100 text-sm">Escanea o ingresa el código del cupón</p>
      </div>

      <div className="px-4 py-6">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
            <form onSubmit={handleRedeem} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Código del Cupón
                </label>
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Ingresa el código del cupón"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !couponCode.trim()}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Redimiendo...' : 'Redimir Premio'}
              </button>
            </form>
          </div>

          {result && (
            <div className="mt-6 bg-green-50 border border-green-200 rounded-2xl p-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">🎉</span>
                </div>
                <h3 className="text-lg font-bold text-green-800 mb-2">¡Premio Redimido!</h3>
                <p className="text-green-600 text-sm mb-4">{result.message}</p>
                {result.reward && (
                  <div className="bg-white rounded-xl p-4 border border-green-200">
                    <p className="font-semibold text-slate-800">{result.reward.name}</p>
                    <p className="text-slate-600 text-sm">{result.reward.description}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RedeemReward;