import React from "react";
import { useParams } from "react-router-dom";
import { useMenus } from "../../shared/model/menus";
import { MenuPreview } from "../../widgets/menu-preview/MenuPreview";

const MenuPreviewPage: React.FC = () => {
  const { id } = useParams();
  const { getById } = useMenus();
  const menu = id ? getById(id) : undefined;
  if (!menu) return null;
  return (
    <div>
      <MenuPreview items={menu.items} />
    </div>
  );
};

export default MenuPreviewPage;

