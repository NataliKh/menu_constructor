import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../shared/auth/AuthProvider";
import { Button, Input } from "../../shared/ui/base";

const LoginPage: React.FC = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as any;
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");

  const from = location.state?.from?.pathname || "/menus";

  const [mode, setMode] = React.useState<'login' | 'register'>('login');

  return (
    <div style={{ padding: 16, maxWidth: 420 }}>
      <h1>{mode === 'login' ? 'Вход' : 'Регистрация'}</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (mode === 'login') await login(username, password);
          else await register(username, password);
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
        <div style={{ display: 'flex', gap: 8 }}>
          <Button type="submit">{mode === 'login' ? 'Войти' : 'Зарегистрироваться'}</Button>
          <Button type="button" variant="secondary" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Регистрация' : 'У меня есть аккаунт'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default LoginPage;
