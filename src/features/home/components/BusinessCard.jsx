import React from 'react';

const BusinessCard = ({ business, onQRClick, onShowDetail, onShowMenu, onViewCoupon }) => {
  // Check if business is open now
  const isOpenNow = () => {
    if (!business.opening_hours || !business.working_days) return false;
    
    const now = new Date();
    const currentDay = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()];
    
    if (!business.working_days.includes(currentDay)) return false;
    
    const todayHours = business.opening_hours[currentDay];
    if (!todayHours) return false;
    
    const [openTime, closeTime] = todayHours.split('-');
    const currentTime = now.getHours() * 100 + now.getMinutes();
    const openTimeNum = parseInt(openTime.replace(':', ''));
    const closeTimeNum = parseInt(closeTime.replace(':', ''));
    
    return currentTime >= openTimeNum && currentTime <= closeTimeNum;
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    const icons = {
      'Restaurante': '🍽️',
      'Cafetería': '☕',
      'Ropa': '👕',
      'Librería': '📚',
      'Gimnasio': '💪',
      'Heladería': '🍦',
      'Farmacia': '💊',
      'Deportes': '⚽'
    };
    return icons[category] || '🏪';
  };

  // Render stars for rating
  const renderStars = (rating) => {
    if (rating === undefined || rating === null) return null;
    
    const stars = [];
    const numRating = parseFloat(rating);
    const fullStars = Math.floor(numRating);
    const hasHalfStar = numRating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={`full-${i}`} className="text-yellow-400">★</span>);
    }
    
    // Half star
    if (hasHalfStar) {
      stars.push(<span key="half" className="text-yellow-400">☆</span>);
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className="text-slate-300">☆</span>);
    }
    
    return stars;
  };

  return (
    <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-fit">
      {/* Main Image */}
      <div className="relative h-40 md:h-48 overflow-hidden">
        {business.image_url ? (
          <img 
            src={business.image_url} 
            alt={business.name} 
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div 
          className="w-full h-full bg-gradient-to-br from-[#111a3b] to-[#1a2347] flex items-center justify-center text-6xl text-white"
          style={{ display: business.image_url ? 'none' : 'flex' }}
        >
          {getCategoryIcon(business.category)}
        </div>
        
        {/* Logo overlay */}
        <div className="absolute top-4 left-4">
          <div className="w-16 h-16 rounded-full overflow-hidden bg-white shadow-lg border-2 border-white">
            {business.logo ? (
              <img src={business.logo} alt={`${business.name} logo`} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-2xl">
                {getCategoryIcon(business.category)}
              </div>
            )}
          </div>
        </div>
        
        {/* Open/Closed status */}
        {business.opening_hours && business.working_days && (
          <div className="absolute top-4 right-4">
            {isOpenNow() ? (
              <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center shadow-lg">
                <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
                Abierto ahora
              </span>
            ) : (
              <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center shadow-lg">
                <div className="w-2 h-2 bg-white rounded-full mr-2"></div>
                Cerrado
              </span>
            )}
          </div>
        )}
        
        {/* Delivery badge */}
        {business.delivery_available === 1 && (
          <div className="absolute bottom-4 right-4">
            <span className="bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-medium shadow-lg">
              Domicilio
            </span>
          </div>
        )}
      </div>
      
      {/* Content */}
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-slate-900 text-xl mb-1">{business.name}</h3>
            <div className="flex items-center space-x-3">
              {business.category && (
                <span className="bg-[#111a3b] text-white px-3 py-1 rounded-full text-xs font-medium">
                  {business.category}
                </span>
              )}
              {(business.rating !== undefined && business.rating !== null) && (
                <div className="flex items-center space-x-1">
                  <div className="flex">{renderStars(business.rating)}</div>
                  <div className="flex items-center space-x-1">
                    <span className="text-slate-600 text-sm font-medium">
                      {parseFloat(business.rating).toFixed(1)}
                    </span>
                    {parseFloat(business.rating) === 0 && (
                      <span className="text-slate-400 text-xs italic">nuevo</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Description */}
        {business.description && (
          <p className="text-slate-600 text-sm mb-4 line-clamp-2">{business.description}</p>
        )}
        
        {/* Address */}
        {(business.address || business.municipio) && (
          <div className="flex items-center text-slate-600 text-sm mb-4">
            <svg className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            <span className="truncate">
              {business.address}{business.address && business.municipio && ', '}{business.municipio}
            </span>
          </div>
        )}
        
        {/* Payment methods */}
        {business.payment_methods && business.payment_methods.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {business.payment_methods.slice(0, 4).map(method => {
              const paymentIcons = {
                'efectivo': '💵',
                'transferencia': '🏦',
                'nequi': '📱',
                'tarjeta': '💳'
              };
              
              const paymentLabels = {
                'efectivo': 'Efectivo',
                'transferencia': 'Transferencia',
                'nequi': 'Nequi',
                'tarjeta': 'Tarjeta'
              };
              
              return (
                <span key={method} className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium">
                  {paymentIcons[method] || '💳'} {paymentLabels[method] || method}
                </span>
              );
            })}
            {business.payment_methods.length > 4 && (
              <span className="bg-blue-100 text-blue-500 px-2 py-1 rounded-full text-xs">
                +{business.payment_methods.length - 4}
              </span>
            )}
          </div>
        )}
        
        {/* Delivery options */}
        {(() => {
          let deliveryOptions = [];
          
          // Parse delivery_options - handle both array and JSON string
          if (Array.isArray(business.delivery_options)) {
            deliveryOptions = business.delivery_options;
          } else if (typeof business.delivery_options === 'string' && business.delivery_options) {
            try {
              deliveryOptions = JSON.parse(business.delivery_options);
            } catch (e) {
              deliveryOptions = [];
            }
          }
          
          const deliveryIcons = {
            'pickup': '🚶',
            'domicilio': '🚚',
            'local': '🍽️'
          };
          
          const deliveryLabels = {
            'pickup': 'Pickup',
            'domicilio': 'Domicilio',
            'local': 'En local'
          };
          
          return deliveryOptions.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-4">
              {deliveryOptions.slice(0, 3).map(option => (
                <span key={option} className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">
                  {deliveryIcons[option] || '📦'} {deliveryLabels[option] || option}
                </span>
              ))}
              {deliveryOptions.length > 3 && (
                <span className="bg-green-100 text-green-500 px-2 py-1 rounded-full text-xs">
                  +{deliveryOptions.length - 3}
                </span>
              )}
            </div>
          );
        })()}
        
        {/* Visits Progress with Rounds */}
        {(() => {
          // Usar campos del servicio visits con fallbacks para negocios sin visitas
          const currentRound = business.round_number || 1;
          const visitsInRound = business.progress_in_round || 0;
          const maxVisits = business.max_visits_per_round || business.visits_for_prize || 6;
          
          // Condiciones exactas para mostrar botón de reclamar
          const canClaimReward = (
            visitsInRound === maxVisits && 
            business.is_reward_claimed === 0 && 
            business.unclaimed_coupons > 0
          );
          
          return (
            <div className="mb-4 p-3 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-2xl border border-orange-100">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {currentRound > 1 && (
                    <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs font-medium flex items-center">
                      ⭐ Ronda {currentRound}
                    </span>
                  )}
                  <span className="text-orange-800 font-semibold text-sm flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                    {visitsInRound} visitas
                  </span>
                </div>
                <span className="text-orange-600 text-xs font-medium">
                  {visitsInRound}/{maxVisits}
                </span>
              </div>
              <div className="w-full bg-orange-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${
                    canClaimReward 
                      ? 'bg-gradient-to-r from-yellow-400 to-orange-500' 
                      : 'bg-gradient-to-r from-orange-400 to-yellow-500'
                  }`}
                  style={{ width: `${Math.min((visitsInRound / maxVisits) * 100, 100)}%` }}
                ></div>
              </div>
              {canClaimReward ? (
                <p className="text-blue-700 text-xs mt-1 font-medium flex items-center">
                  <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  {currentRound > 1 
                    ? `Reclama tu premio de la ronda ${currentRound} 🎆`
                    : 'Reclama tu premio 🎆'
                  }
                </p>
              ) : business.unclaimed_coupons === 0 ? (
                null
              ) : (
                <p className="text-slate-600 text-xs mt-1">
                  ¡Sigue visitando para desbloquear tu premio!
                </p>
              )}
            </div>
          );
        })()}
        
        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <button 
            onClick={() => onShowDetail && onShowDetail(business)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2 px-3 rounded-xl text-xs transition-all duration-200 flex items-center justify-center space-x-1"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Info</span>
          </button>
          
          <button 
            onClick={() => onShowMenu && onShowMenu(business)}
            className="bg-slate-800 hover:bg-slate-950 text-white font-medium py-2 px-3 rounded-xl text-xs transition-all duration-200 flex items-center justify-center space-x-1"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <span>Menú</span>
          </button>
        </div>
        
        {/* Main Action Button */}
        {(() => {
          // Condiciones exactas para mostrar botón de reclamar
          const canClaimReward = (
            business.progress_in_round === business.max_visits_per_round && 
            business.is_reward_claimed === 0 && 
            business.unclaimed_coupons > 0
          );
          
          if (canClaimReward) {
            return (
              <button 
                onClick={() => onClaimReward && onClaimReward(business.id)}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-3 px-4 rounded-xl text-xs shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-2 animate-pulse"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                <span>🎆 Reclamar Premio</span>
              </button>
            );
          } else if (business.unclaimed_coupons === 0) {
            return null; // No mostrar ningún botón si unclaimed_coupons = 0
          } else {
            return (
              <button 
                onClick={() => onQRClick && onQRClick(business.id)}
                className="w-full bg-gradient-to-r from-orange-400 to-yellow-500 hover:from-orange-500 hover:to-yellow-600 text-white font-semibold py-3 px-4 rounded-xl text-xs shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M3 3h6v6H3V3zm2 2v2h2V5H5zM3 15h6v6H3v-6zm2 2v2h2v-2H5zM15 3h6v6h-6V3zm2 2v2h2V5h-2zM11 5h2v2h-2V5zM5 11h2v2H5v-2zM11 7h2v2h-2V7zM7 13h2v2H7v-2zM13 11h2v2h-2v-2zM15 13h2v2h-2v-2zM17 15h2v2h-2v-2zM19 17h2v2h-2v-2zM13 15h2v2h-2v-2zM15 17h2v2h-2v-2zM11 19h2v2h-2v-2zM13 17h2v2h-2v-2z"/>
                </svg>
                <span>Registrar visita</span>
              </button>
            );
          }
        })()}
      </div>
    </div>
  );
};

export default BusinessCard;