import { MaterialIcons } from "@expo/vector-icons";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from "react-native";
import BACKEND_URL from "../../config";
import { AuctionIdentity } from "./spinnerApi";

/* =========================================================
   MEET SPIN PANEL (admin)
   For Google Meet auctions (no bids in the app). The admin ticks who
   goes on the wheel. The list is the notification's audience: only the
   selected members, or the whole group when none were selected.
   Once saved, the normal spin below uses exactly these members.
========================================================= */

const GREEN = "#024E32";

type Seat = {
  memberId: string;
  groupMemberId: string;
  memberName: string;
  phone: string;
  previousWinner: boolean;
  inAudience: boolean;
};

type Props = {
  identity: AuctionIdentity;
  adminKey: string;
  onInvalidKey: () => void;
  onSaved: () => void;
};

export default function MeetSpinPanel({ identity, adminKey, onInvalidKey, onSaved }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [scope, setScope] = useState<"all" | "selected">("all");
  const [scopeOpen, setScopeOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [savedCount, setSavedCount] = useState(0);
  const [bid, setBid] = useState("");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const qs = useMemo(
    () =>
      Object.entries(identity)
        .filter(([, v]) => v)
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join("&"),
    [identity]
  );

  const load = useCallback(async () => {
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch(`${BACKEND_URL}/spinner/meet-members?${qs}`, {
        headers: { "x-spinner-key": adminKey },
      });
      if (res.status === 401) return onInvalidKey();
      const b = await res.json();
      if (!res.ok) throw new Error(b?.message || "Could not load members");
      setSeats(b.members || []);
      setSelectedOnly(Boolean(b.selectedOnly));
      setScope(b.selectedOnly ? "selected" : "all");
      setPicked(b.selectedIds || []);
      setSavedCount((b.selectedIds || []).length);
      setBid(b.bid ? String(b.bid) : "");
    } catch (e: any) {
      setMsg(e?.message || "Could not load members");
    } finally {
      setLoading(false);
    }
  }, [qs, adminKey, onInvalidKey]);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  const toggle = (id: string) =>
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const save = async (ids: string[]) => {
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch(`${BACKEND_URL}/spinner/meet-panel`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-spinner-key": adminKey },
        body: JSON.stringify({ ...identity, ids, bid: Number(bid) || 0 }),
      });
      if (res.status === 401) return onInvalidKey();
      const b = await res.json();
      if (!res.ok) throw new Error(b?.message || "Could not save");
      setSavedCount(b.count);
      setMsg(b.count ? `${b.count} member(s) are on the spin wheel.` : "Panel cleared. The wheel uses bids again.");
      onSaved();
    } catch (e: any) {
      setMsg(e?.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const q = search.trim().toLowerCase();
  const shown = seats.filter(
    (s) =>
      (scope === "all" || s.inAudience) &&
      (!q ||
      s.groupMemberId.toLowerCase().includes(q) ||
      s.memberName.toLowerCase().includes(q) ||
      s.phone.includes(q))
  );
  const pickable = shown.filter((s) => !s.previousWinner).map((s) => s.groupMemberId);

  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 22,
        borderWidth: 1,
        borderColor: "#EEF1EF",
        padding: 18,
        marginTop: 16,
      }}
    >
      <TouchableOpacity
        onPress={() => setOpen((o) => !o)}
        activeOpacity={0.8}
        style={{ flexDirection: "row", alignItems: "center" }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: "800", color: "#111827" }}>Meet spin panel</Text>
          <Text style={{ color: "#6B7280", fontSize: 12, marginTop: 3, lineHeight: 17 }}>
            For Google Meet auctions: choose who goes on the wheel.
            {savedCount ? ` ${savedCount} on the wheel now.` : ""}
          </Text>
        </View>
        <MaterialIcons name={open ? "expand-less" : "expand-more"} size={26} color="#6B7280" />
      </TouchableOpacity>

      {open ? (
        <View style={{ marginTop: 12 }}>
          {loading ? (
            <ActivityIndicator color={GREEN} />
          ) : (
            <>
              <Text style={{ color: "#6B7280", fontSize: 12 }}>Show members</Text>
              <TouchableOpacity
                onPress={() => setScopeOpen((o) => !o)}
                activeOpacity={0.8}
                style={{
                  marginTop: 6,
                  flexDirection: "row",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}
              >
                <Text style={{ flex: 1, fontWeight: "700", color: "#111827" }}>
                  {scope === "all" ? "All members" : "Selected members (of this notification)"}
                </Text>
                <MaterialIcons name={scopeOpen ? "expand-less" : "expand-more"} size={22} color="#6B7280" />
              </TouchableOpacity>
              {scopeOpen
                ? (["all", "selected"] as const).map((k) => (
                    <TouchableOpacity
                      key={k}
                      onPress={() => {
                        setScope(k);
                        setScopeOpen(false);
                      }}
                      style={{ paddingVertical: 10, paddingHorizontal: 12, backgroundColor: scope === k ? "#E6F4EE" : "#fff" }}
                    >
                      <Text style={{ color: "#111827" }}>
                        {k === "all" ? "All members" : "Selected members (of this notification)"}
                      </Text>
                    </TouchableOpacity>
                  ))
                : null}
              {scope === "selected" && !selectedOnly ? (
                <Text style={{ color: "#7A5B00", fontSize: 12, marginTop: 6 }}>
                  No members were selected for this notification, so this list is every group member.
                </Text>
              ) : null}

              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search Group Member ID / name / phone"
                placeholderTextColor="#9CA3AF"
                style={{
                  marginTop: 10,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  color: "#111827",
                }}
              />

              <View style={{ flexDirection: "row", marginTop: 10 }}>
                <TouchableOpacity onPress={() => setPicked(pickable)}>
                  <Text style={{ color: GREEN, fontWeight: "700" }}>Select all</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setPicked([])} style={{ marginLeft: 18 }}>
                  <Text style={{ color: "#B91C1C", fontWeight: "700" }}>Clear</Text>
                </TouchableOpacity>
              </View>

              {shown.length === 0 ? (
                <Text style={{ color: "#6B7280", marginTop: 12 }}>No members found.</Text>
              ) : (
                shown.map((s) => {
                  const on = picked.includes(s.groupMemberId);
                  return (
                    <TouchableOpacity
                      key={s.groupMemberId}
                      disabled={s.previousWinner}
                      onPress={() => toggle(s.groupMemberId)}
                      activeOpacity={0.8}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        paddingVertical: 9,
                        borderBottomWidth: 1,
                        borderBottomColor: "#F1F5F9",
                        opacity: s.previousWinner ? 0.45 : 1,
                      }}
                    >
                      <MaterialIcons
                        name={on ? "check-box" : "check-box-outline-blank"}
                        size={24}
                        color={on ? GREEN : "#9CA3AF"}
                      />
                      <View style={{ marginLeft: 10, flex: 1 }}>
                        <Text style={{ fontWeight: "800", color: "#111827" }} numberOfLines={1}>
                          {s.memberName || "—"}
                        </Text>
                        <Text style={{ color: "#6B7280", fontSize: 11 }} numberOfLines={1}>
                          {s.groupMemberId}
                          {s.phone ? ` · ${s.phone}` : ""}
                        </Text>
                      </View>
                      {s.previousWinner ? (
                        <Text style={{ color: "#B45309", fontSize: 11, fontWeight: "700" }}>Won before</Text>
                      ) : null}
                    </TouchableOpacity>
                  );
                })
              )}

              <Text style={{ color: "#6B7280", fontSize: 12, marginTop: 12 }}>
                Winning bid amount (optional, shown on the winner card)
              </Text>
              <TextInput
                value={bid}
                onChangeText={(t) => setBid(t.replace(/[^0-9]/g, ""))}
                keyboardType="number-pad"
                placeholder="₹ 0"
                placeholderTextColor="#9CA3AF"
                style={{
                  marginTop: 6,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  color: "#111827",
                }}
              />

              <TouchableOpacity
                disabled={saving}
                onPress={() => save(picked)}
                activeOpacity={0.85}
                style={{
                  marginTop: 14,
                  backgroundColor: GREEN,
                  borderRadius: 12,
                  paddingVertical: 12,
                  alignItems: "center",
                  opacity: saving ? 0.6 : 1,
                }}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "800" }}>
                  {picked.length ? `Add ${picked.length} to spin panel` : "Clear spin panel"}
                </Text>
              </TouchableOpacity>
            </>
          )}
          {msg ? <Text style={{ color: "#374151", marginTop: 10, fontSize: 12.5 }}>{msg}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}
