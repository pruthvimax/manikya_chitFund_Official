import { MaterialIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

/* =========================================================
   "Auction not started yet" bar (member side)

   The admin set a START date/time for the auction and it has not come yet:
   the card shows when it opens and counts down. At zero it calls onOpen()
   once (the page reloads its list, which now comes without the lock).
========================================================= */

const fmtLeft = (ms: number) => {
  const t = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(t / 86400);
  const h = Math.floor((t % 86400) / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d > 0 ? `${d}d ` : ""}${p(h)}:${p(m)}:${p(s)}`;
};

export default function StartLockBar({
  startsAt,
  onOpen,
  compact,
}: {
  startsAt: number;
  onOpen?: () => void;
  compact?: boolean;
}) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const left = startsAt - now;
  const due = left <= 0;
  // at zero: reload now, and again every 3 s until the server sends it unlocked
  // (covers a phone clock that is a little ahead of the server)
  useEffect(() => {
    if (!due) return;
    onOpen?.();
    const id = setInterval(() => onOpen?.(), 3000);
    return () => clearInterval(id);
  }, [due]);

  const when = new Date(startsAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: true });

  return (
    <View
      style={{
        backgroundColor: "#FFF1CC",
        borderColor: "#FDE3A1",
        borderWidth: 1,
        borderRadius: compact ? 10 : 12,
        paddingVertical: compact ? 6 : 10,
        paddingHorizontal: compact ? 8 : 12,
        marginTop: compact ? 0 : 10,
        marginBottom: compact ? 6 : 0,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
        <MaterialIcons name="hourglass-top" size={compact ? 12 : 16} color="#B45309" />
        <Text style={{ color: "#92400E", fontWeight: "800", fontSize: compact ? 9.5 : 12.5, marginLeft: 5 }}>
          {left > 0 ? `Opens ${when}` : "Opening..."}
        </Text>
      </View>
      {left > 0 && (
        <Text style={{ color: "#B45309", fontWeight: "900", fontSize: compact ? 12 : 20, textAlign: "center", marginTop: 2, letterSpacing: 0.5 }}>
          {fmtLeft(left)}
        </Text>
      )}
    </View>
  );
};
