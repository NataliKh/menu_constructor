import React from "react";
import { useParams } from "react-router-dom";
import { api } from "../../shared/api/client";
import type { MenuItem } from "../../entities/menu";
import { useTemplatesServer } from "../../features/templates/useTemplatesServer";
import { Button, Select, TextArea, Section, SectionTitle } from "../../shared/ui/base";
import styles from "./Export.module.css";

function removeEmptyChildren(items: any[]): any[] {
  return items.map((item: any) => {
    const newItem: any = { ...item };
    if (newItem.children) {
      newItem.children = removeEmptyChildren(newItem.children);
      if (newItem.children.length === 0) delete newItem.children;
    }
    return newItem;
  });
}

function exportJSON(menu: MenuItem[], name: string) {
  const cleanedMenu = removeEmptyChildren(menu);
  const data = JSON.stringify(cleanedMenu, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name || "menu"}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

const MenuExportPage: React.FC = () => {
  const { id } = useParams();
  const [menu, setMenu] = React.useState<{ id: string; name: string; items: MenuItem[] } | null>(null);
  const { fetchAll } = useTemplatesServer();
  const [templates, setTemplates] = React.useState<{ name: string; value: string }[]>([]);
  const [selected, setSelected] = React.useState<string>("default");
  React.useEffect(() => {
    let alive = true;
    async function load() {
      if (!id) return;
      const data = await api.get<{ id: string; name: string; items: MenuItem[] }>(`/api/menus/${id}`);
      if (!alive) return;
      setMenu(data);
    }
    load();
    return () => { alive = false; };
  }, [id]);
  React.useEffect(() => {
    (async () => {
      const remote = await fetchAll();
      if (Array.isArray(remote) && remote.length) {
        setTemplates(remote);
        setSelected(remote[0].name);
      }
    })();
  }, [fetchAll]);
  const [phpPreview, setPhpPreview] = React.useState("");

  if (!menu) return null;

  const handleGeneratePHP = () => {
    const tpl = templates.find(t => t.name === selected)?.value ?? "";
    const functionBody = `function renderMenu($items) {\n    $out = '';\n    foreach ($items as $item) {\n        $out .= <<<HTML\n" . renderMenuItem($item) . "\nHTML;\n    }\n    return $out;\n}\n\nfunction renderMenuItem($item) {\n    $out = '';\n    // --- Пользовательский шаблон ---\n    $out .= <<<HTML\n${tpl}\nHTML;\n    return $out;\n}`;
    const example = `// пример использования:\necho '<ul>' . renderMenu($menuArray) . '</ul>';`;
    setPhpPreview(
      `<?php\n// Генерация меню с помощью шаблона\n${functionBody}\n\n${example}\n?>`
    );
  };

  const handleDownloadPHP = () => {
    const blob = new Blob([phpPreview], { type: "text/x-php" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${menu.name || "menu"}.php`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Section>
      <SectionTitle level={1}>Экспорт меню</SectionTitle>
      <div className={styles._row}>
        <Button onClick={() => exportJSON(menu.items, menu.name)}>Скачать JSON</Button>
        <Button onClick={handleGeneratePHP}>Сгенерировать PHP</Button>
      </div>

      <div>
        <div className={styles._label}>Шаблон PHP:</div>
        <div className={styles._selectRow}>
          <Select value={selected} onChange={(e) => setSelected(e.target.value)}>
            {templates.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {phpPreview && (
        <div>
          <div className={styles._row} style={{ justifyContent: "space-between" }}>
            <span>PHP предпросмотр:</span>
            <Button onClick={handleDownloadPHP}>Скачать PHP</Button>
          </div>
          <TextArea readOnly rows={10} value={phpPreview} />
        </div>
      )}
    </Section>
  );
};

export default MenuExportPage;
