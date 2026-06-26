import { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import Colors  from '../../constants/colors';
import Avatar  from '../common/Avatar';
import { timeAgo } from '../../utils/formatDate';
import { isItemCreator } from '../../utils/permissions';

const PRIORITY_CONFIG = {
  urgent: { color: Colors.danger,  label: '🔴 Urgent', bg: Colors.dangerLight  },
  normal: { color: Colors.primary, label: '',           bg: 'transparent'       },
  low:    { color: Colors.textMuted,label: '🔵 Low',   bg: Colors.surfaceSecond },
};

const ItemCard = ({
  item,
  currentUserId,
  listColor = Colors.primary,
  onPress,
  onTake,
  onUndoTake,
  isTaken = false,
}) => {
  const scaleAnim   = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(isTaken ? 0.65 : 1)).current;
  const checkAnim   = useRef(new Animated.Value(isTaken ? 1 : 0)).current;
  const slideAnim   = useRef(new Animated.Value(0)).current;

  const isOwner    = isItemCreator(item, currentUserId);
  const priority   = PRIORITY_CONFIG[item.priority] || PRIORITY_CONFIG.normal;

  // ── Animate in on mount ──────────────────────────────────────
  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue:         1,
      tension:         80,
      friction:        10,
      useNativeDriver: true,
    }).start();
  }, []);

  // ── Animate taken state change ───────────────────────────────
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue:         isTaken ? 0.65 : 1,
        duration:        300,
        useNativeDriver: true,
      }),
      Animated.spring(checkAnim, {
        toValue:         isTaken ? 1 : 0,
        tension:         120,
        friction:        8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isTaken]);

  // ── Press animation ──────────────────────────────────────────
  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue:         0.97,
      tension:         200,
      friction:        10,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue:         1,
      tension:         200,
      friction:        10,
      useNativeDriver: true,
    }).start();
  };

  // ── Handle checkbox tap ──────────────────────────────────────
  const handleCheckboxPress = () => {
    if (isTaken) {
      onUndoTake?.();
    } else {
      onTake?.();
    }
  };

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          opacity:   opacityAnim,
          transform: [
            { scale: scaleAnim },
            {
              translateX: slideAnim.interpolate({
                inputRange:  [0, 1],
                outputRange: [40, 0],
              }),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        style={[
          styles.card,
          isTaken && styles.cardTaken,
          isOwner && styles.cardOwner,
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        {/* Owner left border */}
        {isOwner && (
          <View style={[styles.ownerBorder, { backgroundColor: listColor }]} />
        )}

        {/* ── Checkbox ──────────────────────────────────────── */}
        <TouchableOpacity
          onPress={handleCheckboxPress}
          style={styles.checkboxWrapper}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Animated.View
            style={[
              styles.checkbox,
              {
                borderColor: isTaken ? Colors.success : listColor,
                backgroundColor: checkAnim.interpolate({
                  inputRange:  [0, 1],
                  outputRange: ['transparent', Colors.success],
                }),
                transform: [{
                  scale: checkAnim.interpolate({
                    inputRange:  [0, 0.5, 1],
                    outputRange: [1, 0.85, 1],
                  }),
                }],
              },
            ]}
          >
            {isTaken && (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </Animated.View>
        </TouchableOpacity>

        {/* ── Content ───────────────────────────────────────── */}
        <View style={styles.content}>
          {/* Item name */}
          <View style={styles.nameRow}>
            <Text
              style={[
                styles.itemName,
                isTaken && styles.itemNameTaken,
              ]}
              numberOfLines={1}
            >
              {item.name}
            </Text>
            {item.priority === 'urgent' && (
              <View style={styles.urgentBadge}>
                <Text style={styles.urgentText}>URGENT</Text>
              </View>
            )}
          </View>

          {/* Item details */}
          {item.details ? (
            <Text style={styles.itemDetails} numberOfLines={1}>
              {item.details}
            </Text>
          ) : null}

          {/* Meta row */}
          <View style={styles.metaRow}>
            {/* Quantity */}
            {item.quantity > 1 && (
              <View style={styles.quantityBadge}>
                <Text style={styles.quantityText}>×{item.quantity}</Text>
              </View>
            )}

            {/* Added/taken by */}
            <Text style={styles.metaText}>
              {isTaken
                ? `Taken by ${item.takenByName || 'someone'} · ${timeAgo(item.takenAt)}`
                : `Added by ${item.creatorName || 'someone'} · ${timeAgo(item.$createdAt)}`
              }
            </Text>
          </View>
        </View>

        {/* ── Right section ─────────────────────────────────── */}
        <View style={styles.rightSection}>
          {/* Owner badge */}
          {isOwner && !isTaken && (
            <View style={[styles.ownerBadge, { backgroundColor: listColor + '22' }]}>
              <Text style={[styles.ownerBadgeText, { color: listColor }]}>
                🔒 Yours
              </Text>
            </View>
          )}

          {/* Taken avatar */}
          {isTaken && item.takenByName && (
            <Avatar
              name={item.takenByName}
              size={28}
              color={Colors.success}
            />
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    marginBottom:      8,
  },

  // ── Card ────────────────────────────────────────────────────
  card: {
    flexDirection:   'row',
    alignItems:      'center',
    backgroundColor: Colors.surface,
    borderRadius:    16,
    padding:         14,
    gap:             12,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 1 },
    shadowOpacity:   0.06,
    shadowRadius:    6,
    elevation:       2,
    overflow:        'hidden',
  },
  cardTaken: {
    backgroundColor: Colors.successLight,
  },
  cardOwner: {
    paddingLeft: 18,
  },
  ownerBorder: {
    position:     'absolute',
    left:         0,
    top:          0,
    bottom:       0,
    width:        4,
    borderRadius: 4,
  },

  // ── Checkbox ─────────────────────────────────────────────────
  checkboxWrapper: {
    padding: 2,
  },
  checkbox: {
    width:          26,
    height:         26,
    borderRadius:   8,
    borderWidth:    2,
    alignItems:     'center',
    justifyContent: 'center',
  },
  checkmark: {
    fontSize:   14,
    color:      Colors.textWhite,
    fontWeight: '800',
  },

  // ── Content ──────────────────────────────────────────────────
  content: {
    flex: 1,
    gap:  4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
    flexWrap:      'wrap',
  },
  itemName: {
    fontSize:   15,
    fontWeight: '600',
    color:      Colors.textPrimary,
    flexShrink: 1,
  },
  itemNameTaken: {
    textDecorationLine: 'line-through',
    color:              Colors.textMuted,
  },
  urgentBadge: {
    backgroundColor: Colors.dangerLight,
    borderRadius:    6,
    paddingVertical:   2,
    paddingHorizontal: 6,
  },
  urgentText: {
    fontSize:   9,
    fontWeight: '800',
    color:      Colors.danger,
    letterSpacing: 0.5,
  },
  itemDetails: {
    fontSize: 13,
    color:    Colors.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           6,
    flexWrap:      'wrap',
  },
  quantityBadge: {
    backgroundColor: Colors.primaryLight,
    borderRadius:    6,
    paddingVertical:   2,
    paddingHorizontal: 6,
  },
  quantityText: {
    fontSize:   11,
    fontWeight: '700',
    color:      Colors.primary,
  },
  metaText: {
    fontSize: 12,
    color:    Colors.textMuted,
    flexShrink: 1,
  },

  // ── Right section ─────────────────────────────────────────────
  rightSection: {
    alignItems:     'center',
    justifyContent: 'center',
    minWidth:       50,
  },
  ownerBadge: {
    borderRadius:    8,
    paddingVertical:   4,
    paddingHorizontal: 8,
    alignItems:      'center',
  },
  ownerBadgeText: {
    fontSize:   10,
    fontWeight: '700',
  },
});

export default ItemCard;