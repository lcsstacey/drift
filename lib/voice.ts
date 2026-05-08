import { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import { polishVoice } from "./api";

type Status = "idle" | "recording" | "polishing";

export type SpeechCapture = {
  status: Status;
  recording: boolean;
  polishing: boolean;
  /** Live, possibly-interim transcript while recording. */
  transcript: string;
  /** Most recent error message, or null. */
  error: string | null;
  start: () => Promise<void>;
  stop: () => void;
  reset: () => void;
};

type Options = {
  /** Called with the final polished text once recording ends and polishing finishes. */
  onPolished: (text: string) => void;
  /** Called with the live transcript while recording. */
  onLiveTranscript?: (text: string) => void;
  /** Locale, defaults to en-US. */
  lang?: string;
};

// Hook ports drift-app.tsx's startRecording/onresult/onend semantics to
// expo-speech-recognition. Live transcript surfaces via onLiveTranscript;
// once the user (or the recogniser) ends the stream, the assembled text
// is sent to the polish-voice Edge Function and returned through onPolished.
//
// onPolished/onLiveTranscript are wrapped in a ref so callers can pass
// inline closures without retriggering the underlying event subscriptions
// on every render.
export function useSpeechCapture(opts: Options): SpeechCapture {
  const [status, setStatus] = useState<Status>("idle");
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);

  const optsRef = useRef(opts);
  useEffect(() => {
    optsRef.current = opts;
  }, [opts]);

  const liveBufferRef = useRef("");

  // Live transcription. Each result event carries an array of alternatives;
  // we use the top-ranked one. iOS gives partial results when interimResults
  // is true; on the final segment isFinal is true.
  useSpeechRecognitionEvent("result", (event) => {
    const segments = event.results ?? [];
    if (segments.length === 0) return;
    const text = segments
      .map((s) => s.transcript ?? "")
      .join(" ")
      .trim();
    if (!text) return;
    liveBufferRef.current = text;
    setTranscript(text);
    optsRef.current.onLiveTranscript?.(text);
  });

  useSpeechRecognitionEvent("error", (event) => {
    // "no-speech" / "aborted" aren't user-facing failures.
    const code = event.error;
    if (code === "no-speech" || code === "aborted") return;
    setError(event.message || code || "Speech recognition failed.");
    setStatus("idle");
  });

  useSpeechRecognitionEvent("end", () => {
    const finalText = liveBufferRef.current.trim();
    if (finalText.length <= 5) {
      setStatus("idle");
      return;
    }
    setStatus("polishing");
    polishVoice(finalText)
      .then((polished) => {
        optsRef.current.onPolished(polished || finalText);
      })
      .catch(() => {
        // Fallback already handled inside polishVoice; this catch is a guard.
        optsRef.current.onPolished(finalText);
      })
      .finally(() => setStatus("idle"));
  });

  const start = useCallback(async () => {
    setError(null);
    if (Platform.OS === "web") {
      setError("Voice input isn't available in the web preview yet.");
      return;
    }
    try {
      const perm = await ExpoSpeechRecognitionModule.getPermissionsAsync();
      if (!perm.granted) {
        const requested =
          await ExpoSpeechRecognitionModule.requestPermissionsAsync();
        if (!requested.granted) {
          setError(
            "Microphone and speech-recognition permission are needed for voice."
          );
          return;
        }
      }
      liveBufferRef.current = "";
      setTranscript("");
      ExpoSpeechRecognitionModule.start({
        lang: opts.lang ?? "en-US",
        interimResults: true,
        continuous: true,
      });
      setStatus("recording");
    } catch (e: any) {
      setError(e?.message ?? "Could not start the microphone.");
      setStatus("idle");
    }
  }, [opts.lang]);

  const stop = useCallback(() => {
    try {
      ExpoSpeechRecognitionModule.stop();
    } catch {
      // No active session; ignore.
    }
  }, []);

  const reset = useCallback(() => {
    liveBufferRef.current = "";
    setTranscript("");
    setError(null);
  }, []);

  return {
    status,
    recording: status === "recording",
    polishing: status === "polishing",
    transcript,
    error,
    start,
    stop,
    reset,
  };
}
