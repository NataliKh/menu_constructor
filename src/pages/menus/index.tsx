import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMenusStore } from "../../shared/store/menus";
import { Button, Input } from "../../shared/ui/base";
import { api } from "../../shared/api/client";
import { useLoading } from "../../shared/loading/LoadingProvider";
import { ToastContainerContext } from "../../shared/ui/ToastContainer";
import { useMenusServer } from "../../features/menus/useMenusServer";

const MenusListPage: React.FC = () => {
  const list = useMenusStore((s) => s.list);
  const addMenu = useMenusStore((s) => s.addMenu);
  const deleteMenu = useMenusStore((s) => s.deleteMenu);
  const [name, setName] = React.useState("");
  const navigate = useNavigate();
  const { withLoading } = useLoading();
  const toast = React.useContext(ToastContainerContext);
  const { fetchAll, deleteOne } = useMenusServer();
  const setAll = useMenusStore((s) => s.setAll);

  const handleCreate = () => {
    const m = addMenu(name.trim());
    setName("");
    navigate(`/menus/${m.id}/edit`);
  };

  const handleCreateOnServer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const menuName = name.trim() || "Новое меню";
    await withLoading(async () => {
      try {
        const created = await api.post<{ id: string; name: string }>(`/api/menus`, { name: menuName });
        // sync local store
        const m = addMenu(created.name);
        navigate(`/menus/${m.id}/edit`);
        toast?.notify("Меню создано на сервере", "success");
      } catch (err) {
        toast?.notify("Не удалось создать меню на сервере", "error");
      }
    });
  };

  return (
    <div style={{ padding: 16 }}>
      <h1>Меню</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
        <div style={{ display: "flex", gap: 8 }}>
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Название нового меню"
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            style={{ minWidth: 260 }}
          />
          <Button onClick={handleCreate}>Создать локально</Button>
        </div>
        <form onSubmit={handleCreateOnServer} style={{ display: "flex", gap: 8 }}>
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Название нового меню (сервер)"
            style={{ minWidth: 260 }}
            name="name"
          />
          <Button type="submit">Создать на сервере</Button>
        </form>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <Button
          variant="secondary"
          onClick={async () => {
            const remote = await fetchAll();
            if (Array.isArray(remote)) {
              setAll(remote);
              toast?.notify("Список меню загружен с сервера", "success");
            }
          }}
        >
          Загрузить меню с сервера
        </Button>
      </div>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {list.map((m) => (
          <li key={m.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0" }}>
            <Link to={`/menus/${m.id}/edit`} style={{ textDecoration: "none" }}>
              {m.name}
            </Link>
            <Button
              variant="danger"
              size="sm"
              onClick={async () => {
                try {
                  await deleteOne(m.id);
                } finally {
                  deleteMenu(m.id);
                }
              }}
              title="Удалить (с сервера и локально)"
            >
              ×
            </Button>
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
