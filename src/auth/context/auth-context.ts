import { useContext } from 'react';
import { LocalAuthContext } from '@/auth/providers/auth-provider';

// Re-export useAuth hooked to the provider implementation
export function useAuth() {
  return useContext(LocalAuthContext);
}
