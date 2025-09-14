import React from "react";
import { useParams } from "react-router-dom";
import { useMenus } from "../../shared/model/menus";
import { MenuEditor } from "../../widgets/menu-editor/MenuEditor";

const MenuEditPage: React.FC = () => {
  const { id } = useParams();
  const { getById, setMenuItems, setMenuName } = useMenus();
  const menu = id ? getById(id) : undefined;
  const [name, setNameInput] = React.useState(menu?.name ?? "");

  React.useEffect(() => {
    setNameInput(menu?.name ?? "");
  }, [menu?.name]);

  if (!menu) return null;

  return (
    <div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <input
          value={name}
          onChange={(e) => setNameInput(e.target.value)}
          onBlur={() => setMenuName(menu.id, name.trim() || menu.name)}
          onKeyDown={(e) => {
            if (e.key === "Enter") setMenuName(menu.id, name.trim() || menu.name);
          }}
          style={{ padding: 6, border: "1px solid #ccc", borderRadius: 6, minWidth: 280 }}
        />
      </div>
      <MenuEditor value={menu.items} onChange={(items) => setMenuItems(menu.id, items)} />
    </div>
  );
};

export default MenuEditPage;

