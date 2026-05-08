import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as AppleAuthentication from "expo-apple-authentication";
import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";
import { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

// Tell expo-web-browser to dismiss the auth session view automatically when
// the OAuth redirect happens.
WebBrowser.maybeCompleteAuthSession();

type AuthState = {
  session: Session | null;
  loading: boolean;
  signInWithApple: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

const GOOGLE_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      session,
      loading,
      signInWithApple: async () => {
        if (Platform.OS !== "ios") {
          throw new Error("Sign in with Apple is only available on iOS.");
        }
        const credential = await AppleAuthentication.signInAsync({
          requestedScopes: [
            AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
            AppleAuthentication.AppleAuthenticationScope.EMAIL,
          ],
        });
        if (!credential.identityToken) {
          throw new Error("Apple did not return an identity token.");
        }
        const { error } = await supabase.auth.signInWithIdToken({
          provider: "apple",
          token: credential.identityToken,
        });
        if (error) throw error;
      },
      signInWithGoogle: async () => {
        if (!GOOGLE_CLIENT_ID) {
          throw new Error(
            "Set EXPO_PUBLIC_GOOGLE_CLIENT_ID in .env to enable Google sign-in."
          );
        }
        const redirectUri = AuthSession.makeRedirectUri({ scheme: "drift" });
        const discovery = await AuthSession.fetchDiscoveryAsync(
          "https://accounts.google.com"
        );
        const request = new AuthSession.AuthRequest({
          clientId: GOOGLE_CLIENT_ID,
          scopes: ["openid", "profile", "email"],
          redirectUri,
          responseType: AuthSession.ResponseType.IdToken,
          extraParams: { nonce: Math.random().toString(36).slice(2) },
        });
        const result = await request.promptAsync(discovery);
        if (result.type !== "success") return;
        const idToken = result.params.id_token;
        if (!idToken) throw new Error("Google did not return an id_token.");
        const { error } = await supabase.auth.signInWithIdToken({
          provider: "google",
          token: idToken,
        });
        if (error) throw error;
      },
      signOut: async () => {
        await supabase.auth.signOut();
      },
    }),
    [session, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
