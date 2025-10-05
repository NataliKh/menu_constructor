import React from "react";
import { Button, Select, TextArea, Section, SectionTitle } from "../../shared/ui/base";
import styles from "./Templates.module.css";
import { useTemplatesServer } from "../../features/templates/useTemplatesServer";

const DEFAULT_TEMPLATE = `<li class="<?= htmlspecialchars($item['className'] ?? '') ?>">
  <a href="<?= htmlspecialchars($item['uri'] ?? '#') ?>">
    <?= htmlspecialchars($item['text'] ?? '') ?>
  </a>
  <?php if (!empty($item['children'])): ?>
    <ul>
      <?= renderMenu($item['children']); ?>
    </ul>
  <?php endif; ?>
</li>`;

type Template = { name: string; value: string };

function normalizeTemplates(list: Template[]): Template[] {
  if (!list.length) {
    return [{ name: "default", value: DEFAULT_TEMPLATE }];
  }
  const withoutEmptyDefault = list.map((tpl) =>
    tpl.name === "default" && !tpl.value.trim() ? { ...tpl, value: DEFAULT_TEMPLATE } : tpl
  );
  if (withoutEmptyDefault.some((tpl) => tpl.name === "default")) {
    return withoutEmptyDefault;
  }
  return [{ name: "default", value: DEFAULT_TEMPLATE }, ...withoutEmptyDefault];
}

function areTemplatesEqual(a: Template[], b: Template[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i].name !== b[i].name || a[i].value !== b[i].value) {
      return false;
    }
  }
  return true;
}

const TemplatesPage: React.FC = () => {
  const { uploadAll, fetchAll, deleteOne } = useTemplatesServer();

  const [templates, setTemplates] = React.useState<Template[]>([{ name: "default", value: DEFAULT_TEMPLATE }]);
  const [selected, setSelected] = React.useState<string>("default");
  const [value, setValue] = React.useState(DEFAULT_TEMPLATE);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isDirty, setIsDirty] = React.useState(false);

  React.useEffect(() => {
    const current = templates.find((tpl) => tpl.name === selected);
    setValue(current?.value ?? DEFAULT_TEMPLATE);
  }, [templates, selected]);

  React.useEffect(() => {
    let cancelled = false;

    (async () => {
      setIsLoading(true);
      try {
        const remote = await fetchAll();
        if (cancelled) return;
        const normalized = normalizeTemplates(Array.isArray(remote) ? remote : []);
        setTemplates((prev) => (areTemplatesEqual(prev, normalized) ? prev : normalized));
        setSelected(normalized.some((tpl) => tpl.name === "default") ? "default" : normalized[0].name);
        setIsDirty(false);
      } catch {
        if (cancelled) return;
        setTemplates([{ name: "default", value: DEFAULT_TEMPLATE }]);
        setSelected("default");
        setIsDirty(false);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchAll]);

  const handleValueChange = (next: string) => {
    setValue(next);
    setTemplates((prev) => prev.map((tpl) => (tpl.name === selected ? { ...tpl, value: next } : tpl)));
    setIsDirty(true);
  };

  const handleSave = () => {
    const name = prompt("Название шаблона:", selected === "default" ? "custom" : selected);
    if (!name) return;
    if (templates.some((tpl) => tpl.name === name) && name !== selected) {
      alert("Шаблон с таким именем уже существует");
      return;
    }
    setTemplates((prev) => {
      const updated = prev.some((tpl) => tpl.name === name)
        ? prev.map((tpl) => (tpl.name === name ? { name, value } : tpl))
        : [...prev, { name, value }];
      setIsDirty(true);
      return normalizeTemplates(updated);
    });
    setSelected(name);
  };

  const handleRename = () => {
    if (selected === "default") return;
    const name = prompt("Новое имя шаблона:", selected);
    if (!name || name === selected) return;
    if (templates.some((tpl) => tpl.name === name)) {
      alert("Шаблон с таким именем уже существует");
      return;
    }
    setTemplates((prev) => {
      const updated = prev.map((tpl) => (tpl.name === selected ? { ...tpl, name } : tpl));
      setIsDirty(true);
      return normalizeTemplates(updated);
    });
    setSelected(name);
  };

  const handleDelete = async () => {
    if (selected === "default") return;
    if (!confirm("Удалить выбранный шаблон на сервере и локально?")) return;
    setTemplates((prev) => {
      const updated = prev.filter((tpl) => tpl.name !== selected);
      setIsDirty(true);
      const normalized = normalizeTemplates(updated);
      setSelected(normalized.some((tpl) => tpl.name === "default") ? "default" : normalized[0].name);
      return normalized;
    });
    try {
      await deleteOne(selected);
    } catch {
      // Сервер недоступен – пользователь всё равно удалил локально, позже сможет отправить заново.
    }
  };

  const handleUploadAllToServer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading || isSaving || !isDirty || !templates.length) return;
    setIsSaving(true);
    try {
      await uploadAll(templates);
      setIsDirty(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFetchFromServer = async () => {
    setIsLoading(true);
    try {
      const remote = await fetchAll();
      const normalized = normalizeTemplates(Array.isArray(remote) ? remote : []);
      setTemplates(normalized);
      setSelected(normalized.some((tpl) => tpl.name === "default") ? "default" : normalized[0].name);
      setIsDirty(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Section>
      <SectionTitle level={1}>Шаблоны экспорта (PHP)</SectionTitle>
      <div className={styles._controls}>
        <Select value={selected} onChange={(e) => setSelected(e.target.value)} disabled={isLoading}>
          {templates.map((tpl) => (
            <option key={tpl.name} value={tpl.name}>
              {tpl.name}
            </option>
          ))}
        </Select>
        <Button onClick={handleSave} disabled={isLoading}>Сохранить</Button>
        <Button onClick={handleRename} disabled={isLoading || selected === "default"}>Переименовать</Button>
        <Button onClick={handleDelete} disabled={isLoading || selected === "default"} variant="danger">Удалить</Button>
      </div>
      <TextArea value={value} onChange={(e) => handleValueChange(e.target.value)} rows={10} disabled={isLoading} />
      <div className={styles._footerRow}>
        <span className={styles._hint}>
          {isDirty
            ? "Изменения сохранены локально. Нажмите «Отправить все шаблоны», чтобы загрузить их на сервер."
            : "Изменения отправлены на сервер."}
        </span>
        <Button
          type="button"
          onClick={handleFetchFromServer}
          variant="secondary"
          disabled={isLoading}
        >
          Загрузить с сервера
        </Button>
      </div>
      <form onSubmit={handleUploadAllToServer} className={styles._formRow}>
        <Button type="submit" disabled={isLoading || isSaving || !isDirty}>Отправить все шаблоны</Button>
      </form>
    </Section>
  );
};

export default TemplatesPage;
