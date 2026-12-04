import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Text, View } from "react-native";

/* =========================================================
   "Near branches" animation: a perspective (3D-look) map card.
   A glowing dot travels from "You" to the branch pin along a curved
   route, the pin pulses when it arrives, then it starts again.
   Pure React Native Animated, no map package.
========================================================= */

const H = 260;
const N_DOTS = 22;
const SAMPLES = 26;

export default function BranchRouteAnim({ label }: { label: string }) {
  const [W, setW] = useState(0);
  const [reached, setReached] = useState(false);
  const t = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const id = t.addListener(({ value }) => {
      const hit = value >= 0.995;
      setReached((p) => (p === hit ? p : hit));
    });
    const travel = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 4200, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
        Animated.delay(2200),
        Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.delay(500),
      ])
    );
    const ring = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1700, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    const hop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    travel.start();
    ring.start();
    hop.start();
    return () => {
      t.removeListener(id);
      travel.stop();
      ring.stop();
      hop.stop();
    };
  }, [t, pulse, bob]);

  const geo = useMemo(() => {
    if (!W) return null;
    const P0 = { x: 0.2 * W, y: H - 74 };
    const P1 = { x: 0.68 * W, y: H - 50 };
    const P2 = { x: 0.78 * W, y: 74 };
    const at = (u: number) => {
      const a = (1 - u) * (1 - u);
      const b = 2 * (1 - u) * u;
      const c = u * u;
      const y = a * P0.y + b * P1.y + c * P2.y;
      return { x: a * P0.x + b * P1.x + c * P2.x, y, s: 0.5 + 0.5 * (y / H) };
    };
    const dots = Array.from({ length: N_DOTS }, (_, i) => {
      const u = (i + 1) / (N_DOTS + 1);
      return { u, ...at(u) };
    });
    const pts = Array.from({ length: SAMPLES }, (_, i) => at(i / (SAMPLES - 1)));
    const input = pts.map((_, i) => i / (SAMPLES - 1));
    // perspective grid: lines meet at a vanishing point above the card
    const vx = W / 2;
    const vy = -50;
    const lines = Array.from({ length: 13 }, (_, k) => {
      const xb = W / 2 + (k - 6) * W * 0.24;
      const dx = vx - xb;
      const dy = vy - H;
      const len = Math.hypot(dx, dy);
      return { cx: (xb + vx) / 2, cy: (H + vy) / 2, len, rot: Math.atan2(dx, -dy) };
    });
    const rows = [H - 16, H - 58, H - 94, H - 124, H - 148, H - 167, H - 181, H - 192];
    return { P0, P2, dots, input, xs: pts.map((p) => p.x - 11), ys: pts.map((p) => p.y - 11), ss: pts.map((p) => p.s), lines, rows };
  }, [W]);

  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{
        height: H,
        borderRadius: 22,
        overflow: "hidden",
        backgroundColor: "#0a2a20",
        shadowColor: "#000",
        shadowOpacity: 0.3,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 8 },
        elevation: 8,
      }}
    >
      <LinearGradient colors={["#08241b", "#0e3b2b", "#17694a"]} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />

      {geo ? (
        <>
          {geo.lines.map((l, i) => (
            <View
              key={`v${i}`}
              style={{ position: "absolute", left: l.cx - 0.5, top: l.cy - l.len / 2, width: 1, height: l.len, backgroundColor: "rgba(255,255,255,0.10)", transform: [{ rotate: `${l.rot}rad` }] }}
            />
          ))}
          {geo.rows.map((y, i) => (
            <View key={`h${i}`} style={{ position: "absolute", left: 0, right: 0, top: y, height: 1, backgroundColor: `rgba(255,255,255,${0.05 + i * 0.012})` }} />
          ))}

          {/* the route: dots light up as the traveller passes them */}
          {geo.dots.map((d, i) => (
            <Animated.View
              key={`d${i}`}
              style={{
                position: "absolute",
                left: d.x - 4 * d.s,
                top: d.y - 4 * d.s,
                width: 8 * d.s,
                height: 8 * d.s,
                borderRadius: 4 * d.s,
                backgroundColor: "#fde047",
                opacity: t.interpolate({ inputRange: [Math.max(d.u - 0.02, 0), d.u], outputRange: [0.25, 1], extrapolate: "clamp" }),
              }}
            />
          ))}

          {/* You */}
          <Animated.View
            style={{
              position: "absolute",
              left: geo.P0.x - 20,
              top: geo.P0.y - 8,
              width: 40,
              height: 16,
              borderRadius: 20,
              backgroundColor: "#38bdf8",
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 2] }) }],
            }}
          />
          <View style={{ position: "absolute", left: geo.P0.x - 9, top: geo.P0.y - 9, width: 18, height: 18, borderRadius: 9, backgroundColor: "#38bdf8", borderWidth: 3, borderColor: "#fff" }} />
          <View style={{ position: "absolute", left: geo.P0.x - 18, top: geo.P0.y + 12, backgroundColor: "rgba(0,0,0,0.55)", borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 }}>
            <Text style={{ color: "#fff", fontSize: 10, fontWeight: "700" }}>You</Text>
          </View>

          {/* branch pin */}
          <Animated.View
            style={{
              position: "absolute",
              left: geo.P2.x - 22,
              top: geo.P2.y - 8,
              width: 44,
              height: 16,
              borderRadius: 22,
              backgroundColor: reached ? "#4ade80" : "#ef4444",
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 2.4] }) }],
            }}
          />
          <Animated.View
            style={{
              position: "absolute",
              left: geo.P2.x - 20,
              top: geo.P2.y - 42,
              transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }],
            }}
          >
            <MaterialIcons name="place" size={40} color={reached ? "#22c55e" : "#ef4444"} />
          </Animated.View>
          <View style={{ position: "absolute", left: Math.max(8, Math.min(geo.P2.x - 70, W - 150)), top: geo.P2.y - 72, backgroundColor: "rgba(0,0,0,0.6)", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Text style={{ color: "#fff", fontSize: 10.5, fontWeight: "700" }} numberOfLines={1}>
              {label}
            </Text>
          </View>

          {/* the traveller */}
          <Animated.View
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 22,
              height: 22,
              borderRadius: 11,
              backgroundColor: "#22c55e",
              borderWidth: 3,
              borderColor: "#fff",
              shadowColor: "#22c55e",
              shadowOpacity: 0.9,
              shadowRadius: 10,
              elevation: 6,
              transform: [
                { translateX: t.interpolate({ inputRange: geo.input, outputRange: geo.xs }) },
                { translateY: t.interpolate({ inputRange: geo.input, outputRange: geo.ys }) },
                { scale: t.interpolate({ inputRange: geo.input, outputRange: geo.ss }) },
              ],
            }}
          />
        </>
      ) : null}

      <View style={{ position: "absolute", left: 12, right: 12, bottom: 8, backgroundColor: "rgba(255,255,255,0.92)", borderRadius: 10, paddingVertical: 4, paddingHorizontal: 10, flexDirection: "row", alignItems: "center" }}>
        <MaterialIcons name={reached ? "check-circle" : "navigation"} size={14} color={reached ? "#16a34a" : "#024e32"} />
        <Text style={{ marginLeft: 6, flex: 1, fontSize: 11, fontWeight: "700", color: reached ? "#16a34a" : "#024e32" }} numberOfLines={1}>
          {reached ? `You have reached ${label}` : `Reaching ${label}...`}
        </Text>
      </View>
    </View>
  );
}
