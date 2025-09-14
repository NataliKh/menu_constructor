import React from "react";
import { useTemplates } from "../../shared/model/templates";

const TemplatesPage: React.FC = () => {
  const { templates, selected, setSelected, upsertTemplate, renameTemplate, deleteTemplate } = useTemplates();
  const [value, setValue] = React.useState("");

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

  const handleDelete = () => {
    if (selected === "default") return;
    if (confirm("Удалить выбранный шаблон?")) deleteTemplate(selected);
  };

  return (
    <div style={{ padding: 16 }}>
      <h1>Шаблоны экспорта (PHP)</h1>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
        <select value={selected} onChange={(e) => setSelected(e.target.value)}>
          {templates.map((t) => (
            <option key={t.name} value={t.name}>
              {t.name}
            </option>
          ))}
        </select>
        <button onClick={handleSave}>Сохранить</button>
        <button onClick={handleRename} disabled={selected === "default"}>Переименовать</button>
        <button onClick={handleDelete} disabled={selected === "default"}>Удалить</button>
      </div>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={10}
        style={{ width: "100%", fontFamily: "monospace", fontSize: 14, borderRadius: 8, border: "1px solid #ddd", padding: 8 }}
      />
    </div>
  );
};

export default TemplatesPage;

