import React from "react";
import type { MenuItem } from "../../entities/menu";

export interface SavedMenu {
  id: string;
  name: string;
  items: MenuItem[];
}

const MENU_LIST_KEY = "menu-constructor-list";
const LOCAL_STORAGE_KEY = "menu-constructor-current";

interface MenusContextValue {
  list: SavedMenu[];
  currentId: string | null;
  addMenu: (name?: string, items?: MenuItem[]) => SavedMenu;
  deleteMenu: (id: string) => void;
  setMenuName: (id: string, name: string) => void;
  setMenuItems: (id: string, items: MenuItem[]) => void;
  setCurrent: (id: string | null) => void;
  getById: (id: string) => SavedMenu | undefined;
}

const MenusContext = React.createContext<MenusContextValue | null>(null);

export const MenusProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [list, setList] = React.useState<SavedMenu[]>([]);
  const [currentId, setCurrentId] = React.useState<string | null>(null);
  const didInit = React.useRef(false);

  // load from localStorage
  React.useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    try {
      const rawList = localStorage.getItem(MENU_LIST_KEY);
      const rawCurrent = localStorage.getItem(LOCAL_STORAGE_KEY);
      const parsedList: SavedMenu[] = rawList ? JSON.parse(rawList) : [];
      let parsedCurrent: string | null = null;
      if (rawCurrent) {
        const obj = JSON.parse(rawCurrent);
        parsedCurrent = obj.currentMenuId ?? null;
      }
      setList(parsedList);
      if (parsedList.length > 0) {
        const found = parsedList.find((m) => m.id === parsedCurrent);
        setCurrentId(found ? found.id : parsedList[0].id);
      }
    } catch {}
  }, []);

  // persist
  React.useEffect(() => {
    localStorage.setItem(MENU_LIST_KEY, JSON.stringify(list));
    const currentMenu = currentId ? list.find((m) => m.id === currentId) : null;
    localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify({
        menu: currentMenu?.items ?? [],
        menuName: currentMenu?.name ?? "",
        currentMenuId: currentId,
      })
    );
  }, [list, currentId]);

  const addMenu = React.useCallback((name?: string, items: MenuItem[] = []) => {
    const newMenu: SavedMenu = {
      id: Date.now().toString(),
      name: (name ?? "Новое меню").trim() || "Новое меню",
      items,
    };
    setList((prev) => [newMenu, ...prev]);
    setCurrentId(newMenu.id);
    return newMenu;
  }, []);

  const deleteMenu = React.useCallback((id: string) => {
    setList((prev) => prev.filter((m) => m.id !== id));
    setCurrentId((cid) => (cid === id ? null : cid));
  }, []);

  const setMenuName = React.useCallback((id: string, name: string) => {
    setList((prev) => prev.map((m) => (m.id === id ? { ...m, name } : m)));
  }, []);

  const setMenuItems = React.useCallback((id: string, items: MenuItem[]) => {
    setList((prev) => prev.map((m) => (m.id === id ? { ...m, items } : m)));
  }, []);

  const setCurrent = React.useCallback((id: string | null) => setCurrentId(id), []);

  const getById = React.useCallback((id: string) => list.find((m) => m.id === id), [list]);

  const value: MenusContextValue = React.useMemo(
    () => ({ list, currentId, addMenu, deleteMenu, setMenuName, setMenuItems, setCurrent, getById }),
    [list, currentId, addMenu, deleteMenu, setMenuName, setMenuItems, setCurrent, getById]
  );

  return <MenusContext.Provider value={value}>{children}</MenusContext.Provider>;
};

export function useMenus() {
  const ctx = React.useContext(MenusContext);
  if (!ctx) throw new Error("useMenus must be used within MenusProvider");
  return ctx;
}

