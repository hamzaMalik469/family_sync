import { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Modal,
  Dimensions,
} from 'react-native';
import Colors  from '../../constants/colors';
import Avatar  from '../common/Avatar';
import { isItemCreator } from '../../utils/permissions';
import { timeAgo }       from '../../utils/formatDate';

const { height: SCREEN_H } = Dimensions.get('window');

const ActionRow = ({ emoji, label, onPress, color, disabled, sublabel }) => (
  <TouchableOpacity
    style={[
      styles.actionRow,
      disabled && styles.actionRowDisabled,
    ]}
    onPress={disabled ? null : onPress}
    activeOpacity={disabled ? 1 : 0.7}
  >
    <View style={[styles.actionIcon, { backgroundColor: (color || Colors.primary) + '18' }]}>
      <Text style={styles.actionEmoji}>{emoji}</Text>
    </View>
    <View style={styles.actionContent}>
      <Text style={[styles.actionLabel, { color: disabled ? Colors.textMuted : (color || Colors.textPrimary) }]}>
        {label}
      </Text>
      {sublabel ? (
        <Text style={styles.actionSublabel}>{sublabel}</Text>
      ) : null}
    </View>
    {!disabled && (
      <Text style={styles.actionArrow}>›</Text>
    )}
    {disabled && (
      <Text style={styles.lockIcon}>🔒</Text>
    )}
  </TouchableOpacity>
);

const ItemActionSheet = ({
  visible,
  item,
  currentUserId,
  listColor = Colors.primary,
  onClose,
  onTake,
  onUndoTake,
  onDelete,
}) => {
  const slideAnim = useRef(new Animated.Value(SCREEN_H)).current;
  const bgAnim    = useRef(new Animated.Value(0)).current;

  const isOwner = item ? isItemCreator(item, currentUserId) : false;
  const isTaken = item?.status === 'taken';

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue:         0,
          tension:         70,
          friction:        12,
          useNativeDriver: true,
        }),
        Animated.timing(bgAnim, {
          toValue:         1,
          duration:        300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue:         SCREEN_H,
          duration:        250,
          useNativeDriver: true,
        }),
        Animated.timing(bgAnim, {
          toValue:         0,
          duration:        250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  if (!item) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Backdrop */}
      <Animated.View
        style={[
          styles.backdrop,
          { opacity: bgAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] }) },
        ]}
      >
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      {/* Sheet */}
      <Animated.View
        style={[
          styles.sheet,
          { transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Handle */}
        <View style={styles.handle} />

        {/* Item Info Header */}
        <View style={[styles.itemHeader, { borderLeftColor: listColor }]}>
          <View style={styles.itemHeaderLeft}>
            <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
            {item.details ? (
              <Text style={styles.itemDetails} numberOfLines={1}>{item.details}</Text>
            ) : null}
            <Text style={styles.itemMeta}>
              {isTaken
                ? `✅ Taken by ${item.takenByName} · ${timeAgo(item.takenAt)}`
                : `Added by ${item.creatorName} · ${timeAgo(item.$createdAt)}`
              }
            </Text>
          </View>

          {/* Quantity badge */}
          {item.quantity > 1 && (
            <View style={[styles.qtyBadge, { backgroundColor: listColor + '22' }]}>
              <Text style={[styles.qtyText, { color: listColor }]}>×{item.quantity}</Text>
            </View>
          )}
        </View>

        {/* Ownership indicator */}
        <View style={styles.ownershipRow}>
          {isOwner ? (
            <View style={[styles.ownerTag, { backgroundColor: listColor + '18' }]}>
              <Text style={[styles.ownerTagText, { color: listColor }]}>
                🔒 You added this item
              </Text>
            </View>
          ) : (
            <View style={styles.otherTag}>
              <Text style={styles.otherTagText}>
                👁 Added by {item.creatorName} — you can mark as taken
              </Text>
            </View>
          )}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {/* Mark taken / Undo taken */}
          {!isTaken ? (
            <ActionRow
              emoji="✅"
              label="Mark as Taken"
              sublabel="Available to all family members"
              color={Colors.success}
              onPress={onTake}
            />
          ) : (
            <ActionRow
              emoji="↩️"
              label="Undo — Move Back to Pending"
              color={Colors.warning}
              onPress={onUndoTake}
            />
          )}

          {/* Edit — owner only */}
          <ActionRow
            emoji="✏️"
            label="Edit Item"
            sublabel={isOwner ? '' : `Only ${item.creatorName} can edit`}
            color={Colors.primary}
            onPress={() => {}}
            disabled={!isOwner}
          />

          {/* Delete — owner only */}
          <ActionRow
            emoji="🗑️"
            label="Remove Item"
            sublabel={isOwner ? '' : `Only ${item.creatorName} can remove`}
            color={Colors.danger}
            onPress={onDelete}
            disabled={!isOwner}
          />
        </View>

        {/* Cancel */}
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={onClose}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  sheet: {
    position:        'absolute',
    bottom:          0,
    left:            0,
    right:           0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius:  28,
    borderTopRightRadius: 28,
    paddingBottom:   34,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: -4 },
    shadowOpacity:   0.12,
    shadowRadius:    20,
    elevation:       20,
  },
  handle: {
    width:           48,
    height:          5,
    borderRadius:    3,
    backgroundColor: Colors.border,
    alignSelf:       'center',
    marginTop:       12,
    marginBottom:    16,
  },

  // ── Item header ───────────────────────────────────────────────
  itemHeader: {
    flexDirection:  'row',
    alignItems:     'center',
    marginHorizontal: 20,
    padding:        16,
    backgroundColor: Colors.surfaceSecond,
    borderRadius:   16,
    borderLeftWidth: 4,
    marginBottom:   12,
  },
  itemHeaderLeft: {
    flex: 1,
    gap:  4,
  },
  itemName: {
    fontSize:   17,
    fontWeight: '800',
    color:      Colors.textPrimary,
  },
  itemDetails: {
    fontSize: 13,
    color:    Colors.textSecondary,
  },
  itemMeta: {
    fontSize: 12,
    color:    Colors.textMuted,
  },
  qtyBadge: {
    borderRadius:    10,
    paddingVertical:   6,
    paddingHorizontal: 10,
    marginLeft:      12,
  },
  qtyText: {
    fontSize:   16,
    fontWeight: '800',
  },

  // ── Ownership ─────────────────────────────────────────────────
  ownershipRow: {
    paddingHorizontal: 20,
    marginBottom:      8,
  },
  ownerTag: {
    borderRadius:      12,
    paddingVertical:   8,
    paddingHorizontal: 14,
    alignSelf:         'flex-start',
  },
  ownerTagText: {
    fontSize:   13,
    fontWeight: '700',
  },
  otherTag: {
    backgroundColor: Colors.surfaceSecond,
    borderRadius:    12,
    paddingVertical:   8,
    paddingHorizontal: 14,
  },
  otherTagText: {
    fontSize: 12,
    color:    Colors.textSecondary,
  },

  // ── Action rows ───────────────────────────────────────────────
  actions: {
    paddingHorizontal: 20,
    gap:               4,
    marginBottom:      8,
  },
  actionRow: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius:    14,
    backgroundColor: Colors.surface,
    borderWidth:     1,
    borderColor:     Colors.border,
    marginBottom:    6,
  },
  actionRowDisabled: {
    opacity:         0.5,
    backgroundColor: Colors.surfaceSecond,
  },
  actionIcon: {
    width:          40,
    height:         40,
    borderRadius:   12,
    alignItems:     'center',
    justifyContent: 'center',
  },
  actionEmoji: {
    fontSize: 20,
  },
  actionContent: {
    flex: 1,
  },
  actionLabel: {
    fontSize:   15,
    fontWeight: '600',
  },
  actionSublabel: {
    fontSize:  12,
    color:     Colors.textMuted,
    marginTop: 2,
  },
  actionArrow: {
    fontSize: 22,
    color:    Colors.textMuted,
  },
  lockIcon: {
    fontSize: 16,
  },

  // ── Cancel ────────────────────────────────────────────────────
  cancelBtn: {
    marginHorizontal: 20,
    paddingVertical:  14,
    borderRadius:     14,
    backgroundColor:  Colors.surfaceSecond,
    alignItems:       'center',
  },
  cancelText: {
    fontSize:   15,
    fontWeight: '700',
    color:      Colors.textSecondary,
  },
});

export default ItemActionSheet;