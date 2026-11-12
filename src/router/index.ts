import { useState, useEffect } from 'react';
import { restaurantStore } from '../store/restaurantStore';

export interface RouteMatch {
  path: string;
  params: Record<string, string>;
  query: URLSearchParams;
}

// Parse pathname and hash fallback
function getCurrentLocation(): { pathname: string; search: string } {
  // If hash is used (e.g. #/admin/dashboard), normalize
  const hash = window.location.hash;
  if (hash.startsWith('#/')) {
    const [pathPart, queryPart] = hash.slice(1).split('?');
    return {
      pathname: pathPart || '/',
      search: queryPart ? `?${queryPart}` : ''
    };
  }

  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || ''
  };
}

export function matchRoute(pattern: string, pathname: string): Record<string, string> | null {
  const patternSegments = pattern.split('/').filter(Boolean);
  const pathSegments = pathname.split('/').filter(Boolean);

  if (patternSegments.length !== pathSegments.length) {
    return null;
  }

  const params: Record<string, string> = {};
  for (let i = 0; i < patternSegments.length; i++) {
    const p = patternSegments[i];
    const actual = pathSegments[i];
    if (p.startsWith(':')) {
      params[p.slice(1)] = decodeURIComponent(actual);
    } else if (p !== actual) {
      return null;
    }
  }

  return params;
}

export function navigate(to: string) {
  // Use hash-based navigation for 100% reliable reload and deep linking in iframe sandbox environments
  if (!to.startsWith('/')) {
    to = '/' + to;
  }
  window.location.hash = '#' + to;
}

export function useAppRoute(): RouteMatch {
  const [loc, setLoc] = useState(getCurrentLocation());

  useEffect(() => {
    const handlePopState = () => {
      setLoc(getCurrentLocation());
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const query = new URLSearchParams(loc.search);

  // Protected Admin Route Guard
  const currentUser = restaurantStore.getCurrentUser();
  const isAdminRoute = loc.pathname.startsWith('/admin') && loc.pathname !== '/admin/login';

  if (isAdminRoute && !currentUser) {
    return {
      path: '/admin/login',
      params: {},
      query
    };
  }

  return {
    path: loc.pathname,
    params: {},
    query
  };
}
