import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MenuListPage } from './pages/MenuListPage';
import { MenuEditPage } from './pages/MenuEditPage';
import { MenuImportPage } from './pages/MenuImportPage';
import { LoginPage } from './pages/LoginPage';
import { ExportPage } from './pages/ExportPage';
import { useAuth } from './hooks/useAuth';
import { useMenuStorage } from './hooks/useMenuStorage';
import type { SavedMenu } from './hooks/useMenuStorage';
import './App.css';

function App() {
  const { isAuthenticated } = useAuth();
  const { menuList, addMenu, updateMenu, deleteMenu } = useMenuStorage();

  const handleSaveMenu = (name: string, items: SavedMenu['items']) => {
    return addMenu(name, items);
  };

  const handleUpdateMenu = (id: string, name: string, items: SavedMenu['items']) => {
    updateMenu(id, { name, items });
  };

  const handleImportMenu = (name: string, items: SavedMenu['items']) => {
    return addMenu(name, items);
  };

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Navigate to="/menus" replace />} />
          <Route 
            path="/menus" 
            element={
              <MenuListPage 
                menuList={menuList} 
                onSelectMenu={() => {}} 
                onDeleteMenu={deleteMenu}
              />
            } 
          />
          <Route 
            path="/create" 
            element={
              <MenuEditPage 
                onSaveMenu={handleSaveMenu}
              />
            } 
          />
          <Route 
            path="/edit/:id" 
            element={
              <MenuEditPage 
                onSaveMenu={handleUpdateMenu}
                menuList={menuList}
              />
            } 
          />
          <Route 
            path="/export/:id" 
            element={
              <ExportPage 
                menuList={menuList}
              />
            } 
          />
          <Route 
            path="/import" 
            element={
              <MenuImportPage 
                onImportMenu={handleImportMenu}
              />
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
