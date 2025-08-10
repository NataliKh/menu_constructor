import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoginForm } from '../features/auth';
import { testApi } from '../utils/testApi';
import { useAppDispatch } from '../store/hooks';
import { loginStart, loginSuccess, loginFailure } from '../store/slices/userSlice';
import { addToast } from '../store/slices/uiSlice';
import styles from './LoginPage.module.css';

export const LoginPage: React.FC = () => {
  const [error, setError] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogin = async (email: string, password: string) => {
    setError(null);
    dispatch(loginStart());

    try {
      const data = await testApi.mockServer.login(email, password);
      dispatch(loginSuccess({
        id: '1',
        username: email.split('@')[0],
        email: email,
      }));
      dispatch(addToast({
        message: 'Успешный вход в систему',
        type: 'success',
      }));
      navigate('/menus');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Ошибка авторизации';
      dispatch(loginFailure(errorMessage));
      setError(errorMessage);
      dispatch(addToast({
        message: errorMessage,
        type: 'error',
      }));
    }
  };

  return (
    <div className={styles.container}>
      <LoginForm onLogin={handleLogin} />
      {error && <div className={styles.error}>{error}</div>}
      <div className={styles.demoInfo}>
        <p><strong>Демо доступ:</strong></p>
        <p>Email: test@example.com</p>
        <p>Пароль: password123</p>
      </div>
    </div>
  );
};