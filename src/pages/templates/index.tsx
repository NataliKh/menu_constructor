import React from "react";
import { Button, Select, TextArea } from "../../shared/ui/base";
import { useTemplatesServer } from "../../features/templates/useTemplatesServer";

const TemplatesPage: React.FC = () => {
  const [templates, setTemplates] = React.useState<{ name: string; value: string }[]>([]);
  const [selected, setSelected] = React.useState<string>("default");
  const [value, setValue] = React.useState("");
  const { uploadAll, fetchAll, deleteOne } = useTemplatesServer();

  React.useEffect(() => {
    const found = templates.find((t) => t.name === selected);
    setValue(found?.value ?? "");
  }, [templates, selected]);

  React.useEffect(() => {
    (async () => {
      const remote = await fetchAll();
      if (Array.isArray(remote) && remote.length) {
        setTemplates(remote);
        setSelected(remote[0].name);
      } else {
        setTemplates([{ name: "default", value: value }]);
        setSelected("default");
      }
    })();
  }, [fetchAll]);

  const handleSave = () => {
    const name = prompt("Название шаблона:", selected === "default" ? "custom" : selected);
    if (!name) return;
    if (templates.some((t) => t.name === name) && name !== selected) {
      alert("Шаблон с таким именем уже существует");
      return;
    }
    setTemplates((prev) => {
      const idx = prev.findIndex((t) => t.name === name);
      if (idx === -1) return [...prev, { name, value }];
      const copy = [...prev];
      copy[idx] = { name, value };
      return copy;
    });
    setSelected(name);
  };

  const handleRename = () => {
    if (selected === "default") return;
    const name = prompt("Новое имя шаблона:", selected);
    if (!name || name === selected) return;
    if (templates.some((t) => t.name === name)) {
      alert("Шаблон с таким именем уже существует");
      return;
    }
    setTemplates((prev) => prev.map((t) => (t.name === selected ? { ...t, name } : t)));
    setSelected(name);
  };

  const handleDelete = async () => {
    if (selected === "default") return;
    if (!confirm("Удалить выбранный шаблон на сервере и локально?")) return;
    try {
      await deleteOne(selected);
    } finally {
      setTemplates((prev) => prev.filter((t) => t.name !== selected));
      setSelected("default");
    }
  };

  const handleUploadAllToServer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await uploadAll(templates);
  };

  const handleFetchFromServer = async () => {
    const remote = await fetchAll();
    if (Array.isArray(remote) && remote.length) {
      setTemplates(remote);
      setSelected(remote[0].name);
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
