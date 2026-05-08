import { useState } from "react";
import { ActivityIndicator, Platform, Pressable, Text, View } from "react-native";
import * as AppleAuthentication from "expo-apple-authentication";
import { useAuth } from "@/lib/auth";

export default function SignIn() {
  const { signInWithApple, signInWithGoogle } = useAuth();
  const [busy, setBusy] = useState<"apple" | "google" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onApple = async () => {
    setBusy("apple");
    setError(null);
    try {
      await signInWithApple();
    } catch (e: any) {
      // User-cancelled is not an error worth surfacing.
      if (e?.code !== "ERR_REQUEST_CANCELED") {
        setError(e?.message ?? "Sign in with Apple failed.");
      }
    } finally {
      setBusy(null);
    }
  };

  const onGoogle = async () => {
    setBusy("google");
    setError(null);
    try {
      await signInWithGoogle();
    } catch (e: any) {
      setError(e?.message ?? "Sign in with Google failed.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <View className="flex-1 items-center justify-center px-8 bg-bg-light">
      <Text className="font-serif italic text-4xl text-stone-900 mb-3">
        drift
      </Text>
      <Text className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-12">
        sign in to keep what you save
      </Text>

      <View className="w-full max-w-sm gap-3">
        {Platform.OS === "ios" && (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={
              AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN
            }
            buttonStyle={
              AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
            }
            cornerRadius={999}
            style={{ width: "100%", height: 48 }}
            onPress={onApple}
          />
        )}

        <Pressable
          onPress={onGoogle}
          disabled={busy !== null}
          className="bg-white border border-stone-300 rounded-full h-12 items-center justify-center flex-row gap-2 active:opacity-80"
        >
          {busy === "google" ? (
            <ActivityIndicator color="#1c1917" />
          ) : (
            <Text className="text-stone-900 font-medium">
              Continue with Google
            </Text>
          )}
        </Pressable>
      </View>

      {error && (
        <Text className="mt-6 text-rose-700 text-xs font-light text-center max-w-sm">
          {error}
        </Text>
      )}

      <Text className="absolute bottom-10 text-[10px] uppercase tracking-[0.3em] text-stone-400">
        nothing leaves your library without your tap
      </Text>
    </View>
  );
}
