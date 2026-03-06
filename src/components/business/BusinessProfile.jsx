import React, { useState, useEffect } from 'react';
import { businessService } from '../../shared/services/businessApi';
import { getStoredAuth } from '../../shared/utils/auth';

const BusinessProfile = () => {
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState('success');
  const { businessId } = getStoredAuth();

  const [formData, setFormData] = useState({
    phone: '',
    email: '',
    website: '',
    facebook: '',
    instagram: '',
    whatsapp: '',
    image_url: '',
    logo: ''
  });

  const [selectedPayments, setSelectedPayments] = useState([]);
  const [selectedDelivery, setSelectedDelivery] = useState([]);
  const [workingDays, setWorkingDays] = useState([]);
  const [openingHours, setOpeningHours] = useState({});

  const paymentOptions = [
    { id: 'efectivo', label: 'Efectivo', icon: '💵', description: 'Pago en efectivo' },
    { id: 'transferencia', label: 'Transferencia', icon: '🏦', description: 'Transferencia bancaria' },
    { id: 'nequi', label: 'Nequi', icon: '📱', description: 'Pago con Nequi' },
    { id: 'tarjeta', label: 'Pago con tarjeta', icon: '💳', description: 'Tarjeta débito/crédito' }
  ];

  const deliveryOptions = [
    { id: 'pickup', label: 'Pickup', icon: '🚶', description: 'Recogida en local' },
    { id: 'domicilio', label: 'Envío a domicilio', icon: '🚚', description: 'Entrega a domicilio' },
    { id: 'local', label: 'Consumo en local', icon: '🍽️', description: 'Consumir en el local' }
  ];

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await businessService.getProfile(businessId);
      const profileData = response.data.data || response.data;
      setProfile(profileData);
      
      const newFormData = {
        phone: profileData.phone || '',
        email: profileData.email || '',
        website: profileData.website || '',
        facebook: profileData.facebook || '',
        instagram: profileData.instagram || '',
        whatsapp: profileData.whatsapp || '',
        image_url: profileData.image_url || '',
        logo: profileData.logo || ''
      };
      
      setFormData(newFormData);
      
      // Parse payment_methods - handle both array and JSON string
      let payments = [];
      if (Array.isArray(profileData.payment_methods)) {
        payments = profileData.payment_methods;
      } else if (typeof profileData.payment_methods === 'string' && profileData.payment_methods) {
        try {
          payments = JSON.parse(profileData.payment_methods);
        } catch (e) {
          payments = [];
        }
      }
      
      // Parse delivery_options - handle both array and JSON string
      let delivery = [];
      if (Array.isArray(profileData.delivery_options)) {
        delivery = profileData.delivery_options;
      } else if (typeof profileData.delivery_options === 'string' && profileData.delivery_options) {
        try {
          delivery = JSON.parse(profileData.delivery_options);
        } catch (e) {
          delivery = [];
        }
      }
      
      setSelectedPayments(payments);
      setSelectedDelivery(delivery);
      setWorkingDays(Array.isArray(profileData.working_days) ? profileData.working_days : []);
      setOpeningHours(profileData.opening_hours || {});
    } catch (err) {
      setError('Error al cargar el perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const dataToSave = {
        ...formData,
        payment_methods: selectedPayments,
        delivery_options: selectedDelivery,
        working_days: workingDays,
        opening_hours: openingHours
      };
      
      await businessService.updateProfile(businessId, dataToSave);
      setNotificationMessage('Perfil actualizado exitosamente');
      setNotificationType('success');
      setShowNotification(true);
      setEditMode(false);
      fetchProfile();
    } catch (err) {
      setNotificationMessage(err.response?.data?.message || 'Error al actualizar el perfil');
      setNotificationType('error');
      setShowNotification(true);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePaymentChange = (paymentId) => {
    setSelectedPayments(prev => 
      prev.includes(paymentId) 
        ? prev.filter(id => id !== paymentId)
        : [...prev, paymentId]
    );
  };

  const handleDeliveryChange = (deliveryId) => {
    setSelectedDelivery(prev => 
      prev.includes(deliveryId) 
        ? prev.filter(id => id !== deliveryId)
        : [...prev, deliveryId]
    );
  };

  const handleWorkingDayChange = (day) => {
    setWorkingDays(prev => 
      prev.includes(day) 
        ? prev.filter(d => d !== day)
        : [...prev, day]
    );
  };

  const handleHourChange = (day, value) => {
    setOpeningHours(prev => ({
      ...prev,
      [day]: value
    }));
  };

  const daysOfWeek = [
    { id: 'monday', label: 'Lunes', icon: '📅' },
    { id: 'tuesday', label: 'Martes', icon: '📅' },
    { id: 'wednesday', label: 'Miércoles', icon: '📅' },
    { id: 'thursday', label: 'Jueves', icon: '📅' },
    { id: 'friday', label: 'Viernes', icon: '📅' },
    { id: 'saturday', label: 'Sábado', icon: '📅' },
    { id: 'sunday', label: 'Domingo', icon: '📅' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Business Profile Card - Non-editable */}
      <div className="bg-gradient-to-br from-slate-50 to-white rounded-3xl p-8 border border-slate-200 shadow-sm">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
              <span className="text-2xl text-white">🏪</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800 mb-1">Información del Negocio</h2>
              <p className="text-slate-600">Datos principales registrados en el sistema</p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-slate-500 text-sm">
              <span>🏢</span>
              <span>Nombre del Negocio</span>
            </div>
            <p className="text-xl font-semibold text-slate-800">{profile?.name || 'No especificado'}</p>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-slate-500 text-sm">
              <span>📍</span>
              <span>Dirección</span>
            </div>
            <p className="text-xl font-semibold text-slate-800">{profile?.address || 'No especificada'}</p>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-slate-500 text-sm">
              <span>🌎</span>
              <span>Municipio</span>
            </div>
            <p className="text-xl font-semibold text-slate-800">{profile?.municipio || 'No especificado'}</p>
          </div>
        </div>
      </div>

      {/* Editable Information */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-8 py-6 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-800 mb-1">Información de Contacto</h3>
              <p className="text-slate-600">Gestiona los datos de contacto y servicios de tu negocio</p>
            </div>
            
            {!editMode ? (
              <button
                onClick={() => setEditMode(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2"
              >
                <span>✏️</span>
                <span>Editar Información</span>
              </button>
            ) : (
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setEditMode(false);
                    setError('');
                    setSuccess('');
                    fetchProfile();
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-3 rounded-xl font-semibold transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-xl font-semibold transition-all disabled:opacity-50 flex items-center space-x-2"
                >
                  <span>💾</span>
                  <span>Guardar Cambios</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="p-8">
          <form className="space-y-8">
            {/* Contact Information */}
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-slate-800 flex items-center space-x-2">
                <span>📞</span>
                <span>Información de Contacto</span>
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                    <span>📱</span>
                    <span>Teléfono Principal</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!editMode}
                    className={`w-full px-4 py-4 rounded-xl border transition-all ${
                      editMode 
                        ? 'border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 bg-white' 
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    } focus:outline-none`}
                    placeholder="+57 300 123 4567"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                    <span>📧</span>
                    <span>Correo Electrónico</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!editMode}
                    className={`w-full px-4 py-4 rounded-xl border transition-all ${
                      editMode 
                        ? 'border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 bg-white' 
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    } focus:outline-none`}
                    placeholder="contacto@negocio.com"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                    <span>💬</span>
                    <span>WhatsApp</span>
                  </label>
                  <input
                    type="tel"
                    name="whatsapp"
                    value={formData.whatsapp}
                    onChange={handleChange}
                    disabled={!editMode}
                    className={`w-full px-4 py-4 rounded-xl border transition-all ${
                      editMode 
                        ? 'border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 bg-white' 
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    } focus:outline-none`}
                    placeholder="+57 300 123 4567"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                    <span>🌐</span>
                    <span>Sitio Web</span>
                  </label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    disabled={!editMode}
                    className={`w-full px-4 py-4 rounded-xl border transition-all ${
                      editMode 
                        ? 'border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 bg-white' 
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    } focus:outline-none`}
                    placeholder="www.negocio.com"
                  />
                </div>
              </div>
            </div>

            {/* Social Media */}
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-slate-800 flex items-center space-x-2">
                <span>📱</span>
                <span>Redes Sociales</span>
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                    <span>📘</span>
                    <span>Facebook</span>
                  </label>
                  <input
                    type="text"
                    name="facebook"
                    value={formData.facebook}
                    onChange={handleChange}
                    disabled={!editMode}
                    className={`w-full px-4 py-4 rounded-xl border transition-all ${
                      editMode 
                        ? 'border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 bg-white' 
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    } focus:outline-none`}
                    placeholder="@negocio"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                    <span>📷</span>
                    <span>Instagram</span>
                  </label>
                  <input
                    type="text"
                    name="instagram"
                    value={formData.instagram}
                    onChange={handleChange}
                    disabled={!editMode}
                    className={`w-full px-4 py-4 rounded-xl border transition-all ${
                      editMode 
                        ? 'border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 bg-white' 
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    } focus:outline-none`}
                    placeholder="@negocio"
                  />
                </div>
              </div>
            </div>

            {/* Services */}
            <div className="space-y-8">
              <h4 className="text-lg font-semibold text-slate-800 flex items-center space-x-2">
                <span>🛍️</span>
                <span>Servicios y Opciones</span>
              </h4>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Payment Methods */}
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="text-xl">💳</span>
                    <h5 className="text-lg font-semibold text-slate-800">Métodos de Pago</h5>
                  </div>
                  
                  {editMode ? (
                    <div className="space-y-3">
                      {paymentOptions.map((option) => (
                        <label key={option.id} className="flex items-center space-x-3 p-3 rounded-xl hover:bg-white transition-colors cursor-pointer group">
                          <div className="relative">
                            <input
                              type="checkbox"
                              checked={selectedPayments.includes(option.id)}
                              onChange={() => handlePaymentChange(option.id)}
                              className="w-5 h-5 text-blue-600 bg-white border-2 border-slate-300 rounded focus:ring-blue-500 focus:ring-2"
                            />
                          </div>
                          <div className="flex items-center space-x-3 flex-1">
                            <span className="text-2xl">{option.icon}</span>
                            <div>
                              <p className="font-medium text-slate-800 group-hover:text-blue-600 transition-colors">{option.label}</p>
                              <p className="text-sm text-slate-500">{option.description}</p>
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedPayments.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {selectedPayments.map((paymentId) => {
                            const option = paymentOptions.find(opt => opt.id === paymentId);
                            return option ? (
                              <div key={paymentId} className="bg-blue-100 text-blue-800 px-3 py-2 rounded-full text-sm flex items-center space-x-2">
                                <span>{option.icon}</span>
                                <span>{option.label}</span>
                              </div>
                            ) : (
                              <div key={paymentId} className="bg-blue-100 text-blue-800 px-3 py-2 rounded-full text-sm">
                                {paymentId}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <span className="text-slate-400 text-3xl block mb-2">💳</span>
                          <p className="text-slate-500 text-sm">No hay métodos de pago configurados</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                
                {/* Delivery Options */}
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="text-xl">🚚</span>
                    <h5 className="text-lg font-semibold text-slate-800">Opciones de Entrega</h5>
                  </div>
                  
                  {editMode ? (
                    <div className="space-y-3">
                      {deliveryOptions.map((option) => (
                        <label key={option.id} className="flex items-center space-x-3 p-3 rounded-xl hover:bg-white transition-colors cursor-pointer group">
                          <div className="relative">
                            <input
                              type="checkbox"
                              checked={selectedDelivery.includes(option.id)}
                              onChange={() => handleDeliveryChange(option.id)}
                              className="w-5 h-5 text-green-600 bg-white border-2 border-slate-300 rounded focus:ring-green-500 focus:ring-2"
                            />
                          </div>
                          <div className="flex items-center space-x-3 flex-1">
                            <span className="text-2xl">{option.icon}</span>
                            <div>
                              <p className="font-medium text-slate-800 group-hover:text-green-600 transition-colors">{option.label}</p>
                              <p className="text-sm text-slate-500">{option.description}</p>
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedDelivery.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {selectedDelivery.map((deliveryId) => {
                            const option = deliveryOptions.find(opt => opt.id === deliveryId);
                            return option ? (
                              <div key={deliveryId} className="bg-green-100 text-green-800 px-3 py-2 rounded-full text-sm flex items-center space-x-2">
                                <span>{option.icon}</span>
                                <span>{option.label}</span>
                              </div>
                            ) : (
                              <div key={deliveryId} className="bg-green-100 text-green-800 px-3 py-2 rounded-full text-sm">
                                {deliveryId}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <span className="text-slate-400 text-3xl block mb-2">🚚</span>
                          <p className="text-slate-500 text-sm">No hay opciones de entrega configuradas</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="space-y-8">
              <h4 className="text-lg font-semibold text-slate-800 flex items-center space-x-2">
                <span>🖼️</span>
                <span>Imágenes del Negocio</span>
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Logo */}
                <div className="space-y-4">
                  <label className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                    <span>🏷️</span>
                    <span>Logo del Negocio</span>
                  </label>
                  
                  <div className="flex items-start space-x-4">
                    <div className="w-20 h-20 bg-slate-100 rounded-xl flex items-center justify-center overflow-hidden">
                      {formData.logo ? (
                        <img src={formData.logo} alt="Logo" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-slate-400 text-xl">🏷️</span>
                      )}
                    </div>
                    
                    <div className="flex-1 space-y-2">
                      <input
                        type="url"
                        name="logo"
                        value={formData.logo}
                        onChange={handleChange}
                        disabled={!editMode}
                        className={`w-full px-4 py-3 rounded-xl border transition-all ${
                          editMode 
                            ? 'border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 bg-white' 
                            : 'border-slate-200 bg-slate-50 text-slate-600'
                        } focus:outline-none`}
                        placeholder="https://ejemplo.com/logo.jpg"
                      />
                    </div>
                  </div>
                </div>
                
                {/* Business Image */}
                <div className="space-y-4">
                  <label className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                    <span>🖼️</span>
                    <span>Imagen del Negocio</span>
                  </label>
                  
                  <div className="flex items-start space-x-4">
                    <div className="w-20 h-20 bg-slate-100 rounded-xl flex items-center justify-center overflow-hidden">
                      {formData.image_url ? (
                        <img src={formData.image_url} alt="Negocio" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-slate-400 text-xl">🏪</span>
                      )}
                    </div>
                    
                    <div className="flex-1 space-y-2">
                      <input
                        type="url"
                        name="image_url"
                        value={formData.image_url}
                        onChange={handleChange}
                        disabled={!editMode}
                        className={`w-full px-4 py-3 rounded-xl border transition-all ${
                          editMode 
                            ? 'border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 bg-white' 
                            : 'border-slate-200 bg-slate-50 text-slate-600'
                        } focus:outline-none`}
                        placeholder="https://ejemplo.com/imagen.jpg"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Opening Hours */}
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-slate-800 flex items-center space-x-2">
                <span>🕒</span>
                <span>Horarios de Atención</span>
              </h4>
              
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="space-y-4">
                  {daysOfWeek.map((day) => (
                    <div key={day.id} className="flex items-center space-x-4 p-3 rounded-xl hover:bg-white transition-colors">
                      <div className="flex items-center space-x-3 w-32">
                        {editMode ? (
                          <label className="flex items-center space-x-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={workingDays.includes(day.id)}
                              onChange={() => handleWorkingDayChange(day.id)}
                              className="w-4 h-4 text-blue-600 bg-white border-2 border-slate-300 rounded focus:ring-blue-500 focus:ring-2"
                            />
                            <span className="text-sm font-medium text-slate-700">{day.label}</span>
                          </label>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <span className={`w-3 h-3 rounded-full ${
                              workingDays.includes(day.id) ? 'bg-green-500' : 'bg-slate-300'
                            }`}></span>
                            <span className="text-sm font-medium text-slate-700">{day.label}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        {workingDays.includes(day.id) ? (
                          <input
                            type="text"
                            value={openingHours[day.id] || ''}
                            onChange={(e) => handleHourChange(day.id, e.target.value)}
                            disabled={!editMode}
                            className={`w-full px-3 py-2 rounded-lg border text-sm transition-all ${
                              editMode 
                                ? 'border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white' 
                                : 'border-slate-200 bg-slate-100 text-slate-600'
                            } focus:outline-none`}
                            placeholder="06:00-18:00"
                          />
                        ) : (
                          <span className="text-slate-400 text-sm italic">Cerrado</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
                {!editMode && workingDays.length === 0 && (
                  <div className="text-center py-6">
                    <span className="text-slate-400 text-3xl block mb-2">🕒</span>
                    <p className="text-slate-500 text-sm">No hay horarios configurados</p>
                  </div>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Loading Modal */}
      {saving && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 shadow-2xl">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-700 font-medium">Guardando información...</p>
            </div>
          </div>
        </div>
      )}

      {/* Notification Modal */}
      {showNotification && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl transform transition-all duration-300">
            <div className="text-center">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                notificationType === 'success' ? 'bg-green-100' : 'bg-red-100'
              }`}>
                <span className="text-3xl">
                  {notificationType === 'success' ? '✅' : '⚠️'}
                </span>
              </div>
              <h3 className={`text-lg font-semibold mb-2 ${
                notificationType === 'success' ? 'text-green-800' : 'text-red-800'
              }`}>
                {notificationType === 'success' ? 'Perfil Actualizado' : 'Error'}
              </h3>
              <p className="text-slate-600 mb-6">{notificationMessage}</p>
              <button
                onClick={() => setShowNotification(false)}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  notificationType === 'success' 
                    ? 'bg-green-500 hover:bg-green-600 text-white' 
                    : 'bg-red-500 hover:bg-red-600 text-white'
                }`}
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Legacy Messages */}
      {error && !showNotification && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center space-x-3">
          <span className="text-red-500 text-xl">⚠️</span>
          <p className="text-red-700 font-medium">{error}</p>
        </div>
      )}

      {success && !showNotification && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center space-x-3">
          <span className="text-green-500 text-xl">✅</span>
          <p className="text-green-700 font-medium">{success}</p>
        </div>
      )}
    </div>
  );
};

export default BusinessProfile;