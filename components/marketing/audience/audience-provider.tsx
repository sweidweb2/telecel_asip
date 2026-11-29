"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { AudienceModal } from "@/components/marketing/audience/audience-modal";
import type { Locale } from "@/constants/locales";
import {
  AUDIENCE_CHANGE_EVENT,
  AUDIENCE_STORAGE_KEY,
  getBrowserStorage,
  isAudienceModalExcludedPath,
  isAutomatedBrowser,
  isAudienceRole,
  parseStoredAudience,
  writeAudience,
  type AudienceChoice,
  type AudienceRole,
} from "@/lib/audience/audience-storage";

type AudienceContextValue = {
  /** Valid stored (or this-session) choice; null until chosen or before hydration. */
  choice: AudienceChoice | null;
  /** Founder / investor only — `null` for skip or no choice. */
  role: AudienceRole | null;
  /** False during SSR and hydration; true once the client has read storage. */
  ready: boolean;
  choose: (choice: AudienceChoice) => void;
  openChooser: () => void;
};

const AudienceContext = createContext<AudienceContextValue | null>(null);

function subscribe(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    // Other tabs; `key === null` means storage was cleared.
    if (event.key === null || event.key === AUDIENCE_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(AUDIENCE_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(AUDIENCE_CHANGE_EVENT, onChange);
  };
}

/** Primitive snapshot so React can compare it; expiry is evaluated on read. */
function readStoredChoice(): AudienceChoice | "" {
  const storage = getBrowserStorage();
  if (!storage) return "";
  try {
    const parsed = parseStoredAudience(
      storage.getItem(AUDIENCE_STORAGE_KEY),
      Date.now(),
    );
    return parsed?.role ?? "";
  } catch {
    return "";
  }
}

const noopSubscribe = () => () => {};

/**
 * Client-side audience preference for public pages. Server HTML is always
 * the neutral page; after hydration the stored choice is applied as
 * `<html data-audience="founder|investor">` (CSS-only emphasis, no layout
 * shift) and the arrival modal opens when there is no valid choice.
 *
 * Any element with `data-audience-choice="founder|investor"` (hero buttons,
 * mobile pathway bar) saves that choice when clicked.
 */
export function AudienceProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const ready = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const stored = useSyncExternalStore<AudienceChoice | "">(
    subscribe,
    readStoredChoice,
    () => "",
  );
  // Fallback when storage is blocked, so the modal does not reopen on every page.
  const [sessionChoice, setSessionChoice] = useState<AudienceChoice | null>(
    null,
  );
  const [chooserOpen, setChooserOpen] = useState(false);

  const choice: AudienceChoice | null = ready
    ? stored || sessionChoice
    : null;
  const role = isAudienceRole(choice) ? choice : null;

  const choose = useCallback((next: AudienceChoice) => {
    writeAudience(getBrowserStorage(), next);
    setSessionChoice(next);
    setChooserOpen(false);
    window.dispatchEvent(new Event(AUDIENCE_CHANGE_EVENT));
  }, []);

  const openChooser = useCallback(() => setChooserOpen(true), []);

  // ✕ / Esc / backdrop: counts as "Just browsing" on arrival, but keeps an
  // existing choice when the visitor reopened the chooser via "Switch".
  const dismiss = useCallback(() => {
    if (choice !== null) {
      setChooserOpen(false);
      return;
    }
    choose("skip");
  }, [choice, choose]);

  // Reflect the role on <html> for CSS emphasis. DOM only — no React state.
  useEffect(() => {
    const root = document.documentElement;
    if (role) {
      root.dataset.audience = role;
    } else {
      delete root.dataset.audience;
    }
  }, [role]);

  useEffect(
    () => () => {
      delete document.documentElement.dataset.audience;
    },
    [],
  );

  // Delegated: hero / pathway buttons opt in with `data-audience-choice`.
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const el = target.closest<HTMLElement>("[data-audience-choice]");
      const value = el?.dataset.audienceChoice;
      if (isAudienceRole(value)) choose(value);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [choose]);

  const arrivalOpen =
    ready &&
    choice === null &&
    !isAudienceModalExcludedPath(pathname) &&
    !isAutomatedBrowser();
  const modalOpen = chooserOpen || arrivalOpen;

  const value = useMemo<AudienceContextValue>(
    () => ({ choice, role, ready, choose, openChooser }),
    [choice, role, ready, choose, openChooser],
  );

  return (
    <AudienceContext.Provider value={value}>
      {children}
      <AudienceModal
        locale={locale}
        open={modalOpen}
        current={role}
        onChoose={choose}
        onDismiss={dismiss}
      />
    </AudienceContext.Provider>
  );
}

export function useAudience(): AudienceContextValue {
  const context = useContext(AudienceContext);
  if (!context) {
    throw new Error("useAudience must be used inside <AudienceProvider>");
  }
  return context;
}

/** Same as {@link useAudience} but safe outside the provider (returns null). */
export function useOptionalAudience(): AudienceContextValue | null {
  return useContext(AudienceContext);
}
