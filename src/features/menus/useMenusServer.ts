import { api } from "../../shared/api/client";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import type { SavedMenu } from "../../shared/store/menus";

export function useMenusServer() {
  const run = useAsyncAction();

  const fetchAll = async () =>
    run(async () => {
      return api.get<SavedMenu[]>("/api/menus");
    }, { error: "Не удалось загрузить меню с сервера" });

  const deleteOne = async (id: string) =>
    run(async () => {
      await api.del(`/api/menus/${id}`);
    }, { success: "Меню удалено на сервере", error: "Не удалось удалить меню на сервере" });

  return { fetchAll, deleteOne } as const;
}
