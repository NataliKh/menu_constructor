import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../shared/ui';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { selectAllMenus, deleteMenu, setCurrentMenu } from '../store/slices/menuSlice';
import type { MenuTree } from '../entities/menu/types';
import styles from './MenuListPage.module.css';

export const MenuListPage: React.FC = () => {
  const menuList = useAppSelector(selectAllMenus);
  const dispatch = useAppDispatch();

  const handleSelectMenu = (id: string) => {
    const menu = menuList.find((menu: MenuTree) => menu.id === id);
    if (menu) {
      dispatch(setCurrentMenu(menu));
    }
  };

  const handleDeleteMenu = (id: string) => {
    if (window.confirm('Вы уверены, что хотите удалить это меню?')) {
      dispatch(deleteMenu(id));
    }
  };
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
            {menuList.map((menu: MenuTree) => (
              <div key={menu.id} className={styles.menuCard}>
                <h3>{menu.name}</h3>
                <p>{menu.items.length} пунктов</p>
                <div className={styles.menuActions}>
                  <Link
                    to={`/edit/${menu.id}`}
                    onClick={() => handleSelectMenu(menu.id)}
                  >
                    <Button variant="secondary" size="small">Редактировать</Button>
                  </Link>
                  <Button
                    variant="danger"
                    size="small"
                    onClick={() => handleDeleteMenu(menu.id)}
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