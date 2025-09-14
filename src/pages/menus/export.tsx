import React from "react";
import { useParams } from "react-router-dom";
import { api } from "../../shared/api/client";
import type { MenuItem } from "../../entities/menu";
import { useTemplatesStore } from "../../shared/store/templates";
import { Button, Select, TextArea } from "../../shared/ui/base";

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

function renderMenuWithTemplate(items: any[], template: string): string {
  return items
    .map((item) => {
      let out = template;
      Object.keys(item).forEach((key) => {
        if (key !== "children") {
          out = out.replaceAll(`{{${key}}}`, (item as any)[key] ?? "");
        }
      });
      out = out.replace(/{{#if children}}([\s\S]*?){{\/if}}/g, (_, block) =>
        item.children && item.children.length > 0 ? block : ""
      );
      if (out.includes("{{children}}")) {
        out = out.replaceAll(
          "{{children}}",
          item.children && item.children.length > 0
            ? renderMenuWithTemplate(item.children, template)
            : ""
        );
      }
      return out;
    })
    .join("\n");
}

const MenuExportPage: React.FC = () => {
  const { id } = useParams();
  const [menu, setMenu] = React.useState<{ id: string; name: string; items: MenuItem[] } | null>(null);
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
  const templates = useTemplatesStore((s) => s.templates);
  const selected = useTemplatesStore((s) => s.selected);
  const setSelected = useTemplatesStore((s) => s.setSelected);
  const getSelectedValue = useTemplatesStore((s) => s.getSelectedValue);
  const [phpPreview, setPhpPreview] = React.useState("");

  if (!menu) return null;

  const handleGeneratePHP = () => {
    const tpl = getSelectedValue();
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
    <div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <Button onClick={() => exportJSON(menu.items, menu.name)}>Скачать JSON</Button>
        <Button onClick={handleGeneratePHP}>Сгенерировать PHP</Button>
      </div>

      <div style={{ margin: "16px 0" }}>
        <div style={{ fontWeight: 600, marginBottom: 4 }}>Шаблон PHP:</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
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
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span>PHP предпросмотр:</span>
            <Button onClick={handleDownloadPHP}>Скачать PHP</Button>
          </div>
          <TextArea readOnly rows={10} value={phpPreview} />
        </div>
      )}
    </div>
  );
};

export default MenuExportPage;
