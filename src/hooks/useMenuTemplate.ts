import { useState } from 'react';
import type { MenuItem } from '../entities/menu';

interface MenuTemplateItem extends MenuItem {
  children?: MenuTemplateItem[];
}

interface TemplateStyles {
  templateIf?: string;
  templateEndIf?: string;
  templateChildren?: string;
  templatePlaceholder?: string;
}

// Мини-шаблонизатор для PHP-экспорта меню
export const useMenuTemplate = () => {
  const [phpPreview, setPhpPreview] = useState<string>('');

  const renderMenuWithTemplate = (items: MenuTemplateItem[], template: string): string => {
    return items
      .map((item) => {
        let out = template;
        // Простая подстановка {{field}}
        Object.keys(item).forEach((key) => {
          if (key !== "children") {
            out = out.replaceAll(`{{${key}}}`, item[key as keyof MenuTemplateItem] as string ?? "");
          }
        });
        // Условие {{#if children}} ... {{/if}}
        out = out.replace(/{{#if children}}([\s\S]*?){{\/if}}/g, (_, block) =>
          item.children && item.children.length > 0 ? block : ""
        );
        // Вложенность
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
  };

  // Подсветка плейсхолдеров в шаблоне
  const highlightTemplate = (template: string, styles: TemplateStyles) => {
    // Один проход: сначала управляющие конструкции, потом children, потом остальные плейсхолдеры
    return template.replace(
      /({{#if [^}]+}}|{{\/if}}|{{children}}|{{[^}]+}})/g,
      (match) => {
        if (/^{{#if /.test(match))
          return `<span class="${styles?.templateIf || ''}">${match}</span>`;
        if (/^{{\/if}}$/.test(match))
          return `<span class="${styles?.templateEndIf || ''}">${match}</span>`;
        if (match === "{{children}}")
          return `<span class="${styles?.templateChildren || ''}">${match}</span>`;
        return `<span class="${styles?.templatePlaceholder || ''}">${match}</span>`;
      }
    );
  };

  const generatePHPPreview = (menu: MenuItem[], template: string) => {
    const phpCode = `<?php
// Автогенерированное меню
echo <<<HTML
${renderMenuWithTemplate(menu as MenuTemplateItem[], template)}
HTML;
?>`;
    setPhpPreview(phpCode);
    return phpCode;
  };

  return {
    phpPreview,
    setPhpPreview,
    renderMenuWithTemplate,
    highlightTemplate,
    generatePHPPreview,
  };
};