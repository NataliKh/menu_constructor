import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MenuEditor } from '../widgets/menu-editor/MenuEditor';
import { Input, Button } from '../shared/ui';
import type { MenuItem } from '../entities/menu/types';
import styles from './MenuEditPage.module.css';

interface MenuEditPageProps {
  menus: Array<{ id: string; name: string; items: MenuItem[] }>;
  onSaveMenu: (id: string, name: string, items: MenuItem[]) => void;
}

export const MenuEditPage: React.FC<MenuEditPageProps> = ({
  menus,
  onSaveMenu,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [menuName, setMenuName] = useState('');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    if (id) {
      const menu = menus.find(m => m.id === id);
      if (menu) {
        setMenuName(menu.name);
        setMenuItems(menu.items);
      }
    }
  }, [id, menus]);

  const handleSave = () => {
    if (id) {
      onSaveMenu(id, menuName, menuItems);
      navigate('/');
    }
  };

  const handleCancel = () => {
    navigate('/');
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Редактирование меню</h1>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={handleCancel}>
            Отмена
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Сохранить
          </Button>
        </div>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="menuName">Название меню</label>
        <Input
          id="menuName"
          type="text"
          value={menuName}
          onChange={(e) => setMenuName(e.target.value)}
          placeholder="Введите название меню"
          fullWidth
        />
      </div>

      <div className={styles.editorContainer}>
        <MenuEditor value={menuItems} onChange={setMenuItems} />
      </div>
    </div>
  );
};