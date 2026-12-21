import { useEffect } from 'react';

export const FILES_CHANGED = 'synce:files-changed';

export function emit(name: string) {
  window.dispatchEvent(new Event(name));
}

export function useListen(name: string, handler: () => void) {
  useEffect(() => {
    window.addEventListener(name, handler);
    return () => window.removeEventListener(name, handler);
  }, [name, handler]);
}
