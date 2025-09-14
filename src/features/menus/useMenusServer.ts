import { api } from "../../shared/api/client";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import type { SavedMenu } from "../../shared/store/menus";

export function useMenusServer() {
  const run = useAsyncAction();

  const fetchAll = async () =>
    run(async () => {
      return api.get<SavedMenu[]>("/api/menus");
    }, { error: "Не удалось загрузить меню с сервера" });

  return { fetchAll } as const;
}

