import { useEffect, useState, useSyncExternalStore } from 'react';
import { getUser } from './auth';
import SEO from '../seo/pages.json';

const setMeta = (selector, attr, value) => {
  const el = document.head.querySelector(selector);
  if (el && value) el.setAttribute(attr, value);
};

/** Sets the document title, plus description and canonical for public marketing routes. */
export const useDocTitle = (title) => {
  useEffect(() => {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    const page = SEO.pages[path];
    document.title = page ? page.title : title ? `${title} · FER` : SEO.pages['/'].title;
    const url = `${SEO.site}${path === '/' ? '/' : path}`;
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:url"]', 'content', url);
    if (page) {
      setMeta('meta[name="description"]', 'content', page.description);
      setMeta('meta[property="og:title"]', 'content', page.title);
      setMeta('meta[property="og:description"]', 'content', page.description);
    }
  }, [title]);
};

const subscribe = (cb) => {
  window.addEventListener('fer:auth', cb);
  window.addEventListener('storage', cb);
  return () => { window.removeEventListener('fer:auth', cb); window.removeEventListener('storage', cb); };
};
const snapshot = () => localStorage.getItem('user') || '';

/** Current signed-in user, kept in sync across components and tabs. */
export const useUser = () => {
  const raw = useSyncExternalStore(subscribe, snapshot);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return raw ? getUser() : null;
};

export const useMediaQuery = (q) => {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
};
