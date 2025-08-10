import { useState, useEffect, useRef } from 'react';
import type { MenuItem } from '../entities/menu';

const LOCAL_STORAGE_KEY = "menu-constructor-current";
const MENU_LIST_KEY = "menu-constructor-list";

export interface SavedMenu {
  id: string;
  name: string;
  items: MenuItem[];
}

export const useMenuStorage = () => {
  const [menuList, setMenuList] = useState<SavedMenu[]>([]);
  const [currentMenuId, setCurrentMenuId] = useState<string | null>(null);
  const didInit = useRef(false);

  // Инициализация из localStorage
  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;

    const list = localStorage.getItem(MENU_LIST_KEY);
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    
    let parsedMenuList: SavedMenu[] = [];
    let parsedMenuId = null;

    if (list) {
      try {
        parsedMenuList = JSON.parse(list);
      } catch (error) {
        console.error('Ошибка при парсинге списка меню:', error);
        parsedMenuList = [];
      }
    }

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        parsedMenuId = parsed.currentMenuId || null;
      } catch (error) {
        console.error('Ошибка при парсинге текущего меню:', error);
      }
    }

    setMenuList(parsedMenuList);

    if (parsedMenuList.length > 0) {
      const found = parsedMenuList.find((m) => m.id === parsedMenuId);
      if (found) {
        setCurrentMenuId(parsedMenuId);
      } else {
        setCurrentMenuId(parsedMenuList[0].id);
      }
    } else {
      setCurrentMenuId(null);
    }
  }, []);

  // Сохранение в localStorage при изменениях
  useEffect(() => {
    localStorage.setItem(MENU_LIST_KEY, JSON.stringify(menuList));
    
    const currentMenu = menuList.find((m) => m.id === currentMenuId);
    if (currentMenu) {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({
          menu: currentMenu.items,
          menuName: currentMenu.name,
          currentMenuId,
        })
      );
    }
  }, [menuList, currentMenuId]);

  const currentMenu = menuList.find((m) => m.id === currentMenuId) || null;
  const menu = currentMenu?.items || [];
  const menuName = currentMenu?.name || "Новое меню";

  const addMenu = (name: string, items: MenuItem[] = []) => {
    const newMenu: SavedMenu = {
      id: Date.now().toString(),
      name,
      items,
    };
    setMenuList([...menuList, newMenu]);
    setCurrentMenuId(newMenu.id);
    return newMenu.id;
  };

  const updateMenu = (id: string, updates: Partial<SavedMenu>) => {
    setMenuList((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updates } : m))
    );
  };

  const deleteMenu = (id: string) => {
    setMenuList((prev) => prev.filter((m) => m.id !== id));
    if (currentMenuId === id) {
      const remaining = menuList.filter((m) => m.id !== id);
      setCurrentMenuId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  const loadMenu = (id: string) => {
    setCurrentMenuId(id);
  };

  const updateMenuItems = (items: MenuItem[]) => {
    if (currentMenuId) {
      updateMenu(currentMenuId, { items });
    }
  };

  const updateMenuName = (id: string, name: string) => {
    updateMenu(id, { name });
  };

  return {
    menuList,
    currentMenuId,
    currentMenu,
    menu,
    menuName,
    addMenu,
    updateMenu,
    deleteMenu,
    loadMenu,
    updateMenuItems,
    updateMenuName,
    setMenuList,
    setCurrentMenuId,
  };
};