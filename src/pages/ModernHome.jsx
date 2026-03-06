import React, { useState, useEffect } from 'react';
import { FacebookIcon, InstagramIcon, TikTokIcon, LinkedInIcon, HelpIcon } from '../components/ui/SocialIcons';
import Header from '../features/home/components/Header';
import BusinessCard from '../features/home/components/BusinessCard';
import Filters from '../features/home/components/Filters';
import BusinessDetailModal from '../features/home/components/BusinessDetailModal';
import CouponsPage from './CouponsPage';
import CouponNotification from '../components/CouponNotification';
import TemuLoadingTransition from '../components/TemuLoadingTransition';
import CelebrationAnimation from '../shared/components/CelebrationAnimation';
import { useBusinesses } from '../shared/hooks/useBusinesses';
import { useVisits } from '../shared/hooks/useVisits';
import { useMunicipalities } from '../shared/hooks/useMunicipalities';
import { useProfile } from '../shared/hooks/useProfile';
import { useBusinessMenu } from '../shared/hooks/useBusinessMenu';
import { useRewards } from '../shared/hooks/useRewards';
import { getBusinessIcon, generateStampBar, fuzzyMatch } from '../shared/utils/business';
import '../styles/coupon-animations.css';
import '../styles/qr-styles.css';

// Función para detectar dispositivos móviles
const isMobileDevice = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
         (navigator.maxTouchPoints && navigator.maxTouchPoints > 2 && /MacIntel/.test(navigator.platform));
};

const ModernHome = ({ user, onLogout, onProfile, onShowHelp }) => {
  const [expandedBusiness, setExpandedBusiness] = useState(null);
  const [showQRModal, setShowQRModal] = useState(null);
  const [showMenuModal, setShowMenuModal] = useState(null);
  const [filters, setFilters] = useState({ location: '', type: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [displayedBusinesses, setDisplayedBusinesses] = useState(6);
  const [userLocation, setUserLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState('checking');
  const [showMunicipalityDropdown, setShowMunicipalityDropdown] = useState(false);
  const [municipalitySearch, setMunicipalitySearch] = useState('');
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const [locationAsked, setLocationAsked] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [qrLoading, setQrLoading] = useState(false);
  const [showBusinessDetail, setShowBusinessDetail] = useState(null);
  const [showCouponsPage, setShowCouponsPage] = useState(false);
  const [showCouponsLoading, setShowCouponsLoading] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [appReady, setAppReady] = useState(false);
  const [locationResolved, setLocationResolved] = useState(false);
  const [geocodingComplete, setGeocodingComplete] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationType, setCelebrationType] = useState('confetti');
  const [claimingReward, setClaimingReward] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // API Hooks
  const { businesses: allBusinesses, loading: businessesLoading, error: businessesError, refetch: refetchBusinesses } = useBusinesses();
  const { visits, totalVisits, createVisit, loading: visitsLoading } = useVisits();
  const { municipalities, loading: municipalitiesLoading } = useMunicipalities();
  const { profile } = useProfile();
  const { menuItems, loading: menuLoading, error: menuError } = useBusinessMenu(showMenuModal?.id);
  const { claimReward } = useRewards();

  // Calculate total coupons (both unclaimed=0 and claimed=1)
  const totalUnclaimedCoupons = allBusinesses.filter(business => 
    business.unclaimed_coupons === 0 || business.unclaimed_coupons === "0" || 
    business.unclaimed_coupons === 1 || business.unclaimed_coupons === "1"
  ).length;
  
  // Filter municipalities based on search
  const filteredMunicipalities = municipalities.filter(municipality =>
    municipality.municipio.toLowerCase().includes(municipalitySearch.toLowerCase())
  );

  // Get most recent visit data for a business
  const getBusinessVisitData = (businessId) => {
    if (!Array.isArray(visits)) return null;
    
    const businessVisits = visits.filter(visit => visit.business_id === businessId);
    if (businessVisits.length === 0) return null;
    
    const mostRecent = businessVisits.sort((a, b) => 
      new Date(b.last_visit_date) - new Date(a.last_visit_date)
    )[0];
    
    return mostRecent;
  };

  // Get business count per municipality
  const getBusinessCount = (municipio) => {
    return allBusinesses.filter(business => 
      (business.municipality || business.municipio) === municipio
    ).length;
  };

  // Get business count per category
  const getCategoryCount = (category) => {
    return allBusinesses.filter(business => business.category === category).length;
  };

  // Get unique categories
  const categories = [...new Set(allBusinesses.map(b => b.category))].filter(Boolean);
  
  // Filter categories based on search
  const filteredCategories = categories.filter(category =>
    category.toLowerCase().includes(categorySearch.toLowerCase())
  );

  // Filter businesses based on search term and filters
  const filteredBusinesses = allBusinesses.filter(business => {
    const matchesSearch = !searchTerm || 
      fuzzyMatch(business.name, searchTerm) ||
      business.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      business.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLocation = !filters.location || 
      (business.municipality || business.municipio) === filters.location;
    
    const matchesType = !filters.type || business.category === filters.type;
    
    return matchesSearch && matchesLocation && matchesType;
  });

  const businesses = filteredBusinesses.slice(0, displayedBusinesses);

  // Request user location
  const requestLocation = (isInitialLoad = false) => {
    if (navigator.geolocation) {
      setLocationLoading(true);
      
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          try {
            const response = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=es`
            );
            const data = await response.json();
            
            const detectedLocation = data.city || data.locality || data.principalSubdivision || 'Ubicación desconocida';
            
            const availableMunicipalities = municipalities.length > 0 ? municipalities.map(m => m.municipio) : [];
            const matchedMunicipality = availableMunicipalities.find(municipality => 
              detectedLocation.toLowerCase().includes(municipality.toLowerCase()) ||
              municipality.toLowerCase().includes(detectedLocation.toLowerCase())
            );
            
            if (matchedMunicipality) {
              setUserLocation(matchedMunicipality);
            } else {
              setUserLocation(`${detectedLocation} (No disponible)`);
            }
            
            setLocationPermission('granted');
            setLocationAsked(true);
            setLocationLoading(false);
            setLocationResolved(true);
            setGeocodingComplete(true);
            
            if (matchedMunicipality && !filters.location) {
              setFilters(prev => ({...prev, location: matchedMunicipality}));
            }
            
          } catch (error) {
            console.error('Reverse geocoding error:', error);
            setUserLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
            setLocationPermission('granted');
            setLocationLoading(false);
            setLocationResolved(true);
            setGeocodingComplete(true);
            setFilters(prev => ({...prev, location: ''}));
          }
        },
        (error) => {
          console.error('Geolocation error:', error);
          
          if (error.code === 1 && error.message.includes('secure origins')) {
            alert('Para usar la ubicación, necesitas acceder desde HTTPS. Usa el filtro manual de municipios.');
          }
          
          setLocationPermission('denied');
          setLocationAsked(true);
          setLocationLoading(false);
          setLocationResolved(true);
          setGeocodingComplete(true);
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 600000
        }
      );
    } else {
      setLocationPermission('denied');
      setLocationAsked(true);
      setLocationLoading(false);
      setLocationResolved(true);
      setGeocodingComplete(true);
    }
  };

  // App initialization effect
  useEffect(() => {
    const initializeApp = async () => {
      const mobile = isMobileDevice();
      setIsMobile(mobile);
      
      if (municipalities.length === 0) {
        return;
      }
      
      if (!navigator.geolocation) {
        setLocationPermission('denied');
        setLocationResolved(true);
        setGeocodingComplete(true);
        return;
      }
      
      if (mobile) {
        setLocationPermission('pending');
        setLocationResolved(true);
        setGeocodingComplete(true);
        return;
      }
      
      if (navigator.permissions) {
        try {
          const result = await navigator.permissions.query({ name: 'geolocation' });
          
          if (result.state === 'granted') {
            setLocationPermission('granted');
            requestLocation(true);
            return;
          } else if (result.state === 'denied') {
            setLocationPermission('denied');
            setLocationResolved(true);
            setGeocodingComplete(true);
            return;
          }
        } catch (error) {
          console.log('Permissions API not fully supported:', error);
        }
      }
      
      setLocationPermission('pending');
      setLocationResolved(true);
      setGeocodingComplete(true);
    };
    
    initializeApp();
  }, [municipalities]);
  
  // App ready effect
  useEffect(() => {
    if (municipalities.length > 0 && locationResolved && geocodingComplete && !businessesLoading) {
      const timer = setTimeout(() => {
        setAppReady(true);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [municipalities, locationResolved, geocodingComplete, businessesLoading]);

  // Infinite scroll effect
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.offsetHeight;
      const clientHeight = window.innerHeight;
      const scrolledToBottom = scrollTop + clientHeight >= scrollHeight - 1000;
      
      setShowScrollTop(scrollTop > 200);
      
      if (scrolledToBottom && displayedBusinesses < filteredBusinesses.length) {
        setDisplayedBusinesses(prev => {
          const newCount = Math.min(prev + 3, filteredBusinesses.length);
          return newCount;
        });
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [filteredBusinesses.length, displayedBusinesses]);

  // Scroll to top function
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const generateQR = async (businessId) => {
    setQrLoading(true);
    const business = allBusinesses.find(b => b.id === businessId);
    const visitData = {
      business_id: businessId,
      user_id: profile?.id || user?.id,
      visit_date: new Date().toISOString()
    };
    
    const result = await createVisit(visitData);
    setQrLoading(false);
    if (result.success) {
      setShowQRModal({
        qrCode: result.qrCode,
        businessId,
        businessName: business?.name || 'Negocio',
        timestamp: new Date().toISOString()
      });
      
      if (result.roundCompleted) {
        setCelebrationType('confetti');
        setShowCelebration(true);
      }
    }
  };

  const claimRewardHandler = async (businessId) => {
    setClaimingReward(true);
    
    const business = allBusinesses.find(b => b.id === businessId);
    const rewardId = business?.reward_id;
    
    if (!rewardId) {
      console.error('No reward ID found for business:', businessId);
      setClaimingReward(false);
      return;
    }
    
    const result = await claimReward(rewardId);
    setClaimingReward(false);
    
    if (result.success) {
      setCelebrationType('fireworks');
      setShowCelebration(true);
      await refetchBusinesses();
    }
  };
  
  // Handle view coupon
  const handleViewCoupon = async (businessId) => {
    setCouponLoading(true);
    try {
      const userId = profile?.id || user?.id;
      const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
      const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
      
      if (!userId || !token) {
        console.error('Missing user ID or token');
        setCouponLoading(false);
        handleShowCoupons();
        return;
      }
      
      const rewardsUrl = `${baseUrl}/rewards/user/${userId}`.replace(/\/+/g, '/').replace('http:/', 'http://');
      const rewardsResponse = await fetch(rewardsUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!rewardsResponse.ok) {
        console.error('Failed to fetch rewards');
        setCouponLoading(false);
        handleShowCoupons();
        return;
      }
      
      const rewardsData = await rewardsResponse.json();
      
      if (rewardsData.success && rewardsData.data) {
        const businessReward = rewardsData.data.vigentes?.find(reward => 
          reward.business_id === businessId
        );
        
        if (businessReward) {
          const claimUrl = `${baseUrl}/rewards/${businessReward.id}/claim`.replace(/\/+/g, '/').replace('http:/', 'http://');
          const claimResponse = await fetch(claimUrl, {
            method: 'PATCH',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          if (claimResponse.ok) {
            const businessData = allBusinesses.find(b => b.id === businessId);
            setSelectedCoupon({
              ...businessReward,
              status: 'active',
              business: {
                name: businessReward.business_name,
                category: businessData?.category,
                image_url: businessData?.image_url,
                logo: businessData?.logo
              }
            });
            setCouponLoading(false);
          } else {
            console.error('Failed to claim reward:', claimResponse.status);
            setCouponLoading(false);
            handleShowCoupons();
          }
        } else {
          setCouponLoading(false);
          handleShowCoupons();
        }
      } else {
        setCouponLoading(false);
        handleShowCoupons();
      }
    } catch (error) {
      console.error('Error in handleViewCoupon:', error);
      setCouponLoading(false);
      handleShowCoupons();
    }
  };

  // Handle coupons navigation with loading
  const handleShowCoupons = () => {
    setShowCouponsLoading(true);
  };
  
  // Show loading until app is ready
  if (!appReady || businessesLoading || municipalitiesLoading) {
    return (
      <TemuLoadingTransition 
        onComplete={() => setAppReady(true)}
      />
    );
  }
  
  // Show loading transition
  if (showCouponsLoading) {
    return (
      <TemuLoadingTransition 
        onComplete={() => {
          setShowCouponsLoading(false);
          setShowCouponsPage(true);
        }}
      />
    );
  }
  
  // Show coupons page if requested
  if (showCouponsPage) {
    return (
      <CouponsPage 
        user={user}
        onBack={() => setShowCouponsPage(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex flex-col">
      <Header 
        profile={profile}
        user={user}
        onProfile={onProfile}
        onLogout={onLogout}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        unclaimedCoupons={totalUnclaimedCoupons}
        onShowCoupons={handleShowCoupons}
      />

      {/* Main Content */}
      <div className="flex-1 px-4 py-6">

        {/* Location Status */}
        {userLocation && filters.location === userLocation && (
          <div className="mb-6 bg-gradient-to-r from-emerald-50 to-green-50 rounded-2xl p-4 border border-emerald-100 shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <p className="text-emerald-800 font-medium text-sm">Mostrando negocios en</p>
                <p className="text-emerald-600 text-sm">{userLocation}</p>
              </div>
            </div>
          </div>
        )}

        <Filters 
          filters={filters}
          setFilters={setFilters}
          showMunicipalityDropdown={showMunicipalityDropdown}
          setShowMunicipalityDropdown={setShowMunicipalityDropdown}
          municipalitySearch={municipalitySearch}
          setMunicipalitySearch={setMunicipalitySearch}
          filteredMunicipalities={filteredMunicipalities}
          allBusinesses={allBusinesses}
          showCategoryDropdown={showCategoryDropdown}
          setShowCategoryDropdown={setShowCategoryDropdown}
          categorySearch={categorySearch}
          setCategorySearch={setCategorySearch}
        />

        {/* Business Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 mb-6">
          {businesses.map(business => (
            <BusinessCard
              key={business.id}
              business={{
                ...business,
                ...getBusinessVisitData(business.id)
              }}
              onQRClick={generateQR}
              onShowDetail={setShowBusinessDetail}
              onShowMenu={setShowMenuModal}
              onViewCoupon={handleViewCoupon}
              onClaimReward={claimRewardHandler}
            />
          ))}
        </div>

        {/* Load More Button */}
        {displayedBusinesses < filteredBusinesses.length && (
          <div className="text-center mb-6">
            <button
              onClick={() => setDisplayedBusinesses(prev => Math.min(prev + 6, filteredBusinesses.length))}
              className="bg-gradient-to-r from-accent-400 to-gold-500 hover:from-accent-500 hover:to-gold-600 text-white font-bold py-3 px-8 rounded-2xl transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              Cargar más negocios ({filteredBusinesses.length - displayedBusinesses} restantes)
            </button>
          </div>
        )}

        {/* No Results Message */}
        {filteredBusinesses.length === 0 && !businessesLoading && (searchTerm || filters.location || filters.type) && (
          <div className="bg-white rounded-3xl shadow-lg p-8 text-center border border-slate-100">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">No encontramos resultados</h3>
            <p className="text-slate-600 text-sm mb-4">
              No hay negocios que coincidan con tu búsqueda
            </p>
            <div className="bg-gradient-to-r from-accent-50 to-gold-50 rounded-2xl p-4">
              <p className="text-slate-700 text-sm">
                <strong>¡Próximamente más negocios!</strong><br/>
                Estamos trabajando para sumar más establecimientos en tu zona.
              </p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {businessesLoading && (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-4 border-accent-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-600">Cargando negocios...</p>
          </div>
        )}

        {/* Error State */}
        {businessesError && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4">
            <p className="text-red-600 text-sm text-center">{businessesError}</p>
          </div>
        )}
      </div>

      {/* Menu Modal */}
      {showMenuModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="relative">
              {/* Main Image */}
              <div className="h-64 overflow-hidden rounded-t-3xl">
                {showMenuModal.image_url ? (
                  <img 
                    src={showMenuModal.image_url} 
                    alt={showMenuModal.name} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div 
                  className="w-full h-full bg-gradient-to-br from-[#111a3b] to-[#1a2347] flex items-center justify-center text-8xl text-white"
                  style={{ display: showMenuModal.image_url ? 'none' : 'flex' }}
                >
                  {getBusinessIcon(showMenuModal.category)}
                </div>
              </div>
              
              {/* Close Button */}
              <button 
                onClick={() => setShowMenuModal(null)}
                className="absolute top-4 right-4 w-10 h-10 bg-black/20 hover:bg-black/40 text-white rounded-full flex items-center justify-center transition-all"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              
              {/* Logo */}
              <div className="absolute bottom-4 left-6">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-white shadow-lg border-4 border-white">
                  {showMenuModal.logo ? (
                    <img src={showMenuModal.logo} alt={`${showMenuModal.name} logo`} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-3xl">
                      {getBusinessIcon(showMenuModal.category)}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Content */}
            <div className="p-6">
              {/* Header Info */}
              <div className="mb-6">
                <div className="flex items-start justify-between mb-3">
                  <h1 className="text-2xl font-bold text-slate-900">{showMenuModal.name}</h1>
                </div>
                
                <div className="flex items-center space-x-3 mb-4">
                  {showMenuModal.category && (
                    <span className="bg-[#111a3b] text-white px-4 py-2 rounded-full text-sm font-medium">
                      {showMenuModal.category}
                    </span>
                  )}
                  <span className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-medium">
                    Menú / Productos
                  </span>
                </div>
              </div>
            
            {menuLoading ? (
              <div className="text-center py-8">
                <div className="w-6 h-6 border-2 border-accent-400 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-slate-600 text-sm">Cargando menú...</p>
              </div>
            ) : menuError ? (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
                <div className="text-center">
                  <div className="text-3xl mb-2">⚠️</div>
                  <p className="text-red-700 text-sm font-medium">Error al cargar menú</p>
                  <p className="text-red-600 text-xs mt-1">{menuError}</p>
                </div>
              </div>
            ) : !menuItems || !Array.isArray(menuItems) || menuItems.length === 0 ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-6">
                <div className="text-center">
                  <div className="text-3xl mb-2">🚧</div>
                  <p className="text-yellow-700 text-sm font-medium">Menú no disponible</p>
                  <p className="text-yellow-600 text-xs mt-1">El negocio aún no ha subido su menú digital</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 mb-6">
                {(menuItems || []).map((item) => (
                  <div key={item.id} className="bg-slate-50 rounded-2xl p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-800 text-sm">{item.name}</h4>
                        {item.description && (
                          <p className="text-slate-600 text-xs mt-1">{item.description}</p>
                        )}
                        {item.category && (
                          <span className="inline-block bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs mt-2">
                            {item.category}
                          </span>
                        )}
                      </div>
                      <div className="ml-3">
                        <span className="font-bold text-accent-600 text-sm">${item.price}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            </div>
            
            {/* Floating Close Button */}
            <button 
              onClick={() => setShowMenuModal(null)}
              className="floating-btn fixed bottom-6 right-6 w-12 h-12 bg-white hover:bg-slate-50 text-slate-700 rounded-full shadow-lg flex items-center justify-center z-50 border border-slate-200"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full mx-4 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">¡Registra tu Visita!</h3>
            <p className="text-slate-600 text-sm mb-6">Tu código QR ha sido generado</p>
            
            <div className={`qr-container animate-in ${showQRModal.qrCode ? 'success' : 'loading'} mx-auto`} style={{ width: '200px', height: '200px' }}>
              {showQRModal.qrCode ? (
                <img 
                  src={showQRModal.qrCode} 
                  alt="QR Code"
                  style={{ width: '200px', height: '200px' }}
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <svg className="w-16 h-16 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              )}
            </div>
            
            <div className="text-xs text-slate-500 space-y-1 mb-6">
              <p className="font-medium">{showQRModal.businessName}</p>
              <p>{new Date(showQRModal.timestamp).toLocaleString()}</p>
            </div>
            
            <button
              onClick={() => setShowQRModal(null)}
              className="w-full bg-gradient-to-r from-gold-400 to-accent-500 hover:from-gold-500 hover:to-accent-600 text-white font-bold py-4 rounded-2xl transition-all shadow-lg"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Business Detail Modal */}
      {showBusinessDetail && (
        <BusinessDetailModal 
          business={{
            ...showBusinessDetail,
            ...getBusinessVisitData(showBusinessDetail.id)
          }}
          onClose={() => setShowBusinessDetail(null)}
          onQRClick={generateQR}
          onShowMenu={setShowMenuModal}
          onViewCoupon={handleViewCoupon}
          onClaimReward={claimRewardHandler}
        />
      )}

      {/* QR Generation Loading Modal */}
      {qrLoading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 text-center max-w-sm mx-4">
            <div className="w-16 h-16 border-4 border-gold-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Generando código QR</h3>
            <p className="text-slate-600 text-sm">Registrando tu visita...</p>
          </div>
        </div>
      )}

      {/* Celebration Animation */}
      <CelebrationAnimation 
        show={showCelebration}
        type={celebrationType}
        onComplete={() => setShowCelebration(false)}
      />

      {/* Footer */}
      <div className="bg-white shadow-xl p-6 w-full mt-auto">
        <div className="flex justify-center items-center space-x-6 mb-4">
          <a href="#" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-600 transition-colors">
            <FacebookIcon className="w-6 h-6" />
          </a>
          <a href="#" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-pink-600 transition-colors">
            <InstagramIcon className="w-6 h-6" />
          </a>
          <a href="#" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-black transition-colors">
            <TikTokIcon className="w-6 h-6" />
          </a>
          <a href="#" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-700 transition-colors">
            <LinkedInIcon className="w-6 h-6" />
          </a>
        </div>
        <div className="text-center">
          <button 
            onClick={onShowHelp}
            className="inline-flex items-center space-x-2 text-slate-500 hover:text-accent-500 font-medium text-sm transition-colors bg-slate-50 hover:bg-accent-50 px-4 py-2 rounded-xl"
          >
            <HelpIcon className="w-4 h-4" />
            <span>Ayuda</span>
          </button>
        </div>
      </div>

      {/* Municipality Filter Modal */}
      {showMunicipalityDropdown && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl w-full max-w-md max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-[#111a3b] to-[#1a2347]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">Seleccionar Ubicación</h3>
                <button 
                  onClick={() => {
                    setShowMunicipalityDropdown(false);
                    setMunicipalitySearch('');
                  }}
                  className="w-8 h-8 bg-white/20 hover:bg-white/30 text-white rounded-full flex items-center justify-center transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="relative">
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Buscar municipio..."
                  value={municipalitySearch}
                  onChange={(e) => setMunicipalitySearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent bg-white"
                />
              </div>
            </div>
            
            <div className="max-h-96 overflow-y-auto p-4">
              <button
                onClick={() => {
                  setFilters({...filters, location: ''});
                  setShowMunicipalityDropdown(false);
                  setMunicipalitySearch('');
                }}
                className={`w-full text-left p-4 rounded-2xl mb-2 transition-all ${
                  !filters.location 
                    ? 'bg-gradient-to-r from-[#111a3b] to-[#1a2347] text-white shadow-lg' 
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      !filters.location ? 'bg-white' : 'bg-slate-300'
                    }`}></div>
                    <span className="font-medium">Todos los municipios</span>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full ${
                    !filters.location 
                      ? 'bg-white/20 text-white' 
                      : 'bg-slate-200 text-slate-600'
                  }`}>
                    {allBusinesses.length} negocios
                  </span>
                </div>
              </button>
              
              {filteredMunicipalities.map(municipality => {
                const businessCount = getBusinessCount(municipality.municipio);
                const isSelected = filters.location === municipality.municipio;
                const isCurrentLocation = userLocation && userLocation === municipality.municipio && !userLocation.includes('No disponible');
                
                return (
                  <button
                    key={municipality.id}
                    onClick={() => {
                      setFilters({...filters, location: municipality.municipio});
                      setShowMunicipalityDropdown(false);
                      setMunicipalitySearch('');
                    }}
                    className={`w-full text-left p-4 rounded-2xl mb-2 transition-all relative ${
                      isSelected 
                        ? 'bg-gradient-to-r from-[#111a3b] to-[#1a2347] text-white shadow-lg' 
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${
                          isSelected ? 'bg-white' : 'bg-slate-300'
                        }`}></div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{municipality.municipio}</span>
                          {isCurrentLocation && (
                            <div className="flex items-center space-x-1">
                              <svg className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-green-500'}`} fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                              </svg>
                              <span className={`text-xs font-medium ${isSelected ? 'text-white' : 'text-green-600'}`}>
                                Tu ubicación
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full ${
                        isSelected 
                          ? 'bg-white/20 text-white' 
                          : 'bg-slate-200 text-slate-600'
                      }`}>
                        {businessCount} negocio{businessCount !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Category Filter Modal */}
      {showCategoryDropdown && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl w-full max-w-md max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-orange-400 to-yellow-500">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">Seleccionar Categoría</h3>
                <button 
                  onClick={() => {
                    setShowCategoryDropdown(false);
                    setCategorySearch('');
                  }}
                  className="w-8 h-8 bg-white/20 hover:bg-white/30 text-white rounded-full flex items-center justify-center transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="relative">
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Buscar categoría..."
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent bg-white"
                />
              </div>
            </div>
            
            <div className="max-h-96 overflow-y-auto p-4">
              <button
                onClick={() => {
                  setFilters({...filters, type: ''});
                  setShowCategoryDropdown(false);
                  setCategorySearch('');
                }}
                className={`w-full text-left p-4 rounded-2xl mb-2 transition-all ${
                  !filters.type 
                    ? 'bg-gradient-to-r from-orange-400 to-yellow-500 text-white shadow-lg' 
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      !filters.type ? 'bg-white' : 'bg-slate-300'
                    }`}></div>
                    <span className="font-medium">Todas las categorías</span>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full ${
                    !filters.type 
                      ? 'bg-white/20 text-white' 
                      : 'bg-slate-200 text-slate-600'
                  }`}>
                    {allBusinesses.length} negocios
                  </span>
                </div>
              </button>
              
              {filteredCategories.map(category => {
                const businessCount = getCategoryCount(category);
                const isSelected = filters.type === category;
                
                return (
                  <button
                    key={category}
                    onClick={() => {
                      setFilters({...filters, type: category});
                      setShowCategoryDropdown(false);
                      setCategorySearch('');
                    }}
                    className={`w-full text-left p-4 rounded-2xl mb-2 transition-all ${
                      isSelected 
                        ? 'bg-gradient-to-r from-orange-400 to-yellow-500 text-white shadow-lg' 
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${
                          isSelected ? 'bg-white' : 'bg-slate-300'
                        }`}></div>
                        <span className="font-medium">{category}</span>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full ${
                        isSelected 
                          ? 'bg-white/20 text-white' 
                          : 'bg-slate-200 text-slate-600'
                      }`}>
                        {businessCount} negocio{businessCount !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="floating-btn fixed bottom-6 right-6 w-12 h-12 bg-white hover:bg-slate-50 text-slate-700 rounded-full shadow-lg flex items-center justify-center z-40 border border-slate-200"
          style={{ animation: 'fadeIn 0.3s ease-in-out' }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default ModernHome;