import type { MenuTree } from '../entities/menu/types';

export interface UserState {
  isAuthenticated: boolean;
  user: {
    id: string;
    username: string;
    email?: string;
  } | null;
  loading: boolean;
  error: string | null;
}

export interface MenuState {
  menus: MenuTree[];
  currentMenu: MenuTree | null;
  loading: boolean;
  error: string | null;
  saving: boolean;
}

export interface UIState {
  toasts: Toast[];
  modals: {
    [key: string]: boolean;
  };
  loadingStates: {
    [key: string]: boolean;
  };
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

export interface RootState {
  user: UserState;
  menu: MenuState;
  ui: UIState;
}