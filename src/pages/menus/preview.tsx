import React from "react";
import { useParams } from "react-router-dom";
import { useMenusStore } from "../../shared/store/menus";
import { MenuPreview } from "../../widgets/menu-preview/MenuPreview";

const MenuPreviewPage: React.FC = () => {
  const { id } = useParams();
  const getById = useMenusStore((s) => s.getById);
  const menu = id ? getById(id) : undefined;
  if (!menu) return null;
  return (
    <div>
      <MenuPreview items={menu.items} />
    </div>
  );
};

export default MenuPreviewPage;
