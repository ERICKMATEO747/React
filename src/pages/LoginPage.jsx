import React from 'react';
import { useNavigate } from 'react-router-dom';
import ModernLoginForm from '../features/auth/components/ModernLoginForm.jsx';
import { apiService } from '../shared/services/api';
import { setStoredAuth, getStoredAuth, getRedirectPath, isValidUserType } from '../shared/utils/auth';

const LoginPage = () => {
  const navigate = useNavigate();

  const handleLogin = async (credentials) => {
    try {
      const response = await apiService.login(credentials);
      const { access_token, user } = response.data.data;
      const user_type = user.user_type;
      const business_id = user.business_id;

      if (!access_token || !isValidUserType(user_type)) {
        throw new Error('Respuesta de login inválida');
      }

      // Store authentication data
      setStoredAuth(access_token, user_type, business_id);

      // Store user data for compatibility
      localStorage.setItem('flevo_user', JSON.stringify({
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        telefono: user.telefono,
        user_type,
        business_id
      }));

      // Redirect based on user type
      const redirectPath = getRedirectPath(user_type);
      navigate(redirectPath, { replace: true });

    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al iniciar sesión');
    }
  };

  return (
    <ModernLoginForm
      onLogin={handleLogin}
      onShowRegister={() => {/* TODO: Implement register */}}
      onShowForgotPassword={() => {/* TODO: Implement forgot password */}}
      onShowHelp={() => {/* TODO: Implement help */}}
    />
  );
};

export default LoginPage;