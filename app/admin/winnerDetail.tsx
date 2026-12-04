import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import BACKEND_URL from "../../config";

/* =========================================================
   ADMIN: AUCTION WINNER DETAIL   (route: /admin/winnerDetail)
   The admin types the rows members see in "Auction winner history".
   First every member of the group sees the same amounts; then the admin
   can give one member (by Group Member ID) a different bid / prized amount.
========================================================= */

const GREEN = "#024e32";
const rupee = (n: number) => (Number(n) > 0 ? `₹${Number(n).toLocaleString("en-IN")}` : "-");

type Entry = {
  _id: string;
  auctionDate: string;
  auctionTime: string;
  auctionNo: number;
  bidAmount: number;
  prizedAmount: number;
  winnerTicket: string;
  overrides: { groupMemberId: string; bidAmount: number; prizedAmount: number }[];
};

const EMPTY = { auctionDate: "", auctionTime: "", auctionNo: "", bidAmount: "", prizedAmount: "", winnerTicket: "" };

const confirmBox = (title: string, msg: string, ok: () => void) => {
  if (Platform.OS === "web") {
    // @ts-ignore window exists on web
    if (window.confirm(`${title}\n\n${msg}`)) ok();
    return;
  }
  Alert.alert(title, msg, [
    { text: "Cancel", style: "cancel" },
    { text: "Delete", style: "destructive", onPress: ok },
  ]);
};

const field = {
  borderWidth: 1,
  borderColor: "#D1D5DB",
  borderRadius: 10,
  paddingHorizontal: 12,
  paddingVertical: 9,
  color: "#111827",
  backgroundColor: "#fff",
  marginTop: 4,
} as const;

export default function AdminWinnerDetail() {
  const router = useRouter();
  const [groups, setGroups] = useState<any[]>([]);
  const [group, setGroup] = useState<any>(null);
  const [pickOpen, setPickOpen] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  // add / edit form
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);
  const [formErr, setFormErr] = useState("");

  // per member
  const [memEntry, setMemEntry] = useState<Entry | null>(null);
  const [seats, setSeats] = useState<{ groupMemberId: string; memberName: string }[]>([]);
  const [pickSeat, setPickSeat] = useState<string | null>(null);
  const [mBid, setMBid] = useState("");
  const [mPrized, setMPrized] = useState("");

  useEffect(() => {
    fetch(`${BACKEND_URL}/groups/admin/all`)
      .then((r) => r.json())
      .then((d) => setGroups(Array.isArray(d) ? d : []))
      .catch(() => setMsg("Could not load groups"));
  }, []);

  const load = useCallback(async () => {
    if (!group?._id) return;
    setLoading(true);
    try {
      const r = await fetch(`${BACKEND_URL}/winner-detail?groupId=${group._id}`);
      const b = await r.json();
      if (!r.ok) throw new Error(b?.message || "Could not load");
      setEntries(b.entries || []);
      // keep the per-member popup in sync
      setMemEntry((cur) => (cur ? (b.entries || []).find((e: Entry) => e._id === cur._id) || null : null));
    } catch (e: any) {
      setMsg(e?.message || "Could not load");
    } finally {
      setLoading(false);
    }
  }, [group]);

  useEffect(() => {
    setEntries([]);
    load();
  }, [load]);

  const call = async (url: string, method: string, body?: any) => {
    const r = await fetch(`${BACKEND_URL}${url}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const b = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(b?.message || `Failed (${r.status})`);
    return b;
  };

  const openAdd = () => {
    setEditId(null);
    setForm({ ...EMPTY });
    setFormErr("");
    setFormOpen(true);
  };
  const openEdit = (e: Entry) => {
    setEditId(e._id);
    setForm({
      auctionDate: e.auctionDate,
      auctionTime: e.auctionTime,
      auctionNo: e.auctionNo ? String(e.auctionNo) : "",
      bidAmount: e.bidAmount ? String(e.bidAmount) : "",
      prizedAmount: e.prizedAmount ? String(e.prizedAmount) : "",
      winnerTicket: e.winnerTicket,
    });
    setFormErr("");
    setFormOpen(true);
  };

  const save = async () => {
    setSaving(true);
    setFormErr("");
    try {
      if (editId) await call(`/winner-detail/${editId}`, "PUT", form);
      else await call(`/winner-detail`, "POST", { ...form, groupId: group._id });
      setFormOpen(false);
      setMsg("Saved. Every member of this group sees it.");
      load();
    } catch (e: any) {
      setFormErr(e?.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const remove = (e: Entry) =>
    confirmBox("Delete this entry?", `${e.auctionDate} - members will no longer see it.`, async () => {
      try {
        await call(`/winner-detail/${e._id}`, "DELETE");
        load();
      } catch (err: any) {
        setMsg(err?.message || "Could not delete");
      }
    });

  const openMembers = async (e: Entry) => {
    setMemEntry(e);
    setPickSeat(null);
    try {
      const r = await fetch(`${BACKEND_URL}/winner-detail/seats?groupId=${group._id}`);
      const b = await r.json();
      setSeats(b.seats || []);
    } catch {
      setSeats([]);
    }
  };

  const chooseSeat = (gm: string) => {
    setPickSeat(gm);
    const o = memEntry?.overrides.find((x) => x.groupMemberId === gm);
    setMBid(String(o ? o.bidAmount : memEntry?.bidAmount || ""));
    setMPrized(String(o ? o.prizedAmount : memEntry?.prizedAmount || ""));
  };

  const saveMember = async () => {
    if (!memEntry || !pickSeat) return;
    try {
      await call(`/winner-detail/${memEntry._id}/member`, "PUT", {
        groupMemberId: pickSeat,
        bidAmount: mBid,
        prizedAmount: mPrized,
      });
      setPickSeat(null);
      load();
    } catch (e: any) {
      setMsg(e?.message || "Could not save");
    }
  };

  const resetMember = async () => {
    if (!memEntry || !pickSeat) return;
    try {
      await call(`/winner-detail/${memEntry._id}/member/${encodeURIComponent(pickSeat)}`, "DELETE");
      setPickSeat(null);
      load();
    } catch (e: any) {
      setMsg(e?.message || "Could not reset");
    }
  };

  const set = (k: keyof typeof EMPTY) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const num = (k: keyof typeof EMPTY) => (v: string) => setForm((f) => ({ ...f, [k]: v.replace(/[^0-9]/g, "") }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F5F7F6" }}>
      <StatusBar backgroundColor={GREEN} barStyle="light-content" />
      <View className="bg-[#024e32] px-5 pt-16 pb-6">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mt-1" activeOpacity={0.8}>
            <MaterialIcons name="arrow-back" size={26} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-2xl font-bold ml-4 mt-1 flex-1" numberOfLines={1}>
            Auction Winner Detail
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 60 }}>
        <Text style={{ color: "#6B7280", fontSize: 12 }}>
          What you enter here is what members see in "Auction winner history". Nothing is filled automatically.
        </Text>

        {/* group picker */}
        <Text style={{ marginTop: 14, color: "#374151", fontWeight: "700" }}>Group</Text>
        <TouchableOpacity onPress={() => setPickOpen((o) => !o)} activeOpacity={0.8} style={{ ...field, flexDirection: "row", alignItems: "center" }}>
          <Text style={{ flex: 1, color: group ? "#111827" : "#9CA3AF", fontWeight: "700" }}>
            {group ? `Group ${group.groupId}${group.groupName ? ` · ${group.groupName}` : ""}` : "Choose a group"}
          </Text>
          <MaterialIcons name={pickOpen ? "expand-less" : "expand-more"} size={22} color="#6B7280" />
        </TouchableOpacity>
        {pickOpen
          ? groups.map((g) => (
              <TouchableOpacity
                key={g._id}
                onPress={() => {
                  setGroup(g);
                  setPickOpen(false);
                  setMsg("");
                }}
                style={{ padding: 11, backgroundColor: group?._id === g._id ? "#E6F4EE" : "#fff", borderBottomWidth: 1, borderBottomColor: "#F1F5F9" }}
              >
                <Text style={{ color: "#111827" }}>
                  Group {g.groupId}
                  {g.groupName ? ` · ${g.groupName}` : ""}
                </Text>
              </TouchableOpacity>
            ))
          : null}

        {group ? (
          <>
            <TouchableOpacity
              onPress={openAdd}
              activeOpacity={0.85}
              style={{ marginTop: 16, backgroundColor: GREEN, borderRadius: 12, paddingVertical: 12, alignItems: "center" }}
            >
              <Text style={{ color: "#fff", fontWeight: "800" }}>+ Add winner entry</Text>
            </TouchableOpacity>
            {msg ? <Text style={{ marginTop: 10, color: "#374151", fontSize: 12.5 }}>{msg}</Text> : null}

            {loading ? (
              <ActivityIndicator color={GREEN} style={{ marginTop: 24 }} />
            ) : entries.length === 0 ? (
              <Text style={{ marginTop: 24, color: "#6B7280", textAlign: "center" }}>No entries yet for this group.</Text>
            ) : (
              entries.map((e) => (
                <View key={e._id} style={{ backgroundColor: "#fff", borderRadius: 14, padding: 14, marginTop: 12, borderWidth: 1, borderColor: "#E5E7EB" }}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={{ flex: 1, fontWeight: "800", color: "#111827" }}>
                      {e.auctionDate} · {e.auctionTime}
                    </Text>
                    <Text style={{ fontSize: 11, color: "#6B7280" }}>
                      Ticket <Text style={{ color: "#111827", fontWeight: "800" }}>{e.winnerTicket || "-"}</Text>
                    </Text>
                  </View>
                  <View style={{ flexDirection: "row", marginTop: 8 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 10, color: "#6B7280" }}>Auction No</Text>
                      <Text style={{ fontWeight: "700" }}>{e.auctionNo || "-"}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 10, color: "#6B7280" }}>Bid amount</Text>
                      <Text style={{ fontWeight: "700" }}>{rupee(e.bidAmount)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 10, color: "#6B7280" }}>Prized amount</Text>
                      <Text style={{ fontWeight: "700" }}>{rupee(e.prizedAmount)}</Text>
                    </View>
                  </View>
                  {e.overrides.length > 0 ? (
                    <Text style={{ marginTop: 8, fontSize: 11, color: "#92400E" }}>
                      Different amount for: {e.overrides.map((o) => o.groupMemberId).join(", ")}
                    </Text>
                  ) : null}
                  <View style={{ flexDirection: "row", marginTop: 12 }}>
                    <TouchableOpacity onPress={() => openMembers(e)} style={{ flex: 1.4, borderWidth: 1.5, borderColor: GREEN, borderRadius: 10, paddingVertical: 8, alignItems: "center" }}>
                      <Text style={{ color: GREEN, fontWeight: "800", fontSize: 12.5 }}>Per member amounts</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => openEdit(e)} style={{ flex: 0.7, marginLeft: 8, backgroundColor: "#E6F4EE", borderRadius: 10, paddingVertical: 8, alignItems: "center" }}>
                      <Text style={{ color: GREEN, fontWeight: "800", fontSize: 12.5 }}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => remove(e)} style={{ flex: 0.7, marginLeft: 8, backgroundColor: "#FEE2E2", borderRadius: 10, paddingVertical: 8, alignItems: "center" }}>
                      <Text style={{ color: "#B91C1C", fontWeight: "800", fontSize: 12.5 }}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </>
        ) : null}
      </ScrollView>

      {/* ADD / EDIT ENTRY */}
      <Modal visible={formOpen} animationType="slide" transparent onRequestClose={() => setFormOpen(false)}>
        <View style={{ flex: 1, backgroundColor: "#0008", justifyContent: "center", padding: 18 }}>
          <View style={{ backgroundColor: "#fff", borderRadius: 18, padding: 16, maxHeight: "92%" }}>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={{ fontSize: 17, fontWeight: "800", color: "#111827" }}>{editId ? "Edit entry" : "Add winner entry"}</Text>
              <Text style={{ color: "#6B7280", fontSize: 11.5, marginTop: 2 }}>Everyone in this group will see these values.</Text>

              <View style={{ flexDirection: "row", marginTop: 10 }}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={{ color: "#6B7280", fontSize: 11.5 }}>Date (DD-MM-YYYY)</Text>
                  <TextInput style={field} value={form.auctionDate} onChangeText={set("auctionDate")} placeholder="23-11-2026" placeholderTextColor="#9CA3AF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: "#6B7280", fontSize: 11.5 }}>Time (24h HH:MM)</Text>
                  <TextInput style={field} value={form.auctionTime} onChangeText={set("auctionTime")} placeholder="12:30" placeholderTextColor="#9CA3AF" />
                </View>
              </View>
              <Text style={{ color: "#6B7280", fontSize: 11.5, marginTop: 10 }}>Auction No</Text>
              <TextInput style={field} value={form.auctionNo} onChangeText={num("auctionNo")} keyboardType="number-pad" placeholder="36" placeholderTextColor="#9CA3AF" />
              <View style={{ flexDirection: "row", marginTop: 10 }}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={{ color: "#6B7280", fontSize: 11.5 }}>Bid amount</Text>
                  <TextInput style={field} value={form.bidAmount} onChangeText={num("bidAmount")} keyboardType="number-pad" placeholder="27000" placeholderTextColor="#9CA3AF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: "#6B7280", fontSize: 11.5 }}>Prized amount</Text>
                  <TextInput style={field} value={form.prizedAmount} onChangeText={num("prizedAmount")} keyboardType="number-pad" placeholder="473000" placeholderTextColor="#9CA3AF" />
                </View>
              </View>
              <Text style={{ color: "#6B7280", fontSize: 11.5, marginTop: 10 }}>Winner ticket ID (Group Member ID)</Text>
              <TextInput style={field} value={form.winnerTicket} onChangeText={set("winnerTicket")} autoCapitalize="characters" placeholder="M22" placeholderTextColor="#9CA3AF" />

              {formErr ? <Text style={{ color: "#B91C1C", marginTop: 10, fontSize: 12.5 }}>{formErr}</Text> : null}

              <View style={{ flexDirection: "row", marginTop: 16 }}>
                <TouchableOpacity onPress={() => setFormOpen(false)} style={{ flex: 1, backgroundColor: "#F3F4F6", borderRadius: 12, paddingVertical: 12, alignItems: "center" }}>
                  <Text style={{ fontWeight: "700", color: "#374151" }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity disabled={saving} onPress={save} style={{ flex: 1.4, marginLeft: 10, backgroundColor: GREEN, borderRadius: 12, paddingVertical: 12, alignItems: "center", opacity: saving ? 0.6 : 1 }}>
                  <Text style={{ color: "#fff", fontWeight: "800" }}>{saving ? "Saving..." : "Save (same for everyone)"}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* PER MEMBER AMOUNTS */}
      <Modal visible={!!memEntry} animationType="slide" transparent onRequestClose={() => setMemEntry(null)}>
        <View style={{ flex: 1, backgroundColor: "#0008", justifyContent: "center", padding: 18 }}>
          <View style={{ backgroundColor: "#fff", borderRadius: 18, padding: 16, maxHeight: "92%" }}>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={{ fontSize: 17, fontWeight: "800", color: "#111827" }}>Per member amounts</Text>
              <Text style={{ color: "#6B7280", fontSize: 11.5, marginTop: 2 }}>
                Everyone sees: Bid {rupee(memEntry?.bidAmount || 0)} · Prized {rupee(memEntry?.prizedAmount || 0)}
              </Text>

              {seats.map((s) => {
                const o = memEntry?.overrides.find((x) => x.groupMemberId === s.groupMemberId);
                const on = pickSeat === s.groupMemberId;
                return (
                  <TouchableOpacity
                    key={s.groupMemberId}
                    onPress={() => chooseSeat(s.groupMemberId)}
                    style={{ flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F1F5F9", backgroundColor: on ? "#F0FDF4" : "#fff" }}
                  >
                    <Text style={{ width: 52, fontWeight: "800", color: "#111827" }}>{s.groupMemberId}</Text>
                    <Text style={{ flex: 1, color: "#6B7280", fontSize: 12 }} numberOfLines={1}>
                      {s.memberName || "-"}
                    </Text>
                    <Text style={{ fontSize: 11, fontWeight: "700", color: o ? "#92400E" : GREEN }}>
                      {o ? `${rupee(o.bidAmount)} / ${rupee(o.prizedAmount)}` : "Same as everyone"}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              {pickSeat ? (
                <View style={{ marginTop: 14, backgroundColor: "#F9FAFB", borderRadius: 12, padding: 12 }}>
                  <Text style={{ fontWeight: "800", color: "#111827" }}>Editing {pickSeat}</Text>
                  <View style={{ flexDirection: "row", marginTop: 6 }}>
                    <View style={{ flex: 1, marginRight: 8 }}>
                      <Text style={{ color: "#6B7280", fontSize: 11.5 }}>Bid amount</Text>
                      <TextInput style={field} value={mBid} onChangeText={(v) => setMBid(v.replace(/[^0-9]/g, ""))} keyboardType="number-pad" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: "#6B7280", fontSize: 11.5 }}>Prized amount</Text>
                      <TextInput style={field} value={mPrized} onChangeText={(v) => setMPrized(v.replace(/[^0-9]/g, ""))} keyboardType="number-pad" />
                    </View>
                  </View>
                  <View style={{ flexDirection: "row", marginTop: 12 }}>
                    <TouchableOpacity onPress={saveMember} style={{ flex: 1.3, backgroundColor: GREEN, borderRadius: 10, paddingVertical: 10, alignItems: "center" }}>
                      <Text style={{ color: "#fff", fontWeight: "800" }}>Save for {pickSeat}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={resetMember} style={{ flex: 1, marginLeft: 8, borderWidth: 1.5, borderColor: GREEN, borderRadius: 10, paddingVertical: 10, alignItems: "center" }}>
                      <Text style={{ color: GREEN, fontWeight: "800" }}>Reset</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <Text style={{ marginTop: 12, color: "#6B7280", fontSize: 12 }}>Tap a member to give that member a different amount.</Text>
              )}

              <TouchableOpacity onPress={() => setMemEntry(null)} style={{ marginTop: 16, backgroundColor: "#F3F4F6", borderRadius: 12, paddingVertical: 12, alignItems: "center" }}>
                <Text style={{ fontWeight: "700", color: "#374151" }}>Close</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
