/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, type ReactNode } from 'react';
import { resolveOrganizationFromEnv } from '@studio/ui-core';

interface OrgContextValue {
  org: string;
  setOrg: (org: string) => void;
}

const OrgContext = createContext<OrgContextValue | null>(null);

export function OrgProvider({ children }: { children: ReactNode }) {
  const [org, setOrgState] = useState<string>(() => resolveOrganizationFromEnv());

  function setOrg(next: string) {
    const key = next.trim().toLowerCase();
    const storage = typeof window !== 'undefined' ? window.localStorage : undefined;
    if (storage && typeof storage.setItem === 'function') {
      storage.setItem('organization', key);
    }
    setOrgState(key);
  }

  return <OrgContext.Provider value={{ org, setOrg }}>{children}</OrgContext.Provider>;
}

export function useOrg(): OrgContextValue {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error('useOrg must be used within OrgProvider');
  return ctx;
}
