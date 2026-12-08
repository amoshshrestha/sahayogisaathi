import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEFAULT_SITE_CONTENT, type SiteContent } from '../data/defaultContent';
import { applyTheme } from '../theme';

const SiteContext = createContext<SiteContent>(DEFAULT_SITE_CONTENT);
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Stored image paths → URLs the browser can load:
 *   "/uploads/..." → uploaded through the admin panel, served by the API
 *   "/images/..."  → bundled with this website (public/images)
 */
export function mediaUrl(path: string | undefined | null): string {
  if (!path) return '';
  if (path.startsWith('/uploads/')) return `${API_URL}${path}`;
  return path;
}

/** "Thanks, {name}" + { name: 'Asha' } → "Thanks, Asha". */
export function fillTemplate(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

function merge(base: any, override: any): any {
  if (Array.isArray(base)) return Array.isArray(override) ? override : base;
  if (base && typeof base === 'object') {
    const result = { ...base };
    if (override && typeof override === 'object') {
      Object.keys(base).forEach((key) => { if (key in override) result[key] = merge(base[key], override[key]); });
    }
    return result;
  }
  return typeof override === typeof base ? override : base;
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/site-settings`).then((r) => r.ok ? r.json() : Promise.reject()).then((value) => {
      if (!active) return;
      const live: SiteContent = merge(DEFAULT_SITE_CONTENT, value);
      setContent(live);
      // Until now the colours saved from the last visit (main.tsx) were showing.
      applyTheme(live.theme);
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  return <SiteContext.Provider value={content}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteContent { return useContext(SiteContext); }
