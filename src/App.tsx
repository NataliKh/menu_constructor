import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MenuListPage } from './pages/MenuListPage';
import { MenuEditPage } from './pages/MenuEditPage';
import { MenuImportPage } from './pages/MenuImportPage';
import { LoginPage } from './pages/LoginPage';
import { ExportPage } from './pages/ExportPage';
import { useMenuStorage } from './hooks/useMenuStorage';
import type { MenuItem } from './entities/menu/types';
import './App.css';

function App() {
  const isAuthenticated = localStorage.getItem('authToken') !== null;
  const { menus, saveMenu, updateMenu, deleteMenu } = useMenuStorage();

  const handleSaveMenu = (id: string, name: string, items: MenuItem[]) => {
    updateMenu(id, { name, items });
  };

  const handleImportMenu = (name: string, items: MenuItem[]) => {
    saveMenu({ name, items });
  };

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/login" element={
            isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />
          } />
          <Route path="/" element={
            isAuthenticated ? 
              <MenuListPage 
                menuList={menus} 
                onSelectMenu={() => {}} 
                onDeleteMenu={deleteMenu} 
              /> : 
              <Navigate to="/login" replace />
          } />
          <Route path="/edit/:id" element={
            isAuthenticated ? 
              <MenuEditPage 
                menus={menus} 
                onSaveMenu={handleSaveMenu} 
              /> : 
              <Navigate to="/login" replace />
          } />
          <Route path="/import" element={
            isAuthenticated ? 
              <MenuImportPage onImportMenu={handleImportMenu} /> : 
              <Navigate to="/login" replace />
          } />
          <Route path="/export/:id" element={
            isAuthenticated ? <ExportPage /> : <Navigate to="/login" replace />
          } />
          <Route path="/create" element={
            isAuthenticated ? 
              <MenuEditPage 
                menus={menus} 
                onSaveMenu={handleSaveMenu} 
              /> : 
              <Navigate to="/login" replace />
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
