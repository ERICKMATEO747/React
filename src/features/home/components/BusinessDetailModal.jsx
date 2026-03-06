import React, { useState } from 'react';

const BusinessDetailModal = ({ business, onClose, onQRClick, onShowMenu, onViewCoupon }) => {
  const [showHours, setShowHours] = useState(false);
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

  const getDayName = (day) => {
    const days = {
      'monday': 'Lunes',
      'tuesday': 'Martes', 
      'wednesday': 'Miércoles',
      'thursday': 'Jueves',
      'friday': 'Viernes',
      'saturday': 'Sábado',
      'sunday': 'Domingo'
    };
    return days[day] || day;
  };

  const getSortedDays = (openingHours) => {
    const dayOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    return dayOrder.filter(day => openingHours[day]).map(day => [day, openingHours[day]]);
  };

  const handleGetDirections = () => {
    const fullAddress = `${business.address || ''}${business.address && business.municipio ? ', ' : ''}${business.municipio || ''}, Colombia`;
    const encodedAddress = encodeURIComponent(fullAddress);
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    
    const openMapsWithLocation = (lat, lng) => {
      if (/android/i.test(userAgent)) {
        // Android - Google Maps with directions
        window.open(`https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${encodedAddress}`, '_blank');
      } else if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
        // iOS - Apple Maps with fallback
        const appleUrl = `maps://maps.apple.com/?saddr=${lat},${lng}&daddr=${encodedAddress}`;
        const googleUrl = `https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${encodedAddress}`;
        
        window.open(appleUrl, '_blank');
        setTimeout(() => window.open(googleUrl, '_blank'), 500);
      } else {
        // Desktop - Google Maps web
        window.open(`https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${encodedAddress}`, '_blank');
      }
    };
    
    const openMapsWithoutLocation = () => {
      if (/android/i.test(userAgent)) {
        window.open(`https://www.google.com/maps/dir/?api=1&origin=Mi+Ubicación&destination=${encodedAddress}`, '_blank');
      } else if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
        const appleUrl = `maps://maps.apple.com/?daddr=${encodedAddress}`;
        const googleUrl = `https://www.google.com/maps/dir/?api=1&origin=Mi+Ubicación&destination=${encodedAddress}`;
        
        window.open(appleUrl, '_blank');
        setTimeout(() => window.open(googleUrl, '_blank'), 500);
      } else {
        window.open(`https://www.google.com/maps/dir/?api=1&origin=Mi+Ubicación&destination=${encodedAddress}`, '_blank');
      }
    };
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          openMapsWithLocation(latitude, longitude);
        },
        () => {
          openMapsWithoutLocation();
        },
        { timeout: 5000, enableHighAccuracy: true }
      );
    } else {
      openMapsWithoutLocation();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="relative">
          {/* Main Image */}
          <div className="h-64 overflow-hidden rounded-t-3xl">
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
              className="w-full h-full bg-gradient-to-br from-[#111a3b] to-[#1a2347] flex items-center justify-center text-8xl text-white"
              style={{ display: business.image_url ? 'none' : 'flex' }}
            >
              {getCategoryIcon(business.category)}
            </div>
          </div>
          
          {/* Close Button */}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 bg-black/20 hover:bg-black/40 text-white rounded-full flex items-center justify-center transition-all"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          
          {/* Logo */}
          <div className="absolute bottom-4 left-6">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-white shadow-lg border-4 border-white">
              {business.logo ? (
                <img src={business.logo} alt={`${business.name} logo`} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-3xl">
                  {getCategoryIcon(business.category)}
                </div>
              )}
            </div>
          </div>
          
          {/* Open Status */}
          {isOpenNow() && (
            <div className="absolute bottom-4 right-6">
              <span className="bg-green-500 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center shadow-lg">
                <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
                Abierto ahora
              </span>
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-6">
          {/* Header Info */}
          <div className="mb-6">
            <div className="flex items-start justify-between mb-3">
              <h1 className="text-2xl font-bold text-slate-900">{business.name}</h1>
              {(business.rating !== undefined && business.rating !== null) && (
                <div className="flex items-center space-x-1">
                  <div className="flex">{renderStars(business.rating)}</div>
                  <div className="flex items-center space-x-1">
                    <span className="text-slate-600 font-medium">
                      {parseFloat(business.rating).toFixed(1)}
                    </span>
                    {parseFloat(business.rating) === 0 && (
                      <span className="text-slate-400 text-sm italic">nuevo</span>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-3 mb-4">
              {business.category && (
                <span className="bg-[#111a3b] text-white px-4 py-2 rounded-full text-sm font-medium">
                  {business.category}
                </span>
              )}
              {business.unclaimed_coupons >= 1 && (
                <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                  Premio disponible
                </span>
              )}
              {business.delivery_available === 1 && (
                <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium">
                  Entrega a domicilio disponible
                </span>
              )}
            </div>
          </div>
          
          {/* Description */}
          {business.description && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Información general</h3>
              <p className="text-slate-600 leading-relaxed">{business.description}</p>
            </div>
          )}
          
          {/* Address */}
          {(business.address || business.municipio) && (
            <div className="mb-6">
              <div className="flex items-start space-x-3 p-4 bg-slate-50 rounded-2xl">
                <svg className="w-5 h-5 text-slate-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-medium text-slate-900">Dirección</h4>
                    <button 
                      onClick={handleGetDirections}
                      className="bg-[#111a3b] hover:bg-[#1a2347] text-white font-medium py-1.5 px-3 rounded-lg text-xs transition-all duration-200 flex items-center space-x-1.5"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                      <span>Cómo llegar</span>
                    </button>
                  </div>
                  <p className="text-slate-600">
                    {business.address}{business.address && business.municipio && ', '}{business.municipio}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          {/* Visits Progress */}
          {business.visit_count !== undefined && business.visits_for_prize && (
            <div className="mb-6 p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-2xl border border-orange-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-orange-800 font-semibold flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                  {business.unclaimed_coupons >= 1 ? '0' : business.visit_count} visitas
                </span>
                <span className="text-orange-600 font-medium">
                  {business.unclaimed_coupons >= 1 ? '0' : business.visit_count}/{business.visits_for_prize}
                </span>
              </div>
              <div className="w-full bg-orange-200 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-orange-400 to-yellow-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: business.unclaimed_coupons >= 1 ? '100%' : `${Math.min((business.visit_count / business.visits_for_prize) * 100, 100)}%` }}
                ></div>
              </div>
              {business.unclaimed_coupons >= 1 ? (
                <p className="text-green-700 text-sm mt-2 font-medium flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                  ¡Cupón disponible para reclamar! 🎁
                </p>
              ) : business.visit_count >= business.visits_for_prize ? (
                <p className="text-orange-700 text-sm mt-2 font-medium">¡Premio disponible! 🎁</p>
              ) : null}
            </div>
          )}
          
          {/* Menu Button */}
          <div className="mb-6">
            <button 
              onClick={() => {
                onShowMenu && onShowMenu(business);
                onClose();
              }}
              className="w-full bg-slate-800 hover:bg-slate-950 text-white font-medium py-3 px-4 rounded-2xl text-sm transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span>Ver menú / productos</span>
            </button>
          </div>
          
          {/* Opening Hours */}
          {business.opening_hours && Object.keys(business.opening_hours).length > 0 && (
            <div className="mb-6">
              <button 
                onClick={() => setShowHours(!showHours)}
                className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 rounded-2xl transition-all duration-200 border border-blue-100 hover:border-blue-200 shadow-sm hover:shadow-md"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">Horarios de atención</h3>
                    <p className="text-sm text-slate-600">{showHours ? 'Ocultar horarios' : 'Ver horarios completos'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {isOpenNow() && (
                    <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                      Abierto
                    </span>
                  )}
                  <svg className={`w-5 h-5 text-blue-600 transition-transform duration-200 ${showHours ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>
              
              {showHours && (
                <div className="mt-3 space-y-2">
                  {getSortedDays(business.opening_hours).map(([day, hours]) => (
                    <div key={day} className="flex justify-between items-center py-2 px-4 bg-white rounded-xl border border-slate-100">
                      <span className="font-medium text-slate-700">{getDayName(day)}</span>
                      <span className="text-slate-600">{hours}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {/* Payment Methods */}
          {business.payment_methods && business.payment_methods.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-3">Métodos de pago</h3>
              <div className="flex flex-wrap gap-2">
                {business.payment_methods.map(method => (
                  <span key={method} className="bg-slate-100 text-slate-700 px-4 py-2 rounded-full text-sm font-medium capitalize">
                    {method}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {/* Contact */}
          {(business.whatsapp || business.phone || business.email) && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-3">Contacto</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {business.whatsapp && (
                  <a 
                    href={`https://wa.me/${business.whatsapp}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-green-500 hover:bg-green-600 text-white font-medium py-3 px-4 rounded-2xl text-sm transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                    </svg>
                    <span>Enviar WhatsApp</span>
                  </a>
                )}
                
                {business.phone && (
                  <a 
                    href={`tel:${business.phone}`}
                    className="bg-[#111a3b] hover:bg-[#1a2347] text-white font-medium py-3 px-4 rounded-2xl text-sm transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span>Llamar</span>
                  </a>
                )}
                
                {business.email && (
                  <a 
                    href={`mailto:${business.email}`}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-3 px-4 rounded-2xl text-sm transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span>Enviar correo</span>
                  </a>
                )}
              </div>
            </div>
          )}
          
          {/* Social Media */}
          {(business.facebook || business.instagram || business.tiktok) && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-3">Redes sociales</h3>
              <div className="flex items-center space-x-4">
                {business.facebook && (
                  <a href={business.facebook} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-600 transition-colors">
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </a>
                )}
                {business.instagram && (
                  <a href={business.instagram} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-pink-600 transition-colors">
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </a>
                )}
                {business.tiktok && (
                  <a href={business.tiktok} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-black transition-colors">
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
                    </svg>
                  </a>
                )}
              </div>
            </div>
          )}
          
          {/* Main Action Button */}
          {business.unclaimed_coupons >= 1 ? (
            <button 
              onClick={() => {
                onViewCoupon && onViewCoupon(business.id);
                onClose();
              }}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 px-6 rounded-2xl text-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-3"
            >
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              <span>Ver cupón disponible</span>
            </button>
          ) : (
            <button 
              onClick={() => {
                onQRClick && onQRClick(business.id);
                onClose();
              }}
              className="w-full bg-gradient-to-r from-orange-400 to-yellow-500 hover:from-orange-500 hover:to-yellow-600 text-white font-bold py-4 px-6 rounded-2xl text-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-3"
            >
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 3h6v6H3V3zm2 2v2h2V5H5zM3 15h6v6H3v-6zm2 2v2h2v-2H5zM15 3h6v6h-6V3zm2 2v2h2V5h-2zM11 5h2v2h-2V5zM5 11h2v2H5v-2zM11 7h2v2h-2V7zM7 13h2v2H7v-2zM13 11h2v2h-2v-2zM15 13h2v2h-2v-2zM17 15h2v2h-2v-2zM19 17h2v2h-2v-2zM13 15h2v2h-2v-2zM15 17h2v2h-2v-2zM11 19h2v2h-2v-2zM13 17h2v2h-2v-2z"/>
              </svg>
              <span>Generar QR para registrar visita</span>
            </button>
          )}
        </div>
        
        {/* Floating Close Button */}
        <button 
          onClick={onClose}
          className="floating-btn fixed bottom-6 right-6 w-12 h-12 bg-white hover:bg-slate-50 text-slate-700 rounded-full shadow-lg flex items-center justify-center z-50 border border-slate-200"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default BusinessDetailModal;