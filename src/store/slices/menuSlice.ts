import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { MenuState } from '../types';
import type { MenuTree, MenuItem } from '../../entities/menu/types';

const initialState: MenuState = {
  menus: [],
  currentMenu: null,
  loading: false,
  error: null,
  saving: false,
};

const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {
    setMenus: (state, action: PayloadAction<MenuTree[]>) => {
      state.menus = action.payload;
    },
    setCurrentMenu: (state, action: PayloadAction<MenuTree | null>) => {
      state.currentMenu = action.payload;
    },
    addMenu: (state, action: PayloadAction<MenuTree>) => {
      state.menus.push(action.payload);
    },
    updateMenu: (state, action: PayloadAction<MenuTree>) => {
      const index = state.menus.findIndex(menu => menu.id === action.payload.id);
      if (index !== -1) {
        state.menus[index] = action.payload;
      }
      if (state.currentMenu?.id === action.payload.id) {
        state.currentMenu = action.payload;
      }
    },
    deleteMenu: (state, action: PayloadAction<string>) => {
      state.menus = state.menus.filter(menu => menu.id !== action.payload);
      if (state.currentMenu?.id === action.payload) {
        state.currentMenu = null;
      }
    },
    updateCurrentMenuItems: (state, action: PayloadAction<MenuItem[]>) => {
      if (state.currentMenu) {
        state.currentMenu.items = action.payload;
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setSaving: (state, action: PayloadAction<boolean>) => {
      state.saving = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setMenus,
  setCurrentMenu,
  addMenu,
  updateMenu,
  deleteMenu,
  updateCurrentMenuItems,
  setLoading,
  setSaving,
  setError,
  clearError,
} = menuSlice.actions;

export const selectAllMenus = (state: RootState) => state.menu.menus;
export const selectCurrentMenu = (state: RootState) => state.menu.currentMenu;
export const selectMenuLoading = (state: RootState) => state.menu.loading;
export const selectMenuSaving = (state: RootState) => state.menu.saving;
export const selectMenuError = (state: RootState) => state.menu.error;

export default menuSlice.reducer;