import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import "./App.css";
import { ToastContainer } from "./shared/ui/ToastContainer";
import { LoadingProvider } from "./shared/loading/LoadingProvider";
import { Loader } from "./shared/ui/Loader";
import AboutPage from "./pages/about";
import MenusListPage from "./pages/menus";
import MenuLayout from "./pages/menus/layout";
import MenuEditPage from "./pages/menus/edit";
import MenuExportPage from "./pages/menus/export";
import MenuPreviewPage from "./pages/menus/preview";
import ImportPage from "./pages/import";
import TemplatesPage from "./pages/templates";
import { MenusProvider } from "./shared/model/menus";
import { TemplatesProvider } from "./shared/model/templates";

const App: React.FC = () => {
  return (
    <ToastContainer>
      <LoadingProvider>
        <MenusProvider>
          <TemplatesProvider>
          <Loader />
          <BrowserRouter>
          <div style={{ padding: 12, borderBottom: "1px solid #eee", marginBottom: 12, display: "flex", gap: 12 }}>
            <Link to="/menus" style={{ textDecoration: "none" }}>Меню</Link>
            <Link to="/import" style={{ textDecoration: "none" }}>Импорт</Link>
            <Link to="/templates" style={{ textDecoration: "none" }}>Шаблоны</Link>
            <Link to="/about" style={{ textDecoration: "none" }}>О проекте</Link>
          </div>
          <Routes>
            <Route path="/" element={<MenusListPage />} />
            <Route path="/menus" element={<MenusListPage />} />
            <Route path="/menus/:id" element={<MenuLayout />}>
              <Route index element={<MenuEditPage />} />
              <Route path="edit" element={<MenuEditPage />} />
              <Route path="export" element={<MenuExportPage />} />
              <Route path="preview" element={<MenuPreviewPage />} />
            </Route>
            <Route path="/import" element={<ImportPage />} />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<MenusListPage />} />
          </Routes>
          </BrowserRouter>
          </TemplatesProvider>
        </MenusProvider>
      </LoadingProvider>
    </ToastContainer>
  );
};

export default App;
