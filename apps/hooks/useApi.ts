// hooks/useApi.ts
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

interface UseApiOptions<T> {
  onSuccess?: (data: T) => void;
  onError?: (error: any) => void;
  showSuccessMessage?: boolean;
  successMessage?: string;
  showErrorMessage?: boolean;
  errorMessage?: string;
}

export function useApi<T = any>(
  apiFunction: (...args: any[]) => Promise<T>,
  options: UseApiOptions<T> = {}
) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  const {
    onSuccess,
    onError,
    showSuccessMessage = false,
    successMessage = 'Operation completed successfully',
    showErrorMessage = true,
    errorMessage = 'An error occurred',
  } = options;

  const execute = useCallback(
    async (...args: any[]) => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await apiFunction(...args);
        setData(result);
        
        if (showSuccessMessage) {
          Alert.alert('Success', successMessage);
        }
        
        onSuccess?.(result);
        return result;
      } catch (err: any) {
        setError(err);
        
        if (showErrorMessage) {
          Alert.alert(
            'Error',
            err.response?.data?.error || errorMessage
          );
        }
        
        onError?.(err);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [apiFunction, onSuccess, onError, showSuccessMessage, successMessage, showErrorMessage, errorMessage]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    data,
    isLoading,
    error,
    execute,
    reset,
  };
}

// Specialized hooks for common operations
export function useGet<T = any>(
  apiFunction: (...args: any[]) => Promise<T>,
  options?: UseApiOptions<T>
) {
  return useApi<T>(apiFunction, options);
}

export function usePost<T = any, D = any>(
  apiFunction: (data: D) => Promise<T>,
  options?: UseApiOptions<T>
) {
  return useApi<T>(apiFunction, options);
}

export function usePut<T = any, D = any>(
  apiFunction: (id: number, data: D) => Promise<T>,
  options?: UseApiOptions<T>
) {
  return useApi<T>(apiFunction, options);
}

export function useDelete<T = any>(
  apiFunction: (id: number) => Promise<T>,
  options?: UseApiOptions<T>
) {
  return useApi<T>(apiFunction, {
    showSuccessMessage: true,
    successMessage: 'Deleted successfully',
    ...options,
  });
}