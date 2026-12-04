import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Linking, Text, TouchableOpacity, View } from "react-native";

/* QUICK LINKS (member home, bottom): About, Near branches, Live chat support, FAQ, Contact us */
const BRAND = "#024e32";

type Link = { title: string; sub: string; icon: any; go: "route" | "whatsapp"; route?: string };
const LINKS: Link[] = [
  { title: "About Manikya Chits", sub: "Know about us", icon: "info-outline", go: "route", route: "/about" },
  { title: "Near branches", sub: "Find address & agent contact", icon: "location-on", go: "route", route: "/branches" },
  { title: "Live chat support", sub: "Chat with us on WhatsApp", icon: "chat", go: "whatsapp" },
  { title: "FAQ", sub: "Frequently asked questions", icon: "help-outline", go: "route", route: "/faq" },
  { title: "Contact us", sub: "Have a question? Call or write to us", icon: "phone-in-talk", go: "route", route: "/contact" },
];

export function QuickLinksSection({ wide }: { wide: string }) {
  const router = useRouter();
  const open = (l: Link) => {
    if (l.go === "whatsapp") {
      Linking.openURL("https://wa.me/917259201729?text=Hello%20Manikya%20Chits!").catch(() => {});
    } else if (l.route) {
      router.push(l.route as any);
    }
  };

  return (
    <View className={`self-center mt-7 ${wide}`}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10, paddingHorizontal: 4 }}>
        <MaterialIcons name="link" size={20} color={BRAND} />
        <Text style={{ color: BRAND, fontWeight: "700", fontSize: 16, marginLeft: 6 }}>Quick Links</Text>
      </View>
      {LINKS.map((l) => (
        <TouchableOpacity
          key={l.title}
          onPress={() => open(l)}
          activeOpacity={0.85}
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#fff",
            borderRadius: 14,
            borderWidth: 1,
            borderColor: "#e8f0eb",
            paddingHorizontal: 14,
            paddingVertical: 14,
            marginBottom: 10,
            shadowColor: "#000",
            shadowOpacity: 0.06,
            shadowRadius: 5,
            shadowOffset: { width: 0, height: 2 },
            elevation: 2,
          }}
        >
          <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: "#e6f4ee", alignItems: "center", justifyContent: "center", marginRight: 14 }}>
            <MaterialIcons name={l.icon} size={20} color={BRAND} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: BRAND, fontWeight: "700", fontSize: 14.5 }}>{l.title}</Text>
            <Text style={{ color: "#9ca3af", fontSize: 11.5, marginTop: 2 }}>{l.sub}</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={BRAND} />
        </TouchableOpacity>
      ))}
    </View>
  );
}
