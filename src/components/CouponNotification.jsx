import React, { useState, useEffect } from 'react';
import TemuCelebrationNotification from './TemuCelebrationNotification';

const CouponNotification = ({ businesses, onViewCoupon }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [show, setShow] = useState(false);
  
  // Filtrar solo negocios con cupones sin reclamar
  const unclaimedBusinesses = businesses.filter(business => 
    business.unclaimed_coupons === 0 || business.unclaimed_coupons === "0"
  );
  
  useEffect(() => {
    if (unclaimedBusinesses.length > 0) {
      setShow(true);
    } else {
      setShow(false);
    }
  }, [unclaimedBusinesses.length]);
  
  const handleNext = () => {
    if (currentIndex < unclaimedBusinesses.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };
  
  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else {
      setCurrentIndex(unclaimedBusinesses.length - 1);
    }
  };
  
  if (!show || unclaimedBusinesses.length === 0) return null;

  return (
    <TemuCelebrationNotification 
      business={unclaimedBusinesses[currentIndex]}
      onViewCoupon={onViewCoupon}
      onClose={() => setShow(false)}
      showCarousel={unclaimedBusinesses.length > 1}
      currentIndex={currentIndex}
      totalCount={unclaimedBusinesses.length}
      onNext={handleNext}
      onPrevious={handlePrevious}
    />
  );
};

export default CouponNotification;