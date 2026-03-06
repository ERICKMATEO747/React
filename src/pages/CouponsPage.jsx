import React, { useState, useEffect } from 'react';
import { useProfile } from '../shared/hooks/useProfile';
import { useRewards } from '../shared/hooks/useRewards';
import { useBusinesses } from '../shared/hooks/useBusinesses';
import { getBusinessIcon } from '../shared/utils/business';
import TemuLoadingTransition from '../components/TemuLoadingTransition';
import '../styles/coupon-animations.css';
import '../styles/qr-styles.css';

const CouponsPage = ({ user, onBack }) => {
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [showLoading, setShowLoading] = useState(true);
  const [showFireworks, setShowFireworks] = useState(false);
  const { profile } = useProfile();
  const userId = profile?.id || user?.id;
  const { rewards: coupons, loading, error, useCoupon } = useRewards(userId);
  const { businesses } = useBusinesses();

  // Enrich coupons with business data
  const enrichedCoupons = coupons.map(coupon => {
    const business = businesses.find(b => b.id === coupon.business_id);
    return {
      ...coupon,
      business: {
        ...coupon.business,
        image_url: business?.image_url,
        logo: business?.logo,
        category: business?.category
      }
    };
  });
  
  const activeCoupons = enrichedCoupons.filter(coupon => coupon.status === 'active');
  const expiredCoupons = enrichedCoupons.filter(coupon => coupon.status === 'expired' || coupon.status === 'used');
  
  useEffect(() => {
    if (!loading && coupons.length > 0) {
      const timer = setTimeout(() => {
        setShowLoading(false);
        if (activeCoupons.length > 0) {
          setShowFireworks(true);
          setTimeout(() => setShowFireworks(false), 3000);
        }
      }, 1000);
      return () => clearTimeout(timer);
    } else if (!loading) {
      setShowLoading(false);
    }
  }, [loading, coupons.length, activeCoupons.length]);

  if (loading || showLoading) {
    return <TemuLoadingTransition onComplete={() => setShowLoading(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
      {/* Fireworks Effect */}
      {showFireworks && (
        <div className="absolute inset-0 pointer-events-none z-10">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className={`absolute w-6 h-6 temu-fireworks`}
              style={{
                left: `${20 + (i * 10)}%`,
                top: `${20 + (i * 8)}%`,
                animationDelay: `${i * 0.3}s`,
              }}
            >
              <div className="w-full h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full"></div>
            </div>
          ))}
        </div>
      )}
      {/* Header */}
      <div className="bg-gradient-to-br from-[#111a3b] to-[#1a2347] px-6 py-8">
        <div className="flex items-center justify-between mb-4">
          <button 
            onClick={onBack}
            className="w-10 h-10 bg-white/20 hover:bg-white/30 text-white rounded-full flex items-center justify-center transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-white font-bold text-2xl">Mis Cupones</h1>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="px-4 py-6 relative z-20">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
            <p className="text-red-600 text-sm text-center">{error}</p>
          </div>
        )}

        {/* Active Coupons */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
            Cupones Vigentes ({activeCoupons.length})
          </h2>
          
          {activeCoupons.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-lg p-8 text-center border border-slate-100">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">No tienes cupones vigentes</h3>
              <p className="text-slate-600 text-sm">Completa más visitas para generar nuevos cupones</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeCoupons.map((coupon, index) => (
                <CouponCard 
                  key={coupon.id} 
                  coupon={coupon} 
                  onClick={() => setSelectedCoupon(coupon)}
                  index={index}
                  hasActiveAnimation={true}
                />
              ))}
            </div>
          )}
        </div>

        {/* Expired/Used Coupons */}
        {expiredCoupons.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
              <div className="w-2 h-2 bg-slate-400 rounded-full mr-3"></div>
              Historial ({expiredCoupons.length})
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {expiredCoupons.map((coupon, index) => (
                <CouponCard 
                  key={coupon.id} 
                  coupon={coupon} 
                  onClick={() => setSelectedCoupon(coupon)}
                  index={index}
                  hasActiveAnimation={false}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Coupon Detail Modal */}
      {selectedCoupon && (
        <CouponDetailModal 
          coupon={selectedCoupon} 
          onClose={() => setSelectedCoupon(null)}
          onUseCoupon={useCoupon}
        />
      )}
    </div>
  );
};

const CouponCard = ({ coupon, onClick, index, hasActiveAnimation }) => {
  const [showJiggle, setShowJiggle] = useState(false);
  
  useEffect(() => {
    if (hasActiveAnimation && coupon.status === 'active') {
      const timer = setTimeout(() => {
        setShowJiggle(true);
        setTimeout(() => setShowJiggle(false), 500);
      }, 600 + (index * 100));
      return () => clearTimeout(timer);
    }
  }, [hasActiveAnimation, coupon.status, index]);
  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700 border-green-200';
      case 'used': return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'expired': return 'bg-red-100 text-red-600 border-red-200';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return 'VIGENTE';
      case 'used': return 'USADO';
      case 'expired': return 'EXPIRADO';
      default: return 'DESCONOCIDO';
    }
  };

  return (
    <div 
      onClick={onClick}
      className={`bg-white rounded-3xl shadow-lg border overflow-hidden cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 ${
        coupon.status !== 'active' ? 'opacity-75' : ''
      } ${
        hasActiveAnimation && coupon.status === 'active' 
          ? `temu-slide-up temu-stagger-${Math.min(index + 1, 6)} temu-pulse temu-glow-border` 
          : ''
      } ${
        showJiggle ? 'temu-jiggle' : ''
      }`}
    >
      {/* Business Image */}
      <div className="relative h-32 overflow-hidden">
        {coupon.business?.image_url ? (
          <img 
            src={coupon.business.image_url} 
            alt={coupon.business_name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#111a3b] to-[#1a2347] flex items-center justify-center text-4xl text-white">
            {getBusinessIcon(coupon.business?.category)}
          </div>
        )}
        
        {/* Status Badge */}
        <div className="absolute top-3 right-3">
          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(coupon.status)}`}>
            {getStatusText(coupon.status)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-slate-900 text-lg mb-1">{coupon.reward_title}</h3>
        <p className="text-slate-600 text-sm mb-2">{coupon.business_name}</p>
        <p className="text-slate-500 text-xs mb-3 line-clamp-2">{coupon.reward_description}</p>
        
        {/* Expiry Date */}
        <div className="flex items-center justify-between">
          <div className="flex items-center text-slate-500 text-xs">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Expira: {new Date(coupon.expires_at).toLocaleDateString()}</span>
          </div>
          
          <button className="text-[#111a3b] text-xs font-medium hover:underline">
            Ver detalles
          </button>
        </div>
      </div>
    </div>
  );
};

const CouponDetailModal = ({ coupon, onClose, onUseCoupon }) => {
  const [showModal, setShowModal] = useState(false);
  
  useEffect(() => {
    setShowModal(true);
  }, []);
  const handleUseCoupon = async () => {
    const result = await onUseCoupon(coupon.id);
    if (result.success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className={`bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto ${
        showModal ? 'temu-modal-scale' : ''
      } ${
        coupon.status === 'active' ? 'temu-glow-border' : ''
      }`}>
        {/* Header */}
        <div className="relative">
          <div className="h-48 overflow-hidden rounded-t-3xl">
            {coupon.business?.image_url ? (
              <img 
                src={coupon.business.image_url} 
                alt={coupon.business_name} 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#111a3b] to-[#1a2347] flex items-center justify-center text-6xl text-white">
                {getBusinessIcon(coupon.business?.category)}
              </div>
            )}
          </div>
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 bg-black/20 hover:bg-black/40 text-white rounded-full flex items-center justify-center transition-all"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Business Info */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">{coupon.reward_title}</h2>
            <p className="text-slate-600 font-medium">{coupon.business_name}</p>
            {coupon.business?.category && (
              <span className="inline-block bg-[#111a3b] text-white px-3 py-1 rounded-full text-sm mt-2">
                {coupon.business.category}
              </span>
            )}
          </div>

          {/* Message */}
          {coupon.message && (
            <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-2xl p-4 mb-6 border border-orange-100">
              <p className="text-orange-800 text-sm text-center">{coupon.message}</p>
            </div>
          )}

          {/* Reward Details */}
          <div className="bg-slate-50 rounded-2xl p-4 mb-6">
            <h3 className="font-bold text-slate-800 mb-2">Descripción del Premio</h3>
            <p className="text-slate-600 text-sm mb-3">{coupon.reward_description}</p>
            
            {coupon.terms_conditions && (
              <>
                <h4 className="font-medium text-slate-700 mb-1">Términos y Condiciones</h4>
                <p className="text-slate-600 text-xs">{coupon.terms_conditions}</p>
              </>
            )}
          </div>

          {/* Coupon Code & QR */}
          <div className="bg-white border-2 border-dashed border-slate-300 rounded-2xl p-6 mb-6 text-center">
            <h3 className="font-bold text-slate-800 mb-3">Código del Cupón</h3>
            <div className="bg-slate-100 rounded-xl p-3 mb-4">
              <span className="font-mono text-lg font-bold text-slate-800">{coupon.coupon_code}</span>
            </div>
            
            {coupon.qr_code && (
              <div className="qr-container animate-in success">
                <img 
                  src={coupon.qr_code} 
                  alt="QR Code"
                />
              </div>
            )}
          </div>

          {/* Expiry Info */}
          <div className="flex items-center justify-center text-slate-500 text-sm mb-6">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Válido hasta: {new Date(coupon.expires_at).toLocaleDateString()}</span>
          </div>

          {/* Action Button */}
          {coupon.status === 'active' ? (
            <button
              onClick={onClose}
              className="w-full bg-gradient-to-r from-slate-500 to-slate-600 hover:from-slate-600 hover:to-slate-700 text-white font-bold py-4 rounded-2xl transition-all shadow-lg"
            >
              Cerrar
            </button>
          ) : (
            <div className="w-full bg-slate-200 text-slate-600 font-bold py-4 rounded-2xl text-center">
              {coupon.status === 'used' ? 'Cupón Usado' : 'Cupón Expirado'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CouponsPage;