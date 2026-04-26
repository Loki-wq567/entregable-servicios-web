import { useRoutes } from 'react-router';
import { authRoutes } from './auth-routes';

/**
 * Handles all authentication related routes mounted at /auth/*.
 * Uses the route definitions from `auth-routes.tsx` so login/signup pages are reachable.
 */
export function AuthRouting() {
	const element = useRoutes(authRoutes as any);
	return element;
}
