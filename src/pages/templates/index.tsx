import React from "react";
import { useTemplatesStore } from "../../shared/store/templates";
import { Button, Select, TextArea } from "../../shared/ui/base";
import { useTemplatesServer } from "../../features/templates/useTemplatesServer";

const TemplatesPage: React.FC = () => {
  const templates = useTemplatesStore((s) => s.templates);
  const selected = useTemplatesStore((s) => s.selected);
  const setSelected = useTemplatesStore((s) => s.setSelected);
  const upsertTemplate = useTemplatesStore((s) => s.upsertTemplate);
  const renameTemplate = useTemplatesStore((s) => s.renameTemplate);
  const deleteTemplate = useTemplatesStore((s) => s.deleteTemplate);
  const [value, setValue] = React.useState("");
  const { uploadAll, fetchAll, deleteOne } = useTemplatesServer();

  React.useEffect(() => {
    const found = templates.find((t) => t.name === selected);
    setValue(found?.value ?? "");
  }, [templates, selected]);

  const handleSave = () => {
    const name = prompt("Название шаблона:", selected === "default" ? "custom" : selected);
    if (!name) return;
    if (templates.some((t) => t.name === name) && name !== selected) {
      alert("Шаблон с таким именем уже существует");
      return;
    }
    upsertTemplate(name, value);
  };

  const handleRename = () => {
    if (selected === "default") return;
    const name = prompt("Новое имя шаблона:", selected);
    if (!name || name === selected) return;
    if (templates.some((t) => t.name === name)) {
      alert("Шаблон с таким именем уже существует");
      return;
    }
    renameTemplate(selected, name);
  };

  const handleDelete = async () => {
    if (selected === "default") return;
    if (!confirm("Удалить выбранный шаблон на сервере и локально?")) return;
    try {
      await deleteOne(selected);
    } finally {
      deleteTemplate(selected);
    }
  };

  const handleUploadAllToServer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await uploadAll(templates);
  };

  const handleFetchFromServer = async () => {
    const remote = await fetchAll();
    if (Array.isArray(remote) && remote.length) {
      remote.forEach((t) => upsertTemplate(t.name, t.value));
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <h1>Шаблоны экспорта (PHP)</h1>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
        <Select value={selected} onChange={(e) => setSelected(e.target.value)}>
          {templates.map((t) => (
            <option key={t.name} value={t.name}>
              {t.name}
            </option>
          ))}
        </Select>
        <Button onClick={handleSave}>Сохранить</Button>
        <Button onClick={handleRename} disabled={selected === "default"}>Переименовать</Button>
        <Button onClick={handleDelete} disabled={selected === "default"} variant="danger">Удалить</Button>
      </div>
      <TextArea value={value} onChange={(e) => setValue(e.target.value)} rows={10} />
      <form onSubmit={handleUploadAllToServer} style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8 }}>
        <Button type="submit">Отправить все шаблоны на сервер</Button>
        <Button type="button" onClick={handleFetchFromServer} variant="secondary">Загрузить с сервера</Button>
      </form>
    </div>
  );
};

export default TemplatesPage;
