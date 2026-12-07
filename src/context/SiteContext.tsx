import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEFAULT_SITE_CONTENT } from '../data/defaultContent';

const SiteContext = createContext<any>(DEFAULT_SITE_CONTENT);
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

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
  const [content, setContent] = useState<any>(DEFAULT_SITE_CONTENT);
  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/site-settings`).then((r) => r.ok ? r.json() : Promise.reject()).then((value) => {
      if (active) setContent(merge(DEFAULT_SITE_CONTENT, value));
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  return <SiteContext.Provider value={content}>{children}</SiteContext.Provider>;
}

export function useSite() { return useContext(SiteContext); }
