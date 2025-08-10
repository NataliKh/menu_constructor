import { useState, useEffect } from 'react';

const TEMPLATES_KEY = "menu-constructor-php-templates";

export interface Template {
  name: string;
  value: string;
}

export const useTemplates = () => {
  const [templates, setTemplates] = useState<Template[]>([
    { name: "default", value: `<li>
  <a href="{{uri}}">{{text}}</a>
  {{#if children}}
    <ul>
      {{children}}
    </ul>
  {{/if}}
</li>` }
  ]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("default");

  useEffect(() => {
    const stored = localStorage.getItem(TEMPLATES_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setTemplates(parsed);
      } catch (error) {
        console.error('Ошибка при загрузке шаблонов:', error);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
  }, [templates]);

  const saveTemplate = (name: string, value: string) => {
    const newTemplate = { name, value };
    setTemplates([...templates, newTemplate]);
    setSelectedTemplate(name);
  };

  const updateTemplate = (name: string, value: string) => {
    setTemplates(templates.map(t => t.name === name ? { ...t, value } : t));
  };

  const deleteTemplate = (name: string) => {
    if (name === "default") return;
    setTemplates(templates.filter(t => t.name !== name));
    if (selectedTemplate === name) {
      setSelectedTemplate("default");
    }
  };

  const renameTemplate = (oldName: string, newName: string) => {
    if (oldName === "default") return;
    setTemplates(templates.map(t => t.name === oldName ? { ...t, name: newName } : t));
    if (selectedTemplate === oldName) {
      setSelectedTemplate(newName);
    }
  };

  const getCurrentTemplate = () => {
    return templates.find(t => t.name === selectedTemplate) || templates[0];
  };

  return {
    templates,
    selectedTemplate,
    setSelectedTemplate,
    saveTemplate,
    updateTemplate,
    deleteTemplate,
    renameTemplate,
    getCurrentTemplate,
  };
};