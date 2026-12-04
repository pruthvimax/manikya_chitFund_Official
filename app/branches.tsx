import { MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Linking, Text, TouchableOpacity, View } from "react-native";
import BranchRouteAnim from "../components/BranchRouteAnim";
import QuickPage, { pageCard } from "../components/QuickPage";

/* Quick Links > Near branches. Add another branch by adding one more object below. */
const BRANCHES = [
  {
    name: "Sagara Head Office",
    address: "#102 Shri Siddivinayaka complex, infront of Government Hospital, JC road, Sagara, Shivamogga, Karnataka - 577401",
    contacts: [
      { who: "Mr. Mohan", phone: "+917259201729" },
      { who: "Mr. Ram", phone: "+919611418376" },
    ],
  },
];

export default function Branches() {
  const [sel, setSel] = useState(0);
  const mapsDir = (address: string) =>
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`).catch(() => {});

  return (
    <QuickPage title="Near branches">
      {/* animated route: you -> the selected branch */}
      <BranchRouteAnim label={BRANCHES[sel].name} />
      <View style={{ height: 16 }} />

      {BRANCHES.map((b, i) => (
        <TouchableOpacity
          key={b.name}
          activeOpacity={0.9}
          onPress={() => setSel(i)}
          style={{ ...pageCard, borderColor: sel === i ? "#024e32" : "#E5E7EB", borderWidth: sel === i ? 1.5 : 1 }}
        >
          <Text style={{ fontSize: 16, fontWeight: "800", color: "#024e32" }}>{b.name}</Text>
          <Text style={{ marginTop: 6, color: "#374151", lineHeight: 21 }}>{b.address}</Text>

          <TouchableOpacity
            onPress={() => mapsDir(b.address)}
            activeOpacity={0.85}
            style={{ marginTop: 12, backgroundColor: "#024e32", borderRadius: 12, paddingVertical: 11, flexDirection: "row", alignItems: "center", justifyContent: "center" }}
          >
            <MaterialIcons name="navigation" size={18} color="#fff" />
            <Text style={{ marginLeft: 8, color: "#fff", fontWeight: "800" }}>Start live navigation</Text>
          </TouchableOpacity>

          {b.contacts.map((c) => (
            <TouchableOpacity
              key={c.phone}
              onPress={() => Linking.openURL(`tel:${c.phone}`)}
              style={{ marginTop: 12, flexDirection: "row", alignItems: "center" }}
            >
              <MaterialIcons name="call" size={18} color="#c64900" />
              <Text style={{ marginLeft: 6, color: "#374151" }}>
                {c.who}: <Text style={{ color: "#c64900", fontWeight: "700" }}>{c.phone.replace("+91", "+91 ")}</Text>
              </Text>
            </TouchableOpacity>
          ))}
        </TouchableOpacity>
      ))}
    </QuickPage>
  );
}
