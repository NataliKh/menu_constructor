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

  const deleteOne = async (name: string) =>
    run(async () => {
      await api.del(`/api/templates/${encodeURIComponent(name)}`);
    }, { success: "Шаблон удалён на сервере", error: "Не удалось удалить шаблон" });

  return { uploadAll, fetchAll, deleteOne } as const;
}
