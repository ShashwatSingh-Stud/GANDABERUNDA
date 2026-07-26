import { useEffect, useState, useCallback } from 'react';
import { api } from './client';

export function useConnection() {
  const [status, setStatus] = useState('checking'); // 'checking' | 'online' | 'offline'

  const check = useCallback(async () => {
    try {
      await api.health();
      setStatus('online');
    } catch {
      setStatus('offline');
    }
  }, []);

  useEffect(() => {
    check();
    const id = setInterval(check, 15000);
    return () => clearInterval(id);
  }, [check]);

  return { status, recheck: check };
}
