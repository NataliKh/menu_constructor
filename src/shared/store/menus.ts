import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MenuItem } from "../../entities/menu";

export interface SavedMenu {
  id: string;
  name: string;
  items: MenuItem[];
}

interface MenusState {
  list: SavedMenu[];
  currentId: string | null;
  addMenu: (name?: string, items?: MenuItem[]) => SavedMenu;
  deleteMenu: (id: string) => void;
  setMenuName: (id: string, name: string) => void;
  setMenuItems: (id: string, items: MenuItem[]) => void;
  setCurrent: (id: string | null) => void;
  getById: (id: string) => SavedMenu | undefined;
  setAll: (list: SavedMenu[]) => void;
}

const MENU_LIST_KEY = "menu-constructor-list";
const LOCAL_STORAGE_KEY = "menu-constructor-current";

export const useMenusStore = create<MenusState>()(
  persist(
    (set, get) => ({
      list: [],
      currentId: null,
      addMenu: (name, items = []) => {
        const newMenu: SavedMenu = {
          id: Date.now().toString(),
          name: (name ?? "Новое меню").trim() || "Новое меню",
          items,
        };
        set((state) => ({ list: [newMenu, ...state.list], currentId: newMenu.id }));
        return newMenu;
      },
      deleteMenu: (id) => set((state) => ({
        list: state.list.filter((m) => m.id !== id),
        currentId: state.currentId === id ? null : state.currentId,
      })),
      setMenuName: (id, name) => set((state) => ({
        list: state.list.map((m) => (m.id === id ? { ...m, name } : m)),
      })),
      setMenuItems: (id, items) => set((state) => ({
        list: state.list.map((m) => (m.id === id ? { ...m, items } : m)),
      })),
      setCurrent: (id) => set({ currentId: id }),
      getById: (id) => get().list.find((m) => m.id === id),
      setAll: (list) => set({ list, currentId: list[0]?.id ?? null }),
    }),
    {
      name: "menus-store",
      onRehydrateStorage: () => (state) => {
        // no-op on hydration
      },
      partialize: (state) => ({ list: state.list, currentId: state.currentId }),
    }
  )
);

// Keep legacy keys in sync for compatibility
useMenusStore.subscribe((state) => {
  try {
    localStorage.setItem(MENU_LIST_KEY, JSON.stringify(state.list));
    const currentMenu = state.currentId ? state.list.find((m) => m.id === state.currentId) : null;
    localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify({
        menu: currentMenu?.items ?? [],
        menuName: currentMenu?.name ?? "",
        currentMenuId: state.currentId,
      })
    );
  } catch {}
});
