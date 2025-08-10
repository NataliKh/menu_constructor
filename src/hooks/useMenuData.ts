import { useState, useEffect } from 'react';
import type { MenuItem } from '../entities/menu';

const MENUS_KEY = "menu-constructor-menus";

export const useMenuData = () => {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMenus();
  }, []);

  const loadMenus = () => {
    try {
      const stored = localStorage.getItem(MENUS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setMenus(parsed);
      }
    } catch (error) {
      console.error('Ошибка при загрузке меню:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveMenus = (newMenus: MenuItem[]) => {
    setMenus(newMenus);
    localStorage.setItem(MENUS_KEY, JSON.stringify(newMenus));
  };

  const addMenu = (menu: MenuItem) => {
    const newMenus = [...menus, menu];
    saveMenus(newMenus);
  };

  const updateMenu = (id: string, updatedMenu: MenuItem) => {
    const newMenus = menus.map(menu => 
      menu.id === id ? updatedMenu : menu
    );
    saveMenus(newMenus);
  };

  const deleteMenu = (id: string) => {
    const newMenus = menus.filter(menu => menu.id !== id);
    saveMenus(newMenus);
  };

  const getMenuById = (id: string): MenuItem | undefined => {
    return menus.find(menu => menu.id === id);
  };

  return {
    menus,
    loading,
    addMenu,
    updateMenu,
    deleteMenu,
    getMenuById,
    saveMenus,
    loadMenus,
  };
};