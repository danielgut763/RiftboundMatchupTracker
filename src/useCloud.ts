import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import type { AppData } from "./types";
import { supabase, type OAuthProvider } from "./supabase";
import { deleteAccount, pullAll, pushDiff } from "./cloud";
import { emptyData, loadData, saveData } from "./store";
import { LIMITS, cloneWithNewIds } from "./validate";

export type SyncStatus = "guest" | "loading" | "saved" | "saving" | "error";

const DEBOUNCE_MS = 1200;
const GUEST = "guest";

export function useCloud() {
  const [data, setData] = useState<AppData>(loadData);
  const [owner, setOwner] = useState<string>(GUEST);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(!supabase);
  const [status, setStatus] = useState<SyncStatus>("guest");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [guestData, setGuestData] = useState<AppData | null>(null);

  const synced = useRef<AppData>(emptyData());
  const ready = useRef(false);
  const dataRef = useRef(data);
  const guestSnapshot = useRef<AppData | null>(null);
  const chain = useRef<Promise<void>>(Promise.resolve());
  const userId = session?.user.id ?? null;
  dataRef.current = data;

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: s }) => {
      setSession(s.session);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (userId) return;
    ready.current = false;
    setStatus("guest");
    setGuestData(null);
    if (owner !== GUEST) {
      setData(guestSnapshot.current ?? loadData());
      guestSnapshot.current = null;
      setOwner(GUEST);
    }
  }, [userId, owner]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    if (guestSnapshot.current === null && owner === GUEST) guestSnapshot.current = loadData();
    const local = guestSnapshot.current ?? emptyData();
    ready.current = false;
    setStatus("loading");
    setSyncError(null);
    pullAll()
      .then((cloud) => {
        if (cancelled) return;
        synced.current = cloud;
        setData(cloud);
        setOwner(userId);
        setGuestData(local.decks.length > 0 ? local : null);
        ready.current = true;
        setStatus("saved");
      })
      .catch((e) => {
        if (cancelled) return;
        setSyncError(String(e?.message ?? e));
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const flush = useCallback(() => {
    const run = async () => {
      if (!userId || !ready.current) return;
      const target = dataRef.current;
      if (target === synced.current) return;
      setStatus("saving");
      try {
        await pushDiff(userId, synced.current, target);
        synced.current = target;
        setSyncError(null);
        setStatus(dataRef.current === target ? "saved" : "saving");
      } catch (e) {
        setSyncError(String((e as Error)?.message ?? e));
        setStatus("error");
      }
    };
    chain.current = chain.current.then(run, run);
    return chain.current;
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      if (owner === GUEST) saveData(data);
      return;
    }
    if (!ready.current || owner !== userId || data === synced.current) return;
    setStatus("saving");
    const t = window.setTimeout(flush, DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [data, userId, owner, flush]);

  const update = useCallback((fn: (d: AppData) => AppData) => setData((d) => fn(d)), []);

  const signIn = (provider: OAuthProvider) =>
    supabase?.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin,
        scopes: provider === "discord" ? "identify email" : undefined,
      },
    });

  const signOut = async () => {
    await supabase?.auth.signOut({ scope: "local" });
  };

  const importLocal = () => {
    if (!guestData) return;
    const extra = cloneWithNewIds(guestData);
    setData((d) => {
      const room = Math.max(0, LIMITS.decks - d.decks.length);
      const decks = extra.decks.slice(0, room);
      const ids = new Set(decks.map((x) => x.id));
      const matchups = Object.fromEntries(Object.entries(extra.matchups).filter(([k]) => ids.has(k.split("|")[0])));
      return { ...d, decks: [...d.decks, ...decks], matchups: { ...d.matchups, ...matchups } };
    });
    setGuestData(null);
  };

  const removeAccount = async () => {
    await deleteAccount();
    await supabase?.auth.signOut({ scope: "local" });
  };

  return {
    data,
    setData,
    update,
    session,
    authReady,
    status,
    syncError,
    retry: flush,
    signIn,
    signOut,
    removeAccount,
    guestData,
    importLocal,
    dismissLocal: () => setGuestData(null),
    cloudEnabled: !!supabase,
  };
}
