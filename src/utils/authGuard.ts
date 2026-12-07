// Just export types and utility functions that don't require JSX

export type Role = 'user' | 'editor' | 'admin';

// Function to check role permissions on the client side
export const hasPermission = (userRole: Role | undefined, requiredRoles: Role[]): boolean => {
  if (!userRole) return false;
  
  // Admin has all permissions
  if (userRole === 'admin') return true;
  
  // Check if user role is in required roles
  return requiredRoles.includes(userRole);
};


/**
 * Resolve where to send a user after login. Honors `?redirect=/path` and the
 * router `state.from` set by ProtectedRoute, but only for same-origin paths
 * (prevents open-redirects such as `?redirect=//evil.com`).
 */
export const getSafeRedirect = (search: string, state?: { from?: { pathname?: string; search?: string } } | null): string | null => {
  const raw = new URLSearchParams(search).get('redirect')
    || (state?.from?.pathname ? `${state.from.pathname}${state.from.search || ''}` : null);
  if (!raw) return null;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return null;
  if (/^\/(login|register|forgot-password|reset-password)(\/|$|\?)/.test(raw)) return null;
  return raw;
};
