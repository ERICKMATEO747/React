# Test Implementation - Unclaimed Coupons

## Files Created/Modified

### New Files:
1. `src/pages/CouponsPage.js` - Main coupons page with active/expired sections
2. `src/shared/hooks/useRewards.js` - Hook for managing user rewards/coupons

### Modified Files:
1. `src/features/home/components/Header.js` - Added "Premios" button when unclaimed_coupons >= 1
2. `src/features/home/components/BusinessCard.js` - Updated for unclaimed coupons logic
3. `src/features/home/components/BusinessDetailModal.js` - Updated for unclaimed coupons logic
4. `src/pages/ModernHome.js` - Integrated all unclaimed coupons functionality

## Key Features Implemented:

### ✅ 1. Header "Premios" Button
- Shows when `unclaimed_coupons >= 1` from any business
- Displays count badge if more than 1 coupon
- Navigates to CouponsPage

### ✅ 2. BusinessCard Updates
- Shows "Reclamar" badge when `unclaimed_coupons >= 1`
- Resets visit counter display to 0 when coupon available
- Changes main button to "Ver cupón" (green) instead of "Registrar visita"
- Progress bar shows 100% when coupon available

### ✅ 3. BusinessDetailModal Updates
- Shows "Premio disponible" badge when `unclaimed_coupons >= 1`
- Resets visit counter display to 0 when coupon available
- Changes main button to "Ver cupón disponible" (green)
- Progress bar shows 100% when coupon available

### ✅ 4. CouponsPage
- Lists active coupons (vigentes)
- Lists expired/used coupons (historial)
- Individual coupon cards with status indicators
- Detailed coupon modal with QR code and use functionality

### ✅ 5. Individual Coupon Display
- Modern card design with business image
- QR code display
- Coupon code display
- Terms and conditions
- Expiry date
- "Usar Cupón" functionality

### ✅ 6. API Integration
- `GET /api/rewards/user/{user_id}` - Fetch user coupons
- `POST /api/rewards/{coupon_id}/use` - Use/redeem coupon
- Handles unclaimed_coupons parameter from /businesses endpoint

## Expected API Response Format:

### /businesses endpoint should include:
```json
{
  "id": 1,
  "name": "Business Name",
  "unclaimed_coupons": 1,
  // ... other business fields
}
```

### /rewards/user/{user_id} endpoint should return:
```json
{
  "coupons": [
    {
      "id": 1,
      "business_id": 1,
      "business": {
        "name": "Business Name",
        "image_url": "...",
        "category": "..."
      },
      "reward_title": "Free Coffee",
      "reward_description": "Get a free coffee...",
      "message": "Congratulations! You earned...",
      "coupon_code": "ABC123",
      "qr_code": "data:image/png;base64,...",
      "status": "active", // or "used", "expired"
      "expires_at": "2024-12-31T23:59:59Z",
      "terms_conditions": "Valid for..."
    }
  ]
}
```

## Testing Checklist:

1. ✅ Header shows "Premios" button when unclaimed_coupons >= 1
2. ✅ BusinessCard shows "Reclamar" and "Ver cupón" when unclaimed_coupons >= 1
3. ✅ BusinessDetailModal shows coupon available state
4. ✅ CouponsPage displays active and expired coupons
5. ✅ Individual coupon modal shows all details
6. ✅ Coupon usage updates state correctly
7. ✅ Visit counter resets visually when coupon available
8. ✅ Progress bar shows 100% when coupon available

## Notes:
- All components handle null/undefined unclaimed_coupons gracefully
- Fallback behavior maintains existing functionality
- Modern UI design consistent with existing app style
- Responsive design for mobile and desktop