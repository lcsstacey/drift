import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as SecureStore from "expo-secure-store";
import { initialModeForHour, Mode, ThemeTokens, tokensForMode } from "./theme";

const SETTINGS_KEY = "drift:settings:v1";

type ThemeState = {
  mode: Mode;
  tokens: ThemeTokens;
  cycleMode: () => Promise<void>;
  setMode: (m: Mode) => Promise<void>;
};

const ThemeContext = createContext<ThemeState | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<Mode>(() =>
    initialModeForHour(new Date().getHours())
  );

  // Hydrate the persisted mode preference once on mount.
  useEffect(() => {
    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(SETTINGS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (
            parsed?.mode === "light" ||
            parsed?.mode === "twilight" ||
            parsed?.mode === "night"
          ) {
            setModeState(parsed.mode);
          }
        }
      } catch {
        // First-launch path; ignore.
      }
    })();
  }, []);

  const persist = useCallback(async (next: Mode) => {
    try {
      await SecureStore.setItemAsync(
        SETTINGS_KEY,
        JSON.stringify({ mode: next })
      );
    } catch {
      // Settings are nice-to-have; never block UI on this.
    }
  }, []);

  const setMode = useCallback(
    async (m: Mode) => {
      setModeState(m);
      await persist(m);
    },
    [persist]
  );

  const cycleMode = useCallback(async () => {
    const next: Mode =
      mode === "light" ? "twilight" : mode === "twilight" ? "night" : "light";
    setModeState(next);
    await persist(next);
  }, [mode, persist]);

  const tokens = useMemo(() => tokensForMode(mode), [mode]);

  const value = useMemo<ThemeState>(
    () => ({ mode, tokens, cycleMode, setMode }),
    [mode, tokens, cycleMode, setMode]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeState {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
