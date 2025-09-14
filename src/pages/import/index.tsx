import React from "react";
import { useNavigate } from "react-router-dom";
import { GoogleSheetsImport } from "../../features/google-sheets-import/GoogleSheetsImport";
import { useMenusStore } from "../../shared/store/menus";
import type { MenuItem } from "../../entities/menu";

const ImportPage: React.FC = () => {
  const addMenu = useMenusStore((s) => s.addMenu);
  const navigate = useNavigate();

  const handleImport = (items: MenuItem[], name?: string) => {
    const m = addMenu(name ?? "Импортированное меню", items);
    navigate(`/menus/${m.id}/edit`);
  };

  return (
    <div style={{ padding: 16 }}>
      <h1>Импорт меню</h1>
      <GoogleSheetsImport onImport={handleImport} />
    </div>
  );
};

export default ImportPage;
