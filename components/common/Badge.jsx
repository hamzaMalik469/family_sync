import { View, Text, StyleSheet } from 'react-native';
import Colors from '../../constants/colors';

const Badge = ({
  count     = 0,
  color     = Colors.danger,
  textColor = Colors.textWhite,
  size      = 20,
  style,
}) => {
  if (count <= 0) return null;

  const displayCount = count > 99 ? '99+' : String(count);

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: color,
          minWidth:        size,
          height:          size,
          borderRadius:    size / 2,
        },
        style,
      ]}
    >
      <Text style={[styles.text, { color: textColor, fontSize: size * 0.58 }]}>
        {displayCount}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignItems:      'center',
    justifyContent:  'center',
    paddingHorizontal: 5,
  },
  text: {
    fontWeight: '700',
  },
});

export default Badge;