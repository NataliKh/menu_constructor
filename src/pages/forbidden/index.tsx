import React from "react";

const ForbiddenPage: React.FC = () => {
  return (
    <div style={{ padding: 16 }}>
      <h1>Доступ запрещён</h1>
      <p>У вас нет прав для просмотра этой страницы.</p>
    </div>
  );
};

export default ForbiddenPage;

