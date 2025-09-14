import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface TemplateItem { name: string; value: string }

interface TemplatesState {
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

const TEMPLATES_KEY = "menu-constructor-php-templates";

export const useTemplatesStore = create<TemplatesState>()(
  persist(
    (set, get) => ({
      templates: [{ name: "default", value: defaultTemplate }],
      selected: "default",
      setSelected: (name) => set({ selected: name }),
      upsertTemplate: (name, value) => set((state) => {
        const idx = state.templates.findIndex((t) => t.name === name);
        if (idx === -1) return { templates: [...state.templates, { name, value }], selected: name };
        const copy = [...state.templates];
        copy[idx] = { name, value };
        return { templates: copy, selected: name };
      }),
      renameTemplate: (oldName, newName) => set((state) => ({
        templates: state.templates.map((t) => (t.name === oldName ? { ...t, name: newName } : t)),
        selected: state.selected === oldName ? newName : state.selected,
      })),
      deleteTemplate: (name) => set((state) => ({
        templates: state.templates.filter((t) => t.name !== name),
        selected: state.selected === name ? "default" : state.selected,
      })),
      getSelectedValue: () => {
        const { templates, selected } = get();
        const found = templates.find((t) => t.name === selected);
        return found?.value ?? defaultTemplate;
      },
    }),
    { name: "templates-store", partialize: (s) => ({ templates: s.templates, selected: s.selected }) }
  )
);

// keep legacy key synchronized
useTemplatesStore.subscribe((state) => {
  try {
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(state.templates));
  } catch {}
});

