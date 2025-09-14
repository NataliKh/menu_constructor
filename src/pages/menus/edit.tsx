import React from "react";
import { useParams } from "react-router-dom";
import { api } from "../../shared/api/client";
import { MenuEditor } from "../../widgets/menu-editor/MenuEditor";
import { Input } from "../../shared/ui/base";
import { Button, TextArea } from "../../shared/ui/base";
import { useMenuServerSync } from "../../features/menus/useMenuServerSync";

const MenuEditPage: React.FC = () => {
  const { id } = useParams();
  const [name, setNameInput] = React.useState("");
  const [items, setItems] = React.useState<any[]>([]);
  const { submit, preview } = useMenuServerSync(id || "", name.trim(), items);

  React.useEffect(() => {
    let alive = true;
    async function load() {
      if (!id) return;
      const data = await api.get<{ id: string; name: string; items: any[] }>(`/api/menus/${id}`);
      if (!alive) return;
      setNameInput(data.name);
      setItems(data.items);
    }
    load();
    return () => { alive = false; };
  }, [id]);

  React.useEffect(() => {
    setNameInput(menu?.name ?? "");
  }, [menu?.name]);

  if (!id) return null;

  return (
    <div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <Input value={name} onChange={(e) => setNameInput(e.target.value)} style={{ minWidth: 280 }} />
      </div>
      <MenuEditor value={items} onChange={(v) => setItems(v)} />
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
