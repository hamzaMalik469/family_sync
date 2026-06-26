import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Colors from '../../constants/colors';
import Avatar from '../common/Avatar';

const MemberStrip = ({ members = [], listMemberIds = [], style }) => {
  // Filter members who are in this list
  const listMembers = listMemberIds.length > 0
    ? members.filter((m) => listMemberIds.includes(m.userId))
    : members;

  if (listMembers.length === 0) return null;

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>Members</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {listMembers.map((member) => (
          <View key={member.$id} style={styles.memberItem}>
            <Avatar
              name={member.name}
              color={member.avatarColor}
              avatarUrl={member.avatarUrl}
              size={32}
              showOnline
              isOnline={member.isOnline}
            />
            <Text style={styles.memberName} numberOfLines={1}>
              {member.name.split(' ')[0]}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           10,
    marginBottom:  8,
  },
  label: {
    fontSize:   11,
    fontWeight: '700',
    color:      Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    minWidth:   55,
  },
  row: {
    flexDirection: 'row',
    gap:           10,
    alignItems:    'center',
  },
  memberItem: {
    alignItems: 'center',
    gap:        4,
    width:      40,
  },
  memberName: {
    fontSize:  10,
    color:     Colors.textMuted,
    fontWeight:'600',
    textAlign: 'center',
  },
});

export default MemberStrip;