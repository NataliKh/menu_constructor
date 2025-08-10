import { useState } from 'react';

interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
}

interface ApiError {
  message: string;
  status?: number;
}

export function useApi<T>() {
  const [response, setResponse] = useState<ApiResponse<T>>({
    data: null,
    error: null,
    loading: false,
  });

  const execute = async (fn: () => Promise<T>) => {
    setResponse({ data: null, error: null, loading: true });
    
    try {
      const data = await fn();
      setResponse({ data, error: null, loading: false });
      return data;
    } catch (error) {
      const apiError: ApiError = {
        message: error instanceof Error ? error.message : 'Неизвестная ошибка',
        status: error && typeof error === 'object' && 'response' in error
          ? (error as { response?: { status?: number } }).response?.status
          : undefined,
      };
      
      setResponse({ data: null, error: apiError.message, loading: false });
      throw error;
    }
  };

  return { ...response, execute };
}