import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { api } from "../../shared/api/client";

export function useTemplatesServer() {
  const run = useAsyncAction();

  const uploadAll = async (templates: { name: string; value: string }[]) =>
    run(async () => {
      await api.post("/api/templates/bulk", { templates });
    }, { success: "Шаблоны отправлены на сервер", error: "Не удалось отправить шаблоны" });

  const fetchAll = async () =>
    run(async () => {
      return api.get<{ name: string; value: string }[]>("/api/templates");
    }, { error: "Не удалось загрузить шаблоны" });

  return { uploadAll, fetchAll } as const;
}

