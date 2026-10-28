import { isStaff } from "./auth.js";

// A record is visible to its owner, to staff, or to someone holding the ref plus the email it was placed with
// (needed for guest checkout/quotes; the ref alone is never enough).
export function canView(row, user, email) {
  if (!row) return false;
  if (user && (row.user_id === user.id || isStaff(user))) return true;
  return !!email && email.toLowerCase() === String(row.email || "").toLowerCase();
}
