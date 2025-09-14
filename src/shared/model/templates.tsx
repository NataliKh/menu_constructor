import React from "react";

const TEMPLATES_KEY = "menu-constructor-php-templates";

export interface TemplateItem { name: string; value: string }

interface TemplatesContextValue {
  templates: TemplateItem[];
  selected: string;
  setSelected: (name: string) => void;
  upsertTemplate: (name: string, value: string) => void;
  renameTemplate: (oldName: string, newName: string) => void;
  deleteTemplate: (name: string) => void;
  getSelectedValue: () => string;
}

const defaultTemplate = `<li>
  <a href="{{uri}}">{{text}}</a>
  {{#if children}}
    <ul>
      {{children}}
    </ul>
  {{/if}}
</li>`;

const TemplatesContext = React.createContext<TemplatesContextValue | null>(null);

export const TemplatesProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [templates, setTemplates] = React.useState<TemplateItem[]>([{ name: "default", value: defaultTemplate }]);
  const [selected, setSelected] = React.useState<string>("default");
  const didInit = React.useRef(false);

  React.useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    try {
      const saved = localStorage.getItem(TEMPLATES_KEY);
      if (saved) {
        const arr = JSON.parse(saved);
        if (Array.isArray(arr) && arr.length > 0) {
          setTemplates(arr);
          setSelected(arr[0]?.name ?? "default");
        }
      }
    } catch {}
  }, []);

  React.useEffect(() => {
    if (!templates || templates.length === 0) return;
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
  }, [templates]);

  const upsertTemplate = React.useCallback((name: string, value: string) => {
    setTemplates((prev) => {
      const idx = prev.findIndex((t) => t.name === name);
      if (idx === -1) return [...prev, { name, value }];
      const copy = [...prev];
      copy[idx] = { name, value };
      return copy;
    });
    setSelected(name);
  }, []);

  const renameTemplate = React.useCallback((oldName: string, newName: string) => {
    setTemplates((prev) => prev.map((t) => (t.name === oldName ? { ...t, name: newName } : t)));
    setSelected((s) => (s === oldName ? newName : s));
  }, []);

  const deleteTemplate = React.useCallback((name: string) => {
    setTemplates((prev) => prev.filter((t) => t.name !== name));
    setSelected((s) => (s === name ? "default" : s));
  }, []);

  const getSelectedValue = React.useCallback(() => {
    const found = templates.find((t) => t.name === selected);
    return found?.value ?? defaultTemplate;
  }, [templates, selected]);

  const value = React.useMemo(
    () => ({ templates, selected, setSelected, upsertTemplate, renameTemplate, deleteTemplate, getSelectedValue }),
    [templates, selected, setSelected, upsertTemplate, renameTemplate, deleteTemplate, getSelectedValue]
  );

  return <TemplatesContext.Provider value={value}>{children}</TemplatesContext.Provider>;
};

export function useTemplates() {
  const ctx = React.useContext(TemplatesContext);
  if (!ctx) throw new Error("useTemplates must be used within TemplatesProvider");
  return ctx;
}

