import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { MenuListPage } from './pages/MenuListPage';
import { MenuEditPage } from './pages/MenuEditPage';
import { MenuImportPage } from './pages/MenuImportPage';
import { LoginPage } from './pages/LoginPage';
import { ExportPage } from './pages/ExportPage';
import { PrivateRoute } from './shared/ui';
import { useAppSelector, useAppDispatch } from './store/hooks';
import { logout, selectIsAuthenticated } from './store/slices/userSlice';
import { addMenu, updateMenu } from './store/slices/menuSlice';
import type { MenuItem } from './entities/menu/types';
import { v4 as uuidv4 } from 'uuid';
import './App.css';

function App() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const dispatch = useAppDispatch();

  const handleSaveMenu = (name: string, items: MenuItem[]) => {
    const newMenu = {
      id: uuidv4(),
      name,
      items
    };
    dispatch(addMenu(newMenu));
  };

  const handleUpdateMenu = (id: string, name: string, items: MenuItem[]) => {
    const updatedMenu = {
      id,
      name,
      items
    };
    dispatch(updateMenu(updatedMenu));
  };

  const handleImportMenu = (name: string, items: MenuItem[]) => {
    const newMenu = {
      id: uuidv4(),
      name,
      items
    };
    dispatch(addMenu(newMenu));
  };

  return (
    <Router>
      <div className="App">
        {isAuthenticated && (
          <header className="app-header">
            <nav className="app-nav">
              <Link to="/menus" className="nav-link">Мои меню</Link>
              <Link to="/create" className="nav-link">Создать меню</Link>
              <Link to="/import" className="nav-link">Импорт</Link>
              <button onClick={() => dispatch(logout())} className="logout-button">
                Выйти
              </button>
            </nav>
          </header>
        )}
        
        <main className={isAuthenticated ? "app-main" : "app-main-full"}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            
            <Route path="/" element={
              isAuthenticated ?
                <Navigate to="/menus" replace /> :
                <Navigate to="/login" replace />
            } />
            
            <Route
              path="/menus"
              element={
                <PrivateRoute>
                  <MenuListPage />
                </PrivateRoute>
              }
            />
            
            <Route
              path="/create"
              element={
                <PrivateRoute>
                  <MenuEditPage
                    onSaveMenu={(_, name, items) => handleSaveMenu(name, items)}
                  />
                </PrivateRoute>
              }
            />
            
            <Route
              path="/edit/:id"
              element={
                <PrivateRoute>
                  <MenuEditPage
                    onSaveMenu={handleUpdateMenu}
                  />
                </PrivateRoute>
              }
            />
            
            <Route
              path="/export/:id"
              element={
                <PrivateRoute>
                  <ExportPage />
                </PrivateRoute>
              }
            />
            
            <Route
              path="/import"
              element={
                <PrivateRoute>
                  <MenuImportPage
                    onImportMenu={handleImportMenu}
                  />
                </PrivateRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
