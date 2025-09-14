import React from "react";
import { Link, NavLink, Outlet, useNavigate, useParams } from "react-router-dom";
import { useMenusStore } from "../../shared/store/menus";

const activeStyle: React.CSSProperties = { fontWeight: 600, textDecoration: "underline" };

const MenuLayout: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const getById = useMenusStore((s) => s.getById);
  const menu = id ? getById(id) : undefined;

  React.useEffect(() => {
    if (!menu && id) navigate("/menus", { replace: true });
  }, [menu, id, navigate]);

  if (!menu) return null;

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 8 }}>
        <Link to="/menus">← К списку меню</Link>
      </div>
      <h2 style={{ marginTop: 0 }}>{menu.name}</h2>
      <div style={{ display: "flex", gap: 12, borderBottom: "1px solid #eee", paddingBottom: 8, marginBottom: 16 }}>
        <NavLink to="edit" style={({ isActive }) => (isActive ? activeStyle : undefined)}>Редактор</NavLink>
        <NavLink to="export" style={({ isActive }) => (isActive ? activeStyle : undefined)}>Экспорт</NavLink>
        <NavLink to="preview" style={({ isActive }) => (isActive ? activeStyle : undefined)}>Предпросмотр</NavLink>
      </div>
      <Outlet />
    </div>
  );
};

export default MenuLayout;
