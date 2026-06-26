import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Colors from '../../constants/colors';

const ScreenHeader = ({
  title,
  subtitle,
  showBack   = false,
  rightIcon,
  onRightPress,
  style,
}) => {
  const router = useRouter();

  return (
    <View style={[styles.container, style]}>
      <View style={styles.left}>
        {showBack && (
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            activeOpacity={0.7}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.center}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        {subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
        )}
      </View>

      <View style={styles.right}>
        {rightIcon && (
          <TouchableOpacity
            onPress={onRightPress}
            style={styles.rightBtn}
            activeOpacity={0.7}
          >
            <Text style={styles.rightIcon}>{rightIcon}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection:    'row',
    alignItems:       'center',
    paddingHorizontal: 20,
    paddingVertical:  14,
    backgroundColor:  Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  left: {
    width:          44,
    alignItems:     'flex-start',
  },
  center: {
    flex:           1,
    alignItems:     'center',
  },
  right: {
    width:          44,
    alignItems:     'flex-end',
  },
  backBtn: {
    padding: 4,
  },
  backIcon: {
    fontSize:   22,
    color:      Colors.primary,
    fontWeight: '600',
  },
  title: {
    fontSize:   17,
    fontWeight: '700',
    color:      Colors.textPrimary,
  },
  subtitle: {
    fontSize:   12,
    color:      Colors.textSecondary,
    marginTop:  2,
  },
  rightBtn: {
    padding: 4,
  },
  rightIcon: {
    fontSize: 22,
  },
});

export default ScreenHeader;