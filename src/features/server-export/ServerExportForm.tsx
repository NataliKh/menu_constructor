import React, { useState } from 'react';
import { Input, Button, Card, Loader } from '../../shared/ui';
import type { MenuItem } from '../../entities/menu/types';
import styles from './ServerExportForm.module.css';

interface ServerExportFormProps {
  menuName: string;
  menuItems: MenuItem[];
  onExport: (data: ExportData) => Promise<void>;
}

interface ExportData {
  name: string;
  items: MenuItem[];
  endpoint: string;
  format: 'json' | 'xml' | 'csv';
}

export const ServerExportForm: React.FC<ServerExportFormProps> = ({
  menuName,
  menuItems,
  onExport,
}) => {
  const [endpoint, setEndpoint] = useState('');
  const [format, setFormat] = useState<'json' | 'xml' | 'csv'>('json');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await onExport({
        name: menuName,
        items: menuItems,
        endpoint,
        format,
      });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка экспорта');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>Экспорт меню на сервер</h2>
      
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="endpoint">URL сервера</label>
          <Input
            id="endpoint"
            type="url"
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
            placeholder="https://api.example.com/menus"
            required
            fullWidth
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="format">Формат экспорта</label>
          <select
            id="format"
            value={format}
            onChange={(e) => setFormat(e.target.value as 'json' | 'xml' | 'csv')}
            className={styles.select}
            required
          >
            <option value="json">JSON</option>
            <option value="xml">XML</option>
            <option value="csv">CSV</option>
          </select>
        </div>

        <div className={styles.info}>
          <p>Будет экспортировано: <strong>{menuName}</strong></p>
          <p>Количество пунктов: <strong>{menuItems.length}</strong></p>
        </div>

        {error && <div className={styles.error}>{error}</div>}
        {success && <div className={styles.success}>Экспорт успешно завершен!</div>}

        <Button type="submit" variant="primary" fullWidth disabled={loading}>
          {loading ? <Loader size="small" /> : 'Экспортировать'}
        </Button>
      </form>
    </Card>
  );
};