import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { MenuListPage } from './pages/MenuListPage';
import { MenuEditPage } from './pages/MenuEditPage';
import { MenuImportPage } from './pages/MenuImportPage';
import { LoginPage } from './pages/LoginPage';
import { ExportPage } from './pages/ExportPage';
import { PrivateRoute } from './shared/ui';
import { useAuth } from './features/auth';
import { useMenuStorage } from './hooks/useMenuStorage';
import type { MenuItem } from './entities/menu/types';
import './App.css';

function App() {
  const { isAuthenticated, logout } = useAuth();
  const { menuList, addMenu, updateMenu, deleteMenu } = useMenuStorage();

  const handleSaveMenu = (name: string, items: MenuItem[]) => {
    return addMenu(name, items);
  };

  const handleUpdateMenu = (id: string, name: string, items: MenuItem[]) => {
    updateMenu(id, { name, items });
  };

  const handleImportMenu = (name: string, items: MenuItem[]) => {
    return addMenu(name, items);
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
              <button onClick={logout} className="logout-button">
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
                  <MenuListPage 
                    menuList={menuList} 
                    onSelectMenu={() => {}} 
                    onDeleteMenu={deleteMenu}
                  />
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
                    menuList={menuList}
                  />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/export/:id" 
              element={
                <PrivateRoute>
                  <ExportPage 
                    menuList={menuList}
                  />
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
