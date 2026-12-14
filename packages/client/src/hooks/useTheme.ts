import { useEffect, useState } from 'react';
import { useLocalStorage } from './useLocalStorage';

export type ThemePref = 'system' | 'light' | 'dark';

export interface Theme {
  pref: ThemePref;
  resolved: 'light' | 'dark';
  setPref: (pref: ThemePref) => void;
  /** True inside the VS Code webview, where the editor theme decides. */
  managed: boolean;
}

const SYSTEM_LIGHT = '(prefers-color-scheme: light)';

export function useTheme(): Theme {
  const [pref, setPref] = useLocalStorage<ThemePref>('acr-theme', 'system');
  const [systemLight, setSystemLight] = useState(() => window.matchMedia(SYSTEM_LIGHT).matches);
  const [vscodeKind, setVscodeKind] = useState<string | null>(() => (window as { __ACR_THEME_KIND?: string }).__ACR_THEME_KIND ?? null);
  const managed = Boolean((window as { __ACR_VSCODE?: boolean }).__ACR_VSCODE);

  useEffect(() => {
    const mq = window.matchMedia(SYSTEM_LIGHT);
    const onChange = () => setSystemLight(mq.matches);
    mq.addEventListener('change', onChange);
    function onMessage(e: MessageEvent) {
      if (e.data?.type === 'acr-vscode-theme' && typeof e.data.themeKind === 'string') setVscodeKind(e.data.themeKind);
    }
    window.addEventListener('message', onMessage);
    return () => { mq.removeEventListener('change', onChange); window.removeEventListener('message', onMessage); };
  }, []);

  const resolved: 'light' | 'dark' = managed
    ? (vscodeKind?.includes('light') ? 'light' : 'dark')
    : pref === 'system' ? (systemLight ? 'light' : 'dark') : pref;

  useEffect(() => { document.documentElement.dataset.theme = resolved; }, [resolved]);

  return { pref, resolved, setPref, managed };
}
