import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import MeetSpinPanel from "../../components/spinner/MeetSpinPanel";

/* Meet spin panel page (route: /admin/meetspin). Same params as /admin/spinner.
   Uses the spinner admin key already saved by the Spinner page. */
export default function MeetSpinPage() {
  const router = useRouter();
  const p = useLocalSearchParams<{
    notificationId?: string;
    groupId?: string;
    groupCode?: string;
    auctionEndDate?: string;
    auctionEndTime?: string;
  }>();
  const [adminKey, setAdminKey] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem("spinnerAdminKey")
      .then((v) => setAdminKey(v || ""))
      .catch(() => setAdminKey(""));
  }, []);

  const identity = useMemo(
    () =>
      p.notificationId
        ? { notificationId: String(p.notificationId) }
        : {
            groupId: String(p.groupCode || p.groupId || ""),
            auctionEndDate: String(p.auctionEndDate || ""),
            auctionEndTime: String(p.auctionEndTime || ""),
          },
    [p.notificationId, p.groupCode, p.groupId, p.auctionEndDate, p.auctionEndTime]
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F5F7F6" }}>
      <View style={{ backgroundColor: "#024E32", padding: 16, flexDirection: "row", alignItems: "center" }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: "#fff", fontSize: 22, marginRight: 14 }}>←</Text>
        </TouchableOpacity>
        <Text style={{ color: "#fff", fontSize: 17, fontWeight: "800" }}>Meet spin panel</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {adminKey === null ? null : adminKey ? (
          <>
            <MeetSpinPanel
              identity={identity}
              adminKey={adminKey}
              onInvalidKey={() => setAdminKey("")}
              onSaved={() => {}}
            />
            <TouchableOpacity
              onPress={() => router.push({ pathname: "/admin/spinner", params: p as any })}
              style={{ marginTop: 16, backgroundColor: "#C9A227", borderRadius: 12, padding: 13, alignItems: "center" }}
            >
              <Text style={{ color: "#3B2A00", fontWeight: "800" }}>Open Spinner (start spin)</Text>
            </TouchableOpacity>
          </>
        ) : (
          <Text style={{ color: "#B91C1C" }}>
            Spinner admin key not found. Open the Spinner page once and enter the key, then come back.
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
