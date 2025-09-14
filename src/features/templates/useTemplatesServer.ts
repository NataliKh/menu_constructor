import React from "react";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { api } from "../../shared/api/client";

export function useTemplatesServer() {
  const run = useAsyncAction();

  const uploadAll = React.useCallback(async (templates: { name: string; value: string }[]) =>
    run(async () => {
      await api.post("/api/templates/bulk", { templates });
    }, { success: "Шаблоны отправлены на сервер", error: "Не удалось отправить шаблоны" })
  , [run]);

  const fetchAll = React.useCallback(async () =>
    run(async () => {
      return api.get<{ name: string; value: string }[]>("/api/templates");
    }, { error: "Не удалось загрузить шаблоны" })
  , [run]);

  const deleteOne = React.useCallback(async (name: string) =>
    run(async () => {
      await api.del(`/api/templates/${encodeURIComponent(name)}`);
    }, { success: "Шаблон удалён на сервере", error: "Не удалось удалить шаблон" })
  , [run]);

  return { uploadAll, fetchAll, deleteOne } as const;
}
