import React from "react";
import { useParams } from "react-router-dom";
import { useMenusStore } from "../../shared/store/menus";
import { MenuEditor } from "../../widgets/menu-editor/MenuEditor";
import { Input } from "../../shared/ui/base";
import { Button, TextArea } from "../../shared/ui/base";
import { useMenuServerSync } from "../../features/menus/useMenuServerSync";

const MenuEditPage: React.FC = () => {
  const { id } = useParams();
  const getById = useMenusStore((s) => s.getById);
  const setMenuItems = useMenusStore((s) => s.setMenuItems);
  const setMenuName = useMenusStore((s) => s.setMenuName);
  const menu = id ? getById(id) : undefined;
  const [name, setNameInput] = React.useState(menu?.name ?? "");
  const { submit, preview } = useMenuServerSync(menu?.id || "", name.trim() || menu?.name || "", menu?.items || []);

  React.useEffect(() => {
    setNameInput(menu?.name ?? "");
  }, [menu?.name]);

  if (!menu) return null;

  return (
    <div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <Input
          value={name}
          onChange={(e) => setNameInput(e.target.value)}
          onBlur={() => setMenuName(menu.id, name.trim() || menu.name)}
          onKeyDown={(e) => {
            if (e.key === "Enter") setMenuName(menu.id, name.trim() || menu.name);
          }}
          style={{ minWidth: 280 }}
        />
      </div>
      <MenuEditor value={menu.items} onChange={(items) => setMenuItems(menu.id, items)} />
      {/* Server sync form */}
      <div style={{ marginTop: 16, paddingTop: 12, borderTop: "1px solid var(--md-primary-light)" }}>
        <h3 style={{ margin: 0, marginBottom: 8 }}>Сохранить меню на сервер</h3>
        <form onSubmit={(e) => { e.preventDefault(); submit(); }} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
          <Button type="submit">Отправить</Button>
        </form>
        {preview && (
          <div>
            <div style={{ fontSize: 12, color: "#666", marginBottom: 4 }}>Предпросмотр JSON-запроса:</div>
            <TextArea readOnly rows={8} value={preview} />
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuEditPage;
