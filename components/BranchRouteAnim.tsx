import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Text, View } from "react-native";
import Svg, { Circle, Ellipse, Path, Polygon } from "react-native-svg";
import { A, B, buildCar, buildScene, D, ROOF } from "./branchScene";

/* =========================================================
   "Near branches": realistic 3D isometric city. The car drives from
   "You" along the road to the gold office; the beacon lights up and the
   bar says "reached". Geometry lives in branchScene.js.
   (Earlier versions: BranchRouteAnimOld.tsx)
========================================================= */

type Item = { t: string; p?: string; f?: string; o?: number; s?: string; cx?: number; cy?: number; rx?: number; ry?: number; r?: number; d?: string; w?: number; dash?: string };

function Shapes({ items }: { items: Item[] }) {
  return (
    <>
      {items.map((d, i) => {
        if (d.t === "poly") return <Polygon key={i} points={d.p} fill={d.f} fillOpacity={d.o} stroke={d.s || undefined} strokeWidth={d.s ? 0.6 : 0} />;
        if (d.t === "ell") return <Ellipse key={i} cx={d.cx} cy={d.cy} rx={d.rx} ry={d.ry} fill={d.f} fillOpacity={d.o} />;
        if (d.t === "circ") return <Circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={d.f} fillOpacity={d.o} />;
        return <Path key={i} d={d.d} stroke={d.s} strokeWidth={d.w} fill="none" strokeDasharray={d.dash} strokeOpacity={d.o ?? 1} />;
      })}
    </>
  );
}

const L1 = Math.hypot(B[0] - A[0], B[1] - A[1]);
const L2 = Math.hypot(D[0] - B[0], D[1] - B[1]);
const FRAC = L1 / (L1 + L2);
const ROUTE = `M${A[0]} ${A[1]} L${B[0]} ${B[1]} L${D[0]} ${D[1]}`;

export default function BranchRouteAnim({ label }: { label: string }) {
  const [W, setW] = useState(0);
  const [reached, setReached] = useState(false);
  const t = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  const scene = useMemo(() => buildScene() as Item[], []);
  const carX = useMemo(() => buildCar("x") as Item[], []);
  const carY = useMemo(() => buildCar("y") as Item[], []);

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
    travel.start();
    ring.start();
    return () => {
      t.removeListener(id);
      travel.stop();
      ring.stop();
    };
  }, [t, pulse]);

  const k = W / 320;
  const svgH = W * 0.75;
  const input = [0, FRAC, 1];
  const half = 14;
  const tx = t.interpolate({ inputRange: input, outputRange: [A[0] * k - half * k, B[0] * k - half * k, D[0] * k - half * k] });
  const ty = t.interpolate({ inputRange: input, outputRange: [A[1] * k - half * k, B[1] * k - half * k, D[1] * k - half * k] });
  const carStyle = { position: "absolute" as const, left: 0, top: 0, width: 28 * k, height: 28 * k, transform: [{ translateX: tx }, { translateY: ty }] };

  const ring = (cx: number, cy: number, w: number, color: string, to: number) => (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: cx * k - (w * k) / 2,
        top: cy * k - w * k * 0.25,
        width: w * k,
        height: w * k * 0.5,
        borderRadius: w * k,
        borderWidth: 2,
        borderColor: color,
        opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }),
        transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, to] }) }],
      }}
    />
  );

  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{ borderRadius: 22, overflow: "hidden", backgroundColor: "#0a2a1f", shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 8 }}
    >
      <LinearGradient colors={["#1d6b4c", "#0a2a1f"]} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />

      {W > 0 ? (
        <View style={{ width: W, height: svgH }}>
          <Svg width={W} height={svgH} viewBox="0 0 320 240">
            <Shapes items={scene} />
            <Path d={ROUTE} fill="none" stroke="#38bdf8" strokeOpacity={0.6} strokeWidth={3} strokeDasharray="2 6" strokeLinecap="round" />
            <Circle cx={A[0]} cy={A[1]} r={6} fill="#38bdf8" stroke="#fff" strokeWidth={2.5} />
          </Svg>

          {ring(A[0], A[1], 22, "#38bdf8", 2.2)}
          {ring(D[0], D[1], 22, "#fde68a", 3)}

          {/* office beacon */}
          <Animated.View
            pointerEvents="none"
            style={{ position: "absolute", left: ROOF[0] * k - 11 * k, top: ROOF[1] * k - 46 * k, width: 22 * k, height: 46 * k, opacity: t.interpolate({ inputRange: [0, 0.9, 1], outputRange: [0.35, 0.5, 1] }) }}
          >
            <LinearGradient colors={["rgba(253,230,138,0)", "rgba(253,230,138,0.9)"]} style={{ flex: 1 }} />
          </Animated.View>

          {/* car: drawn facing along the road, swaps at the turn */}
          <Animated.View pointerEvents="none" style={{ ...carStyle, opacity: t.interpolate({ inputRange: [0, FRAC - 0.001, FRAC, 1], outputRange: [1, 1, 0, 0] }) }}>
            <Svg width={28 * k} height={28 * k} viewBox="-14 -14 28 28"><Shapes items={carX} /></Svg>
          </Animated.View>
          <Animated.View pointerEvents="none" style={{ ...carStyle, opacity: t.interpolate({ inputRange: [0, FRAC - 0.001, FRAC, 1], outputRange: [0, 0, 1, 1] }) }}>
            <Svg width={28 * k} height={28 * k} viewBox="-14 -14 28 28"><Shapes items={carY} /></Svg>
          </Animated.View>

          <View pointerEvents="none" style={{ position: "absolute", left: A[0] * k - 14 * k, top: A[1] * k + 8 * k, backgroundColor: "rgba(0,0,0,0.55)", borderRadius: 7, paddingHorizontal: 6, paddingVertical: 1 }}>
            <Text style={{ color: "#fff", fontSize: 9.5, fontWeight: "700" }}>You</Text>
          </View>
        </View>
      ) : null}

      {/* slim status bar under the map so it never covers the route */}
      <View style={{ marginHorizontal: 12, marginBottom: 8, marginTop: 2, backgroundColor: "rgba(255,255,255,0.92)", borderRadius: 10, paddingVertical: 4, paddingHorizontal: 10, flexDirection: "row", alignItems: "center" }}>
        <MaterialIcons name={reached ? "check-circle" : "navigation"} size={14} color={reached ? "#16a34a" : "#024e32"} />
        <Text style={{ marginLeft: 6, flex: 1, fontSize: 11, fontWeight: "700", color: reached ? "#16a34a" : "#024e32" }} numberOfLines={1}>
          {reached ? `You have reached ${label}` : `Reaching ${label}...`}
        </Text>
      </View>
    </View>
  );
}
