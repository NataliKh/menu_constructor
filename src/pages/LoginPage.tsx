import React from 'react';
import { LoginForm } from '../features/auth';
import { useApi } from '../hooks/useApi';
import styles from './LoginPage.module.css';

export const LoginPage: React.FC = () => {
  const { error, execute } = useApi<void>();

  const handleLogin = async (email: string, password: string) => {
    await execute(async () => {
      // Имитация API вызова
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Неверный email или пароль');
      }

      // Сохранение токена
      const data = await response.json();
      localStorage.setItem('authToken', data.token);
      
      // Перенаправление на главную
      window.location.href = '/';
    });
  };

  return (
    <div className={styles.container}>
      <LoginForm onLogin={handleLogin} />
      {error && <div className={styles.error}>{error}</div>}
    </div>
  );
};