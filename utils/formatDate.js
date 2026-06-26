import { formatDistanceToNow, format, isToday, isYesterday } from 'date-fns';

// ── "2 minutes ago" ─────────────────────────────────────────────
export const timeAgo = (dateString) => {
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  } catch {
    return 'recently';
  }
};

// ── "Today", "Yesterday", or "Dec 12" ───────────────────────────
export const smartDate = (dateString) => {
  try {
    const date = new Date(dateString);
    if (isToday(date))     return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMM d');
  } catch {
    return '';
  }
};

// ── "Dec 12, 2024 at 3:45 PM" ───────────────────────────────────
export const fullDate = (dateString) => {
  try {
    return format(new Date(dateString), "MMM d, yyyy 'at' h:mm a");
  } catch {
    return '';
  }
};

// ── "3:45 PM" ───────────────────────────────────────────────────
export const timeOnly = (dateString) => {
  try {
    return format(new Date(dateString), 'h:mm a');
  } catch {
    return '';
  }
};