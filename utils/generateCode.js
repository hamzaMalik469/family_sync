// ── Generate 6-character alphanumeric invite code ───────────────
export const generateInviteCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no confusing chars
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// ── Format code for display: "A3K-9M2" ─────────────────────────
export const formatInviteCode = (code) => {
  if (!code || code.length !== 6) return code;
  return `${code.slice(0, 3)}-${code.slice(3)}`;
};

// ── Strip formatting dashes for storage ─────────────────────────
export const cleanInviteCode = (code) => {
  return code?.replace(/-/g, '').toUpperCase().trim() || '';
};

// ── Check if invite code is expired ─────────────────────────────
export const isCodeExpired = (expiryDate) => {
  if (!expiryDate) return true;
  return new Date() > new Date(expiryDate);
};

// ── Get code expiry date (48h from now) ─────────────────────────
export const getCodeExpiry = () => {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + 48);
  return expiry.toISOString();
};