import ChitScheme from "../models/ChitScheme.js";
import Group from "../models/Group.js";
import MoreSetting from "../models/MoreSetting.js";

/*
  What a MEMBER should see in a text instead of the Group ID.
  Admin switch "Show Group ID to members" ON  -> "Group 04L5"
  OFF (default)                               -> "₹5 Lakh chit"
  Admin / employee texts do not use this.
*/
const chitValueText = (amount) => {
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0) return "";
  if (n >= 10000000) return `₹${+(n / 10000000).toFixed(2)} Crore`;
  if (n >= 100000) return `₹${+(n / 100000).toFixed(2)} Lakh`;
  return `₹${n.toLocaleString("en-IN")}`;
};

export const memberGroupLabel = async (groupCode, chitId) => {
  try {
    const flag = await MoreSetting.findOne({ key: "showGroupIdToMembers" }).lean();
    if (flag?.value === true) return `Group ${groupCode}`;

    let cid = chitId;
    if (!cid) {
      const g = await Group.findOne({ groupId: String(groupCode) }, { chitId: 1 }).lean();
      cid = g?.chitId;
    }
    const scheme = cid ? await ChitScheme.findOne({ chitId: String(cid) }).lean() : null;
    const v = chitValueText(scheme?.chitAmount);
    return v ? `${v} chit` : "Your chit";
  } catch {
    return "Your chit";
  }
};
