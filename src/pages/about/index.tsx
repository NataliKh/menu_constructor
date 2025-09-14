import React from "react";

const AboutPage: React.FC = () => {
  return (
    <div style={{ padding: 16 }}>
      <h1>О проекте</h1>
      <p>
        Это дипломный проект: конструктор меню на React + Vite.
        Здесь вы можете создавать, редактировать и экспортировать меню,
        а также импортировать данные из JSON/CSV/Google Sheets.
      </p>
      <p>
        Для демонстрации роутинга эта страница доступна по адресу /about.
      </p>
    </div>
  );
};

export default AboutPage;

