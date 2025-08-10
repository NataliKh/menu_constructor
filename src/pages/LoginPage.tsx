import React, { useState } from 'react';
import { LoginForm } from '../features/auth';
import { testApi } from '../utils/testApi';
import styles from './LoginPage.module.css';

export const LoginPage: React.FC = () => {
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (email: string, password: string) => {
    setError(null);

    try {
      const data = await testApi.mockServer.login(email, password);
      
      // Сохранение токена
      localStorage.setItem('authToken', data.token);
      
      // Перенаправление на главную
      window.location.href = '/';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка авторизации');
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