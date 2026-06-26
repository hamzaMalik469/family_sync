import { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Modal,
  Dimensions,
} from 'react-native';
import Colors  from '../../constants/colors';
import Config  from '../../constants/config';
import Input   from '../common/Input';
import Button  from '../common/Button';

const { height: SCREEN_H } = Dimensions.get('window');

const CATEGORIES = [
  { label: 'Dairy',      emoji: '🥛' },
  { label: 'Vegetables', emoji: '🥦' },
  { label: 'Fruits',     emoji: '🍎' },
  { label: 'Meat',       emoji: '🥩' },
  { label: 'Bakery',     emoji: '🍞' },
  { label: 'Snacks',     emoji: '🍿' },
  { label: 'Drinks',     emoji: '🥤' },
  { label: 'Cleaning',   emoji: '🧹' },
  { label: 'Personal',   emoji: '🧴' },
  { label: 'Other',      emoji: '📦' },
];

const PRIORITIES = [
  { label: 'Low',    value: 'low',    emoji: '🔵' },
  { label: 'Normal', value: 'normal', emoji: '⚪' },
  { label: 'Urgent', value: 'urgent', emoji: '🔴' },
];

const AddItemSheet = ({ visible, listColor = Colors.primary, onClose, onAdd }) => {
  const slideAnim  = useRef(new Animated.Value(SCREEN_H)).current;
  const bgAnim     = useRef(new Animated.Value(0)).current;
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name:     '',
    details:  '',
    quantity: 1,
    category: '',
    priority: 'normal',
  });
  const [errors, setErrors] = useState({});

  // ── Animate sheet in/out ─────────────────────────────────────
  useEffect(() => {
    if (visible) {
      resetForm();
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

  const resetForm = () => {
    setForm({ name: '', details: '', quantity: 1, category: '', priority: 'normal' });
    setErrors({});
  };

  const handleAdd = async () => {
    if (!form.name.trim()) {
      setErrors({ name: 'Item name is required' });
      return;
    }
    setLoading(true);
    const result = await onAdd(form);
    setLoading(false);
    if (result?.success) {
      resetForm();
    }
  };

  const changeQuantity = (delta) => {
    setForm((prev) => ({
      ...prev,
      quantity: Math.max(1, Math.min(99, prev.quantity + delta)),
    }));
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* ── Backdrop ──────────────────────────────────────── */}
      <Animated.View
        style={[
          styles.backdrop,
          { opacity: bgAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] }) },
        ]}
      >
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      {/* ── Sheet ─────────────────────────────────────────── */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.kvWrapper}
        pointerEvents="box-none"
      >
        <Animated.View
          style={[
            styles.sheet,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Drag handle */}
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Add New Item</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sheetContent}
            keyboardShouldPersistTaps="handled"
          >
            {/* Item Name */}
            <Input
              label="Item Name *"
              placeholder="e.g. Whole Milk, 2L"
              value={form.name}
              onChangeText={(v) => {
                setForm({ ...form, name: v });
                if (errors.name) setErrors({});
              }}
              error={errors.name}
              autoCapitalize="sentences"
              maxLength={Config.MAX_ITEM_NAME}
              leftIcon="🏷️"
            />

            {/* Details */}
            <Input
              label="Details (optional)"
              placeholder="Brand, size, notes..."
              value={form.details}
              onChangeText={(v) => setForm({ ...form, details: v })}
              maxLength={Config.MAX_ITEM_DETAILS}
              leftIcon="📝"
            />

            {/* Quantity */}
            <Text style={styles.fieldLabel}>Quantity</Text>
            <View style={styles.quantityRow}>
              <TouchableOpacity
                style={[styles.qtyBtn, { borderColor: listColor }]}
                onPress={() => changeQuantity(-1)}
                activeOpacity={0.7}
              >
                <Text style={[styles.qtyBtnText, { color: listColor }]}>−</Text>
              </TouchableOpacity>

              <View style={styles.qtyDisplay}>
                <Text style={styles.qtyNumber}>{form.quantity}</Text>
              </View>

              <TouchableOpacity
                style={[styles.qtyBtn, { borderColor: listColor }]}
                onPress={() => changeQuantity(1)}
                activeOpacity={0.7}
              >
                <Text style={[styles.qtyBtnText, { color: listColor }]}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Category */}
            <Text style={styles.fieldLabel}>Category (optional)</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryRow}
            >
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.label}
                  onPress={() =>
                    setForm({ ...form, category: form.category === cat.label ? '' : cat.label })
                  }
                  style={[
                    styles.categoryChip,
                    form.category === cat.label && {
                      backgroundColor: listColor + '22',
                      borderColor:     listColor,
                    },
                  ]}
                  activeOpacity={0.7}
                >
                  <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                  <Text
                    style={[
                      styles.categoryLabel,
                      form.category === cat.label && { color: listColor, fontWeight: '700' },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Priority */}
            <Text style={styles.fieldLabel}>Priority</Text>
            <View style={styles.priorityRow}>
              {PRIORITIES.map((p) => (
                <TouchableOpacity
                  key={p.value}
                  onPress={() => setForm({ ...form, priority: p.value })}
                  style={[
                    styles.priorityChip,
                    form.priority === p.value && {
                      backgroundColor: listColor + '18',
                      borderColor:     listColor,
                    },
                  ]}
                  activeOpacity={0.75}
                >
                  <Text style={styles.priorityEmoji}>{p.emoji}</Text>
                  <Text
                    style={[
                      styles.priorityLabel,
                      form.priority === p.value && { color: listColor, fontWeight: '700' },
                    ]}
                  >
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Add Button */}
            <Button
              title="Add to List"
              onPress={handleAdd}
              loading={loading}
              icon="➕"
              style={[styles.addBtn, { backgroundColor: listColor }]}
            />
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  kvWrapper: {
    flex:           1,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius:  28,
    borderTopRightRadius: 28,
    maxHeight:       SCREEN_H * 0.92,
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
    marginBottom:    4,
  },
  sheetHeader: {
    flexDirection:     'row',
    alignItems:        'center',
    justifyContent:    'space-between',
    paddingHorizontal: 20,
    paddingVertical:   14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sheetTitle: {
    fontSize:   18,
    fontWeight: '800',
    color:      Colors.textPrimary,
  },
  closeBtn: {
    width:          34,
    height:         34,
    borderRadius:   10,
    backgroundColor: Colors.surfaceSecond,
    alignItems:     'center',
    justifyContent: 'center',
  },
  closeIcon: {
    fontSize:   14,
    color:      Colors.textSecondary,
    fontWeight: '600',
  },
  sheetContent: {
    padding:    20,
    paddingBottom: 40,
    gap:        4,
  },
  fieldLabel: {
    fontSize:     14,
    fontWeight:   '700',
    color:        Colors.textPrimary,
    marginBottom: 10,
    marginTop:    8,
  },

  // ── Quantity ──────────────────────────────────────────────────
  quantityRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            16,
    marginBottom:   20,
  },
  qtyBtn: {
    width:          46,
    height:         46,
    borderRadius:   14,
    borderWidth:    2,
    alignItems:     'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    fontSize:   24,
    fontWeight: '600',
    lineHeight: 28,
  },
  qtyDisplay: {
    flex:           1,
    height:         46,
    backgroundColor: Colors.surfaceSecond,
    borderRadius:   14,
    alignItems:     'center',
    justifyContent: 'center',
  },
  qtyNumber: {
    fontSize:   20,
    fontWeight: '800',
    color:      Colors.textPrimary,
  },

  // ── Category ──────────────────────────────────────────────────
  categoryRow: {
    gap:           8,
    paddingBottom: 4,
    marginBottom:  16,
  },
  categoryChip: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             6,
    paddingVertical:   8,
    paddingHorizontal: 12,
    borderRadius:    12,
    borderWidth:     1.5,
    borderColor:     Colors.border,
    backgroundColor: Colors.surfaceSecond,
  },
  categoryEmoji: { fontSize: 16 },
  categoryLabel: {
    fontSize:   12,
    color:      Colors.textSecondary,
    fontWeight: '500',
  },

  // ── Priority ──────────────────────────────────────────────────
  priorityRow: {
    flexDirection: 'row',
    gap:           10,
    marginBottom:  24,
  },
  priorityChip: {
    flex:            1,
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'center',
    gap:             6,
    paddingVertical: 12,
    borderRadius:    14,
    borderWidth:     1.5,
    borderColor:     Colors.border,
    backgroundColor: Colors.surfaceSecond,
  },
  priorityEmoji: { fontSize: 16 },
  priorityLabel: {
    fontSize:   13,
    color:      Colors.textSecondary,
    fontWeight: '600',
  },

  // ── Add button ────────────────────────────────────────────────
  addBtn: {
    marginTop: 8,
  },
});

export default AddItemSheet;