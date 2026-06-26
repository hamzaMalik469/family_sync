// ── Email validation ─────────────────────────────────────────────
export const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email?.trim() || '');
};

// ── Password validation ──────────────────────────────────────────
export const isValidPassword = (password) => {
  return password && password.length >= 8;
};

// ── Name validation ──────────────────────────────────────────────
export const isValidName = (name) => {
  return name && name.trim().length >= 2;
};

// ── Invite code validation ───────────────────────────────────────
export const isValidInviteCode = (code) => {
  const cleaned = code?.replace(/-/g, '') || '';
  return cleaned.length === 6;
};

// ── Form field required check ────────────────────────────────────
export const isRequired = (value) => {
  return value !== null && value !== undefined && String(value).trim() !== '';
};

// ── Full auth form validation ────────────────────────────────────
export const validateRegisterForm = ({ name, email, password }) => {
  const errors = {};
  if (!isValidName(name))       errors.name     = 'Name must be at least 2 characters';
  if (!isValidEmail(email))     errors.email    = 'Please enter a valid email address';
  if (!isValidPassword(password))errors.password= 'Password must be at least 8 characters';
  return { isValid: Object.keys(errors).length === 0, errors };
};

export const validateLoginForm = ({ email, password }) => {
  const errors = {};
  if (!isValidEmail(email))    errors.email    = 'Please enter a valid email address';
  if (!isRequired(password))   errors.password = 'Password is required';
  return { isValid: Object.keys(errors).length === 0, errors };
};