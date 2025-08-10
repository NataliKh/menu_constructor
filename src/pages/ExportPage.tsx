import React from 'react';
import { useParams } from 'react-router-dom';
import { ServerExportForm } from '../features/server-export';
import { useApi } from '../hooks/useApi';
import { useMenuStorage } from '../hooks/useMenuStorage';
import type { MenuItem } from '../entities/menu/types';
import styles from './ExportPage.module.css';

export const ExportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { menus } = useMenuStorage();
  const { error, execute } = useApi<void>();

  const menu = menus.find((m) => m.id === id);

  const handleExport = async (data: {
    name: string;
    items: MenuItem[];
    endpoint: string;
    format: 'json' | 'xml' | 'csv';
  }) => {
    await execute(async () => {
      const response = await fetch(data.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}`,
        },
        body: JSON.stringify({
          name: data.name,
          items: data.items,
          format: data.format,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Ошибка экспорта');
      }

      return response.json();
    });
  };

  if (!menu) {
    return <div className={styles.error}>Меню не найдено</div>;
  }

  return (
    <div className={styles.container}>
      <ServerExportForm
        menuName={menu.name}
        menuItems={menu.items}
        onExport={handleExport}
      />
      {error && <div className={styles.error}>{error}</div>}
    </div>
  );
};