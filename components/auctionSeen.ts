import BACKEND_URL from "../config";

/* =========================================================
   "SEEN ONCE" (member side)

   Tells the server that this member has seen the result / winner / bid
   history of an ended auction. The server keeps only the FIRST time; one
   hour later that auction is gone from this member's lists.
   Fire and forget: if it fails, nothing changes on the screen.
========================================================= */
const told = new Set<string>();

export const markSeen = (userid: any, notificationId: any) => {
  const u = String(userid || "");
  const n = String(notificationId || "");
  if (!u || !n || told.has(`${u}|${n}`)) return;
  told.add(`${u}|${n}`);
  fetch(`${BACKEND_URL}/auction-seen/mark`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userid: u, notificationId: n }),
  }).catch(() => told.delete(`${u}|${n}`));
};
