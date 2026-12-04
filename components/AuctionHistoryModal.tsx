import { MaterialIcons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Modal, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import BACKEND_URL from "../config";

/* Member "Auction winner history" popup (opened from the Auction Room header).
   Only date, auction no, bid, prized amount and the winner's Group Member ID. */

type Item = {
  id: string;
  dateText: string;
  auctionNo: number;
  bidAmount: number;
  prizedAmount: number;
  winnerTicket: string;
  groupLabel: string;
};

const rupee = (n: number) => (n > 0 ? `₹${Number(n).toLocaleString("en-IN")}` : "-");

export default function AuctionHistoryModal({
  visible,
  userid,
  onClose,
}: {
  visible: boolean;
  userid: string | null;
  onClose: () => void;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!visible || !userid) return;
    setLoading(true);
    setError("");
    fetch(`${BACKEND_URL}/winner-history/${encodeURIComponent(userid)}`)
      .then((r) => r.json())
      .then((b) => {
        if (!b?.success) throw new Error(b?.message || "Could not load history");
        setItems(b.items || []);
      })
      .catch((e) => setError(e?.message || "Could not load history"))
      .finally(() => setLoading(false));
  }, [visible, userid]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: "#F3F4F6" }}>
        <StatusBar backgroundColor="#024e32" barStyle="light-content" />
        {/* HEADER: exactly the same as the other member pages */}
        <View className="bg-[#024e32] px-5 pt-16 pb-6">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={onClose} className="mt-1" activeOpacity={0.8}>
              <MaterialIcons name="arrow-back" size={26} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-2xl font-bold ml-4 mt-1 flex-1" numberOfLines={1}>
              Auction winner history
            </Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator color="#024e32" style={{ marginTop: 40 }} />
        ) : error ? (
          <Text style={{ margin: 20, color: "#B91C1C" }}>{error}</Text>
        ) : items.length === 0 ? (
          <Text style={{ margin: 20, color: "#6B7280", textAlign: "center" }}>No auction history yet.</Text>
        ) : (
          <ScrollView contentContainerStyle={{ padding: 12 }}>
            <View style={{ backgroundColor: "#FFFFFF", borderRadius: 14, overflow: "hidden" }}>
              {items.map((it) => (
                <View
                  key={it.id}
                  style={{ paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#EEF0F2" }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={{ flex: 1, fontSize: 13, fontWeight: "700", color: "#111827" }}>{it.dateText}</Text>
                    <Text style={{ fontSize: 10, color: "#6B7280" }}>
                      Winner ticket ID <Text style={{ fontSize: 13, color: "#111827" }}>{it.winnerTicket}</Text>
                    </Text>
                  </View>
                  {it.groupLabel ? (
                    <Text style={{ fontSize: 11, color: "#024e32", marginTop: 2 }}>{it.groupLabel}</Text>
                  ) : null}
                  <View style={{ flexDirection: "row", marginTop: 6 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 10, color: "#6B7280" }}>Auction No</Text>
                      <Text style={{ fontSize: 13, color: "#111827", marginTop: 2 }}>{it.auctionNo || "-"}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 10, color: "#6B7280" }}>Bid amount</Text>
                      <Text style={{ fontSize: 13, color: "#111827", marginTop: 2 }}>{rupee(it.bidAmount)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 10, color: "#6B7280" }}>Prized amount</Text>
                      <Text style={{ fontSize: 13, color: "#111827", marginTop: 2 }}>{rupee(it.prizedAmount)}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}
