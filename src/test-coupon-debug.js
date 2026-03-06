// Test para verificar funcionalidad de cupones
// Ejecutar en consola del navegador

console.log('=== TEST CUPONES DEBUG ===');

// 1. Verificar que el negocio tiene unclaimed_coupons
const testBusiness = {
  id: 2,
  name: "Café Vanilla",
  unclaimed_coupons: 1,
  visit_count: 6,
  visits_for_prize: 6
};

console.log('Business test:', testBusiness);
console.log('¿Tiene cupones sin reclamar?', testBusiness.unclaimed_coupons >= 1);

// 2. Simular llamada API
const testApiCall = async () => {
  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/rewards/user/1`);
    console.log('API Response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('API Data:', data);
      return data;
    }
  } catch (error) {
    console.error('API Error:', error);
  }
};

// 3. Verificar elementos DOM
const checkDOMElements = () => {
  const premiosButton = document.querySelector('button:contains("Premios")');
  const verCuponButtons = document.querySelectorAll('button:contains("Ver cupón")');
  const reclamarTexts = document.querySelectorAll('*:contains("Reclamar")');
  
  console.log('Botón Premios encontrado:', !!premiosButton);
  console.log('Botones Ver cupón encontrados:', verCuponButtons.length);
  console.log('Textos Reclamar encontrados:', reclamarTexts.length);
};

// Ejecutar tests
testApiCall();
checkDOMElements();

console.log('=== FIN TEST ===');