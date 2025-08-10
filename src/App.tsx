import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MenuListPage } from './pages/MenuListPage';
import { MenuEditPage } from './pages/MenuEditPage';
import { MenuImportPage } from './pages/MenuImportPage';
import type { MenuItem } from './entities/menu/types';
import './App.css';

interface Menu {
  id: string;
  name: string;
  items: MenuItem[];
}

function App() {
  const [menus, setMenus] = useState<Menu[]>([
    {
      id: '1',
      name: 'Главное меню',
      items: []
    }
  ]);

  const handleSaveMenu = (id: string, name: string, items: MenuItem[]) => {
    setMenus(prev => {
      const existing = prev.find(m => m.id === id);
      if (existing) {
        return prev.map(m => m.id === id ? { ...m, name, items } : m);
      } else {
        return [...prev, { id, name, items }];
      }
    });
  };

  const handleImportMenu = (name: string, items: MenuItem[]) => {
    const newId = Date.now().toString();
    setMenus(prev => [...prev, { id: newId, name, items }]);
  };

  const handleDeleteMenu = (id: string) => {
    setMenus(prev => prev.filter(m => m.id !== id));
  };

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route 
            path="/" 
            element={
              <MenuListPage 
                menuList={menus} 
                onSelectMenu={() => {}} 
                onDeleteMenu={handleDeleteMenu} 
              />
            } 
          />
          <Route 
            path="/create" 
            element={
              <MenuEditPage 
                menus={menus} 
                onSaveMenu={handleSaveMenu} 
              />
            } 
          />
          <Route 
            path="/edit/:id" 
            element={
              <MenuEditPage 
                menus={menus} 
                onSaveMenu={handleSaveMenu} 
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
