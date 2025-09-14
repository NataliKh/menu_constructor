import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../shared/auth/AuthProvider";
import { Button, Input } from "../../shared/ui/base";

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as any;
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");

  const from = location.state?.from?.pathname || "/menus";

  return (
    <div style={{ padding: 16, maxWidth: 420 }}>
      <h1>Вход</h1>
      <p style={{ color: "#666", marginTop: -8 }}>
        Подсказка: введите логин <b>admin</b>, чтобы получить роль администратора.
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await login(username, password);
          navigate(from, { replace: true });
        }}
        style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}
      >
        <label>
          Логин
          <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Логин" />
        </label>
        <label>
          Пароль
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Пароль" />
        </label>
        <Button type="submit">Войти</Button>
      </form>
    </div>
  );
};

export default LoginPage;

