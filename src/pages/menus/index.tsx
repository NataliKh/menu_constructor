import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Input } from "../../shared/ui/base";
import { api } from "../../shared/api/client";
import { useLoading } from "../../shared/loading/LoadingProvider";
import { ToastContainerContext } from "../../shared/ui/ToastContainer";
import { useMenusServer } from "../../features/menus/useMenusServer";

interface SavedMenu { id: string; name: string; items: any[] }

const MenusListPage: React.FC = () => {
  const [menus, setMenus] = React.useState<SavedMenu[]>([]);
  const [name, setName] = React.useState("");
  const navigate = useNavigate();
  const { withLoading } = useLoading();
  const toast = React.useContext(ToastContainerContext);
  const { fetchAll, deleteOne } = useMenusServer();

  const load = React.useCallback(async () => {
    const data = await fetchAll();
    if (Array.isArray(data)) setMenus(data);
  }, [fetchAll]);

  React.useEffect(() => { load(); }, [load]);

  const handleCreateOnServer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const menuName = name.trim() || "Новое меню";
    await withLoading(async () => {
      try {
        const created = await api.post<{ id: string; name: string }>(`/api/menus`, { name: menuName });
        setName("");
        navigate(`/menus/${created.id}/edit`);
      } catch (err) {
        toast?.notify("Не удалось создать меню на сервере", "error");
      }
    });
  };

  return (
    <div style={{ padding: 16 }}>
      <h1>Меню</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
        <form onSubmit={handleCreateOnServer} style={{ display: "flex", gap: 8 }}>
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Название нового меню"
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
            await load();
            toast?.notify("Список меню загружен с сервера", "success");
          }}
        >
          Загрузить меню с сервера
        </Button>
      </div>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {menus.map((m) => (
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
                  await load();
                } finally {}
              }}
              title="Удалить"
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

