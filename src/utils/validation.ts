export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const validateRequired = (value: string): boolean => {
  return value.trim().length > 0;
};

export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

export const getValidationError = (field: string, value: string, rules: string[]): string | null => {
  for (const rule of rules) {
    switch (rule) {
      case 'email':
        if (!validateEmail(value)) return 'Введите корректный email';
        break;
      case 'url':
        if (!validateUrl(value)) return 'Введите корректный URL';
        break;
      case 'required':
        if (!validateRequired(value)) return 'Это поле обязательно';
        break;
      case 'password':
        if (!validatePassword(value)) return 'Пароль должен быть не менее 6 символов';
        break;
    }
  }
  return null;
};