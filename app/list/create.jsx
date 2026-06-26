import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore }   from '../../store/authStore';
import { useFamilyStore } from '../../store/familyStore';
import { useListStore }   from '../../store/listStore';
import { createList }     from '../../services/listService';
import Colors   from '../../constants/colors';
import Button   from '../../components/common/Button';
import Input    from '../../components/common/Input';
import Toast    from '../../components/common/Toast';
import ScreenHeader from '../../components/common/ScreenHeader';

const LIST_ICONS  = ['🛒','🏠','💊','📚','🐾','🔧','🎉','✈️','🌿','🎮','👕','🍽️','🏋️','💼','🎨'];
const LIST_COLORS = ['#4A90E2','#5CB85C','#F5A623','#E74C3C','#9B59B6','#1ABC9C','#E67E22','#34495E'];

export default function CreateList() {
  const router = useRouter();
  const { user }    = useAuthStore();
  const { members } = useFamilyStore();
  const { addList } = useListStore();

  const familyId = user?.prefs?.familyId;

  const [form, setForm] = useState({
    name:          '',
    icon:          '🛒',
    color:         '#4A90E2',
    addPermission: 'everyone',
    memberIds:     [],
  });
  const [loading, setLoading] = useState(false);
  const [toast, setToast]     = useState({ visible: false, message: '', type: 'error' });

  const showToast = (message, type = 'error') =>
    setToast({ visible: true, message, type });

  const toggleMember = (userId) => {
    setForm((prev) => ({
      ...prev,
      memberIds: prev.memberIds.includes(userId)
        ? prev.memberIds.filter((id) => id !== userId)
        : [...prev.memberIds, userId],
    }));
  };

  const handleCreate = async () => {
    if (!form.name.trim()) {
      showToast('Please enter a list name'); return;
    }
    setLoading(true);
    try {
      const newList = await createList({
        familyId,
        name:          form.name,
        icon:          form.icon,
        color:         form.color,
        memberIds:     form.memberIds,
        addPermission: form.addPermission,
        currentUser:   user,
      });
      addList(newList);
      router.replace(`/list/${newList.$id}`);
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Create New List" showBack />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Name */}
          <Input
            label="List Name *"
            placeholder="e.g. Weekly Groceries"
            value={form.name}
            onChangeText={(v) => setForm({ ...form, name: v })}
            autoCapitalize="words"
            maxLength={50}
          />

          {/* Icon Picker */}
          <Text style={styles.sectionLabel}>Choose an Icon</Text>
          <View style={styles.iconGrid}>
            {LIST_ICONS.map((icon) => (
              <TouchableOpacity
                key={icon}
                onPress={() => setForm({ ...form, icon })}
                style={[
                  styles.iconOption,
                  form.icon === icon && styles.iconOptionActive,
                ]}
                activeOpacity={0.7}
              >
                <Text style={styles.iconEmoji}>{icon}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Color Picker */}
          <Text style={styles.sectionLabel}>List Color</Text>
          <View style={styles.colorRow}>
            {LIST_COLORS.map((color) => (
              <TouchableOpacity
                key={color}
                onPress={() => setForm({ ...form, color })}
                style={[
                  styles.colorDot,
                  { backgroundColor: color },
                  form.color === color && styles.colorDotActive,
                ]}
                activeOpacity={0.8}
              >
                {form.color === color && (
                  <Text style={styles.colorCheck}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Members */}
          <Text style={styles.sectionLabel}>Add Members</Text>
          <View style={styles.membersGrid}>
            {members
              .filter((m) => m.userId !== user?.$id)
              .map((member) => {
                const selected = form.memberIds.includes(member.userId);
                return (
                  <TouchableOpacity
                    key={member.$id}
                    onPress={() => toggleMember(member.userId)}
                    style={[
                      styles.memberChip,
                      selected && styles.memberChipActive,
                    ]}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.memberDot,
                        { backgroundColor: member.avatarColor },
                      ]}
                    >
                      <Text style={styles.memberDotText}>
                        {member.name[0].toUpperCase()}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.memberChipText,
                        selected && styles.memberChipTextActive,
                      ]}
                    >
                      {member.name.split(' ')[0]}
                    </Text>
                    {selected && <Text style={styles.memberCheck}>✓</Text>}
                  </TouchableOpacity>
                );
              })}
          </View>

          {/* Permissions */}
          <Text style={styles.sectionLabel}>Who can add items?</Text>
          <View style={styles.permRow}>
            {[
              { label: 'Everyone',    value: 'everyone',   emoji: '👥' },
              { label: 'Only Me',     value: 'admin_only', emoji: '🔒' },
            ].map((opt) => (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setForm({ ...form, addPermission: opt.value })}
                style={[
                  styles.permOption,
                  form.addPermission === opt.value && styles.permOptionActive,
                ]}
                activeOpacity={0.75}
              >
                <Text style={styles.permEmoji}>{opt.emoji}</Text>
                <Text
                  style={[
                    styles.permText,
                    form.addPermission === opt.value && styles.permTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button
            title="Create List"
            onPress={handleCreate}
            loading={loading}
            icon={form.icon}
            style={styles.createBtn}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast({ ...toast, visible: false })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: Colors.background },
  flex:         { flex: 1 },
  scroll:       { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 16 },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12, marginTop: 8 },
  iconGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  iconOption:   {
    width:           50, height: 50, borderRadius: 14,
    backgroundColor: Colors.surfaceSecond,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'transparent',
  },
  iconOptionActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  iconEmoji:        { fontSize: 26 },
  colorRow:         { flexDirection: 'row', gap: 12, marginBottom: 20 },
  colorDot: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'transparent',
  },
  colorDotActive: { borderColor: Colors.textPrimary, borderWidth: 3 },
  colorCheck: { fontSize: 16, color: Colors.textWhite, fontWeight: '800' },
  membersGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  memberChip: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surfaceSecond,
  },
  memberChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  memberDot: {
    width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  memberDotText:       { fontSize: 12, fontWeight: '700', color: Colors.textWhite },
  memberChipText:      { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  memberChipTextActive:{ color: Colors.primary },
  memberCheck:         { fontSize: 14, color: Colors.primary, fontWeight: '700' },
  permRow:             { flexDirection: 'row', gap: 12, marginBottom: 24 },
  permOption: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 14, paddingHorizontal: 14, borderRadius: 14,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surfaceSecond,
  },
  permOptionActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  permEmoji:        { fontSize: 20 },
  permText:         { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  permTextActive:   { color: Colors.primary },
  createBtn:        { marginTop: 8 },
});