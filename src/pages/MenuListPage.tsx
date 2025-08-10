import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../shared/ui';
import type { MenuItem } from '../entities/menu/types';
import styles from './MenuListPage.module.css';

interface MenuListPageProps {
  menuList: Array<{ id: string; name: string; items: MenuItem[] }>;
  onSelectMenu: (id: string) => void;
  onDeleteMenu: (id: string) => void;
}

export const MenuListPage: React.FC<MenuListPageProps> = ({
  menuList,
  onSelectMenu,
  onDeleteMenu,
}) => {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Мои меню</h1>
      
      <div className={styles.actions}>
        <Link to="/create">
          <Button variant="primary">Создать новое меню</Button>
        </Link>
        <Link to="/import">
          <Button variant="secondary">Импортировать меню</Button>
        </Link>
      </div>

      <div className={styles.menuList}>
        {menuList.length === 0 ? (
          <div className={styles.emptyState}>
            <p>У вас еще нет меню</p>
            <Link to="/create">
              <Button variant="primary">Создать первое меню</Button>
            </Link>
          </div>
        ) : (
          <div className={styles.menuGrid}>
            {menuList.map((menu) => (
              <div key={menu.id} className={styles.menuCard}>
                <h3>{menu.name}</h3>
                <p>{menu.items.length} пунктов</p>
                <div className={styles.menuActions}>
                  <Link
                    to={`/edit/${menu.id}`}
                    onClick={() => onSelectMenu(menu.id)}
                  >
                    <Button variant="secondary" size="small">Редактировать</Button>
                  </Link>
                  <Button
                    variant="danger"
                    size="small"
                    onClick={() => onDeleteMenu(menu.id)}
                  >
                    Удалить
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};