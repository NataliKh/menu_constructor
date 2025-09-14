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
import { AuthProvider, useAuth } from "./shared/auth/AuthProvider";
import RequireAuth from "./shared/auth/RequireAuth";
import LoginPage from "./pages/login";
import ForbiddenPage from "./pages/forbidden";

const App: React.FC = () => {
  return (
    <ToastContainer>
      <LoadingProvider>
        <AuthProvider>
          <Loader />
          <BrowserRouter>
          <TopNav />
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
            <Route element={<RequireAuth roles={["admin"]} />}>
              <Route path="/templates" element={<TemplatesPage />} />
            </Route>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forbidden" element={<ForbiddenPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<MenusListPage />} />
          </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LoadingProvider>
    </ToastContainer>
  );
};

const TopNav: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  return (
    <div style={{ padding: 12, borderBottom: "1px solid var(--md-primary-light)", marginBottom: 12, display: "flex", gap: 12, alignItems: "center" }}>
      <Link to="/menus" style={{ textDecoration: "none" }}>Меню</Link>
      <Link to="/import" style={{ textDecoration: "none" }}>Импорт</Link>
      <Link to="/templates" style={{ textDecoration: "none" }}>Шаблоны</Link>
      <Link to="/about" style={{ textDecoration: "none" }}>О проекте</Link>
      <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
        {isAuthenticated ? (
          <>
            <span style={{ fontSize: 13, color: "#666" }}>{user?.username} ({user?.role})</span>
            <button onClick={logout} style={{ height: 28, padding: "0 10px" }}>Выйти</button>
          </>
        ) : (
          <Link to="/login" style={{ textDecoration: "none" }}>Войти</Link>
        )}
      </div>
    </div>
  );
};

export default App;
