import { useState } from 'react';
import type { MenuItem } from '../entities/menu';

interface ExportableMenuItem extends MenuItem {
  children?: ExportableMenuItem[];
}

// Удаляет пустые children у листьев
function removeEmptyChildren(items: ExportableMenuItem[]): ExportableMenuItem[] {
  return items.map((item) => {
    const newItem = { ...item };
    if (newItem.children) {
      newItem.children = removeEmptyChildren(newItem.children);
      if (newItem.children.length === 0) {
        delete newItem.children;
      }
    }
    return newItem;
  });
}

export const useExport = () => {
  const [copied, setCopied] = useState(false);

  // --- Экспорт JSON ---
  const exportJSON = (menu: MenuItem[], name: string) => {
    const cleanedMenu = removeEmptyChildren(menu as ExportableMenuItem[]);
    const data = JSON.stringify(cleanedMenu, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name || "menu"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- Экспорт PHP ---
  const menuToPHP = (
    menu: MenuItem[],
    tpl: "ul" | "nav" | "div" = "ul",
    level = 0
  ): string => {
    const tag = tpl === "ul" ? "ul" : tpl === "nav" ? "nav" : "div";
    const liTag = tpl === "ul" ? "li" : "div";
    let out = "";
    if (!menu || menu.length === 0) return "";
    out += `\n<${tag}>`;
    for (const item of menu) {
      out += `\n  <${liTag}`;
      if (item.className) out += ` class="${item.className}"`;
      out += ">";
      if (item.uri) {
        out += `<a href="${item.uri}">${item.text}</a>`;
      } else {
        out += item.text;
      }
      if (item.children && item.children.length > 0) {
        out += menuToPHP(item.children, tpl, level + 1);
      }
      out += `</${liTag}>`;
    }
    out += `\n</${tag}>`;
    return out;
  };

  const exportPHP = (menu: MenuItem[], name: string, template: "ul" | "nav" | "div") => {
    const phpCode = menuToPHP(menu, template);
    const blob = new Blob([phpCode], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name || "menu"}.php`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return true;
    } catch (err) {
      console.error("Ошибка при копировании:", err);
      return false;
    }
  };

  return {
    exportJSON,
    exportPHP,
    menuToPHP,
    copyToClipboard,
    copied,
  };
};