// Тестовый API сервер для проверки отправки данных
export const testApi = {
  // Моковый сервер для тестирования
  mockServer: {
    login: async (email: string, password: string) => {
      // Имитация задержки сети
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (email === 'test@example.com' && password === 'password123') {
        return { token: 'mock-jwt-token', user: { email } };
      }
      throw new Error('Неверные учетные данные');
    },

    exportMenu: async (data: {
      name: string;
      items: unknown[];
      format: string;
    }) => {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Возвращаем успешный ответ
      return {
        success: true,
        message: `Меню "${data.name}" успешно экспортировано в формате ${data.format}`,
        exportedItems: data.items.length,
      };
    },
  },

  // Проверка подключения к реальному серверу
  checkConnection: async (endpoint: string) => {
    try {
      const response = await fetch(endpoint, {
        method: 'OPTIONS',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      return {
        success: response.ok,
        status: response.status,
        message: response.ok ? 'Сервер доступен' : 'Сервер недоступен',
      };
    } catch {
      return {
        success: false,
        status: 0,
        message: 'Ошибка подключения к серверу',
      };
    }
  },
};