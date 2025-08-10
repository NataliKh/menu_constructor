import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleSheetsImport } from '../features/google-sheets-import/GoogleSheetsImport';
import { Input, Button } from '../shared/ui';
import type { MenuItem } from '../entities/menu/types';
import styles from './MenuImportPage.module.css';

interface MenuImportPageProps {
  onImportMenu: (name: string, items: MenuItem[]) => void;
}

export const MenuImportPage: React.FC<MenuImportPageProps> = ({
  onImportMenu,
}) => {
  const navigate = useNavigate();
  const [menuName, setMenuName] = useState('');

  const handleImport = (items: MenuItem[], name?: string) => {
    const finalName = name || menuName || 'Новое меню';
    onImportMenu(finalName, items);
    navigate('/');
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Импорт меню</h1>
        <Button variant="ghost" onClick={() => navigate('/')}>
          ← Назад к списку
        </Button>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="menuName">Название меню (опционально)</label>
        <Input
          id="menuName"
          type="text"
          value={menuName}
          onChange={(e) => setMenuName(e.target.value)}
          placeholder="Введите название для нового меню"
          fullWidth
        />
      </div>

      <div className={styles.importContainer}>
        <GoogleSheetsImport onImport={handleImport} />
      </div>
    </div>
  );
};