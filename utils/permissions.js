// ── Check if current user is the item creator ───────────────────
export const isItemCreator = (item, currentUserId) => {
  return item?.creatorId === currentUserId;
};

// ── Check if current user is family admin ───────────────────────
export const isFamilyAdmin = (family, currentUserId) => {
  return family?.adminId === currentUserId;
};

// ── Check if current user is list creator ───────────────────────
export const isListCreator = (list, currentUserId) => {
  return list?.creatorId === currentUserId;
};

// ── Check if user can add to list ───────────────────────────────
export const canAddToList = (list, currentUserId) => {
  if (list?.addPermission === 'everyone') return true;
  return isListCreator(list, currentUserId);
};

// ── Check if user can delete item ───────────────────────────────
export const canDeleteItem = (item, currentUserId, family) => {
  return (
    isItemCreator(item, currentUserId) ||
    isFamilyAdmin(family, currentUserId)
  );
};

// ── Get permission label for UI display ─────────────────────────
export const getPermissionLabel = (item, currentUserId) => {
  if (isItemCreator(item, currentUserId)) {
    return { label: 'Your item', canEdit: true, canDelete: true };
  }
  return {
    label: `Added by ${item?.creatorName || 'member'}`,
    canEdit:   false,
    canDelete: false,
  };
};