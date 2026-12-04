import { MaterialIcons } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Linking, Platform, Text, TouchableOpacity, View } from "react-native";
import BACKEND_URL from "../config";

/* =========================================================
   NO-NETWORK SCREEN (member, employee and admin)

   - Opened with no network  -> full "No internet connection" screen + Try again
   - Network drops later     -> small red bar on top, the page stays usable
   No extra package: it simply tries to reach the internet (a tiny request).
   Offline is declared only after 2 failed checks in a row (no flicker).
========================================================= */

const PROBES = [
  "https://www.gstatic.com/generate_204", // Google's own connectivity check
  String(BACKEND_URL).replace(/\/api\/?$/, "/"), // our server (any answer = reachable)
];

const reach = async (url: string, ms: number) => {
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = setTimeout(() => ctl?.abort(), ms);
  try {
    await fetch(url, { method: "GET", mode: "no-cors", cache: "no-store", signal: ctl?.signal } as any);
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

const checkOnline = async () => {
  if (await reach(PROBES[0], 5000)) return true;
  return reach(PROBES[1], 8000);
};

export default function NetworkGate() {
  const [offline, setOffline] = useState(false);
  const [everOnline, setEverOnline] = useState(false);
  const [checking, setChecking] = useState(false);
  const fails = useRef(0);
  const busy = useRef(false);

  const probe = useCallback(async (manual = false) => {
    if (busy.current) return;
    busy.current = true;
    if (manual) setChecking(true);
    const ok = await checkOnline();
    if (ok) {
      fails.current = 0;
      setOffline(false);
      setEverOnline(true);
    } else {
      fails.current += 1;
      if (fails.current >= 2 || manual) setOffline(true);
    }
    busy.current = false;
    setChecking(false);
  }, []);

  useEffect(() => {
    probe();
    const timer = setInterval(() => probe(), offline ? 3000 : 10000);
    const sub = AppState.addEventListener("change", (s) => s === "active" && probe());
    let off: any;
    let on: any;
    if (Platform.OS === "web" && typeof window !== "undefined") {
      off = () => {
        fails.current = 2;
        setOffline(true);
      };
      on = () => probe();
      window.addEventListener("offline", off);
      window.addEventListener("online", on);
    }
    return () => {
      clearInterval(timer);
      sub.remove();
      if (off) window.removeEventListener("offline", off);
      if (on) window.removeEventListener("online", on);
    };
  }, [probe, offline]);

  if (!offline) return null;

  /* network dropped while using the app: small red bar */
  if (everOnline) {
    return (
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9998,
          elevation: 9998,
          backgroundColor: "#B91C1C",
          paddingTop: Platform.OS === "android" ? 30 : 38,
          paddingBottom: 6,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#fff", fontSize: 12.5, fontWeight: "700" }}>
          No internet connection · reconnecting…
        </Text>
      </View>
    );
  }

  /* opened with no network: full screen */
  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9998,
        elevation: 9998,
        backgroundColor: "#F5F7F6",
      }}
    >
      <View style={{ backgroundColor: "#024e32", paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20 }}>
        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "800" }}>Manikya Chits</Text>
      </View>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}>
        <View
          style={{
            width: 130,
            height: 130,
            borderRadius: 65,
            backgroundColor: "#e6f4ee",
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 14,
            borderColor: "#e6f4ee88",
          }}
        >
          <MaterialIcons name="wifi-off" size={58} color="#024e32" />
        </View>
        <Text style={{ marginTop: 34, fontSize: 21, fontWeight: "800", color: "#111827" }}>
          No internet connection
        </Text>
        <Text style={{ marginTop: 8, fontSize: 14, color: "#6b7280", textAlign: "center", lineHeight: 21 }}>
          Please turn on mobile data or Wi-Fi and try again.
        </Text>
        <TouchableOpacity
          onPress={() => probe(true)}
          disabled={checking}
          activeOpacity={0.85}
          style={{
            marginTop: 26,
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#024e32",
            borderRadius: 999,
            paddingHorizontal: 36,
            paddingVertical: 13,
            opacity: checking ? 0.6 : 1,
            shadowColor: "#024e32",
            shadowOffset: { width: 0, height: 5 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <MaterialIcons name="refresh" size={20} color="#fff" />
          <Text style={{ color: "#fff", fontWeight: "800", fontSize: 15, marginLeft: 8 }}>
            {checking ? "Checking…" : "Try again"}
          </Text>
        </TouchableOpacity>
        {Platform.OS !== "web" ? (
          <TouchableOpacity onPress={() => Linking.openSettings().catch(() => {})} style={{ marginTop: 16 }}>
            <Text style={{ color: "#024e32", fontWeight: "700", fontSize: 13 }}>Open network settings</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}
