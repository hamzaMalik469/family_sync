const Config = {
  // ── App Info ────────────────────────────────────────────
  APP_NAME:              'FamilySync',
  APP_VERSION:           '1.0.0',
  APP_TAGLINE:           'Together, Organized',

  // ── Invite Code ─────────────────────────────────────────
  INVITE_CODE_LENGTH:    6,
  INVITE_CODE_EXPIRY_H:  48,     // hours

  // ── Item Priorities ─────────────────────────────────────
  PRIORITIES: {
    LOW:    'low',
    NORMAL: 'normal',
    URGENT: 'urgent',
  },

  // ── Item Status ─────────────────────────────────────────
  ITEM_STATUS: {
    PENDING:     'pending',
    IN_PROGRESS: 'in_progress',
    TAKEN:       'taken',
  },

  // ── List Permissions ────────────────────────────────────
  LIST_PERMISSIONS: {
    EVERYONE:   'everyone',
    ADMIN_ONLY: 'admin_only',
  },

  // ── Member Roles ────────────────────────────────────────
  MEMBER_ROLES: {
    PARENT:      'parent',
    CHILD:       'child',
    GRANDPARENT: 'grandparent',
    OTHER:       'other',
  },

  // ── Notification Types ───────────────────────────────────
  NOTIF_TYPES: {
    ITEM_ADDED:      'item_added',
    ITEM_TAKEN:      'item_taken',
    ITEM_REMOVED:    'item_removed',
    LIST_COMPLETE:   'list_complete',
    MEMBER_JOINED:   'member_joined',
    MEMBER_LEFT:     'member_left',
  },

  // ── UI ──────────────────────────────────────────────────
  TOAST_DURATION:    3000,   // ms
  ANIMATION_FAST:    200,    // ms
  ANIMATION_NORMAL:  300,    // ms
  ANIMATION_SLOW:    500,    // ms
  MAX_LIST_NAME:     50,
  MAX_ITEM_NAME:     100,
  MAX_ITEM_DETAILS:  200,
  MAX_FAMILY_NAME:   50,
};

export default Config;