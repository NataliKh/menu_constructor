import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMenus } from "../../shared/model/menus";

const MenusListPage: React.FC = () => {
  const { list, addMenu, deleteMenu } = useMenus();
  const [name, setName] = React.useState("");
  const navigate = useNavigate();

  const handleCreate = () => {
    const m = addMenu(name.trim());
    setName("");
    navigate(`/menus/${m.id}/edit`);
  };

  return (
    <div style={{ padding: 16 }}>
      <h1>Меню</h1>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Название нового меню"
          style={{ padding: 6, border: "1px solid #ccc", borderRadius: 6 }}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
        />
        <button onClick={handleCreate}>Создать</button>
      </div>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {list.map((m) => (
          <li key={m.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0" }}>
            <Link to={`/menus/${m.id}/edit`} style={{ textDecoration: "none" }}>
              {m.name}
            </Link>
            <button onClick={() => deleteMenu(m.id)} title="Удалить">×</button>
          </li>
        ))}
      </ul>
      <div style={{ marginTop: 16 }}>
        Импортировать: <Link to="/import">JSON/CSV/Google Sheets</Link>
      </div>
    </div>
  );
};

export default MenusListPage;

