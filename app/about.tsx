import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";

/* Quick Links > About. Edit the words below any time. */
const CIN = "U65990KA2022PTC166660";

/* a block that fades and slides up, one after the other */
function Rise({ delay, children }: { delay: number; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 600, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v, delay]);
  return (
    <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [26, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

function Year() {
  const v = useRef(new Animated.Value(0)).current;
  const [n, setN] = useState(2000);
  useEffect(() => {
    const id = v.addListener(({ value }) => setN(Math.round(2000 + 22 * value)));
    Animated.timing(v, { toValue: 1, duration: 1400, delay: 500, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => v.removeListener(id);
  }, [v]);
  return <Text style={{ fontSize: 20, fontWeight: "800", color: "#024e32" }}>{n}</Text>;
}

const stat = { flex: 1, backgroundColor: "#fff", borderRadius: 16, paddingVertical: 14, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 5 } as const;
const card = { backgroundColor: "#fff", borderRadius: 18, borderWidth: 1, borderColor: "#E5E7EB", padding: 16, marginTop: 14 } as const;

export default function About() {
  const router = useRouter();
  const float = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [float]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F5F7F6" }}>
      <StatusBar backgroundColor="#012b1b" barStyle="light-content" />
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        <LinearGradient colors={["#012b1b", "#024e32", "#0b7a4e"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: 56, paddingBottom: 70, paddingHorizontal: 20, overflow: "hidden" }}>
          <View style={{ position: "absolute", right: -60, top: -40, width: 200, height: 200, borderRadius: 100, backgroundColor: "rgba(255,255,255,0.08)" }} />
          <View style={{ position: "absolute", left: -40, bottom: -50, width: 130, height: 130, borderRadius: 65, backgroundColor: "rgba(255,255,255,0.06)" }} />
          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.8}>
            <MaterialIcons name="arrow-back" size={26} color="white" />
          </TouchableOpacity>
          <Animated.View
            style={{
              marginTop: 18,
              width: 60,
              height: 60,
              borderRadius: 18,
              backgroundColor: "#E8C75A",
              alignItems: "center",
              justifyContent: "center",
              shadowColor: "#000",
              shadowOpacity: 0.4,
              shadowRadius: 10,
              elevation: 8,
              transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -7] }) }],
            }}
          >
            <Text style={{ fontSize: 30, fontWeight: "800", color: "#3b2a00" }}>M</Text>
          </Animated.View>
          <Text style={{ marginTop: 16, color: "rgba(255,255,255,0.8)", fontSize: 11, letterSpacing: 3 }}>ABOUT US</Text>
          <Text style={{ color: "#fff", fontSize: 28, fontWeight: "800", marginTop: 4 }}>Manikya Chits</Text>
          <Text style={{ color: "rgba(255,255,255,0.85)", marginTop: 4 }}>Your trusted chit fund partner</Text>
        </LinearGradient>

        <View style={{ paddingHorizontal: 16, marginTop: -40 }}>
          <Rise delay={150}>
            <View style={{ flexDirection: "row" }}>
              <View style={stat}>
                <Year />
                <Text style={{ fontSize: 10.5, color: "#6b7280", marginTop: 2 }}>Registered</Text>
              </View>
              <View style={{ ...stat, marginHorizontal: 10 }}>
                <Text style={{ fontSize: 20, fontWeight: "800", color: "#024e32" }}>100%</Text>
                <Text style={{ fontSize: 10.5, color: "#6b7280", marginTop: 2 }}>Transparent</Text>
              </View>
              <View style={stat}>
                <Text style={{ fontSize: 20, fontWeight: "800", color: "#024e32" }}>Live</Text>
                <Text style={{ fontSize: 10.5, color: "#6b7280", marginTop: 2 }}>Auctions</Text>
              </View>
            </View>
          </Rise>

          <Rise delay={300}>
            <View style={card}>
              <Text style={{ fontSize: 17, fontWeight: "800", color: "#024e32" }}>Save together · Grow together</Text>
              <Text style={{ marginTop: 8, color: "#374151", lineHeight: 22 }}>
                Manikya Chits is a registered and recognised chit fund company that helps families save together, grow together and secure their tomorrow. Every chit runs with clear rules, a transparent auction and timely payouts.
              </Text>
            </View>
          </Rise>

          <Rise delay={450}>
            <LinearGradient colors={["#024e32", "#0b7a4e"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ ...card, borderWidth: 0 }}>
              <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: 10.5, letterSpacing: 1.5 }}>CIN NUMBER</Text>
              <Text style={{ color: "#fff", fontSize: 17, fontWeight: "800", marginTop: 4 }}>{CIN}</Text>
              <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, marginTop: 8 }}>Registered under the Chit Funds Act, Government of India</Text>
            </LinearGradient>
          </Rise>

          <Rise delay={600}>
            <View style={{ ...card, flexDirection: "row", flexWrap: "wrap" }}>
              {["Trust", "Security", "Better Tomorrow"].map((x) => (
                <View key={x} style={{ backgroundColor: "#e6f4ee", borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7, marginRight: 8, marginBottom: 4 }}>
                  <Text style={{ color: "#024e32", fontWeight: "700" }}>{x}</Text>
                </View>
              ))}
              <Text style={{ width: "100%", marginTop: 8, color: "#374151", lineHeight: 21 }}>Small savings, big dreams. Safe investment, a happy life.</Text>
            </View>
          </Rise>

          <Rise delay={750}>
            <View style={card}>
              <Text style={{ fontSize: 11, color: "#6b7280" }}>Head office</Text>
              <Text style={{ fontWeight: "700", color: "#111827", marginTop: 2 }}>Sagara, Shivamogga, Karnataka</Text>
            </View>
          </Rise>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
