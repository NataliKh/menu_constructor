import { useState, useEffect } from 'react';
import type { MenuItem } from '../entities/menu/types';

export interface Menu {
  id: string;
  name: string;
  items: MenuItem[];
  createdAt: string;
  updatedAt: string;
}

export function useLegacyMenuStorage() {
  const [menus, setMenus] = useState<Menu[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('menus');
    if (stored) {
      setMenus(JSON.parse(stored));
    }
  }, []);

  const saveMenu = (menu: Omit<Menu, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newMenu: Menu = {
      ...menu,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    const updated = [...menus, newMenu];
    setMenus(updated);
    localStorage.setItem('menus', JSON.stringify(updated));
    return newMenu;
  };

  const updateMenu = (id: string, updates: Partial<Omit<Menu, 'id' | 'createdAt'>>) => {
    const updated = menus.map(menu => 
      menu.id === id 
        ? { ...menu, ...updates, updatedAt: new Date().toISOString() }
        : menu
    );
    setMenus(updated);
    localStorage.setItem('menus', JSON.stringify(updated));
  };

  const deleteMenu = (id: string) => {
    const updated = menus.filter(menu => menu.id !== id);
    setMenus(updated);
    localStorage.setItem('menus', JSON.stringify(updated));
  };

  return {
    menus,
    saveMenu,
    updateMenu,
    deleteMenu,
  };
}