import { MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import QuickPage, { pageCard } from "../components/QuickPage";

/* Quick Links > FAQ. Edit / add questions below any time. */
const FAQS: [string, string][] = [
  ["What is a chit fund?", "A group of members pay a fixed amount every month. Each month one member receives the pooled amount through an auction, and everyone gets their turn."],
  ["How is the winner chosen?", "Members bid in the auction. The highest bid wins. When there is a tie or the auction is held on a Google Meet, the winner is chosen by a live spin."],
  ["What is the dividend?", "The discount offered by the winner is shared among the other members as a dividend, which reduces their next instalment."],
  ["How do I pay my instalment?", "Pay at our branch or to our employee, and you will get a payment-received notification and receipt in the app."],
  ["What if I miss a payment?", "A small penalty can apply for late payment. Contact us if you need help."],
  ["How do I join a new chit?", "Open New Chits in the app and show interest, or call our office. Our team will contact you."],
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <QuickPage title="FAQ">
      {FAQS.map(([q, a], i) => (
        <TouchableOpacity key={q} activeOpacity={0.85} onPress={() => setOpen(open === i ? null : i)} style={pageCard}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={{ flex: 1, fontWeight: "700", color: "#024e32", fontSize: 15 }}>{q}</Text>
            <MaterialIcons name={open === i ? "expand-less" : "expand-more"} size={24} color="#024e32" />
          </View>
          {open === i ? <Text style={{ marginTop: 8, color: "#374151", lineHeight: 21 }}>{a}</Text> : null}
        </TouchableOpacity>
      ))}
    </QuickPage>
  );
}
