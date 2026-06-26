import { View, Text, Image, StyleSheet } from 'react-native';
import Colors from '../../constants/colors';

const Avatar = ({
  name        = '',
  color       = Colors.primary,
  avatarUrl   = null,
  size        = 40,
  showOnline  = false,
  isOnline    = false,
  style,
}) => {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const fontSize = size * 0.36;

  return (
    <View style={[styles.wrapper, style]}>
      {avatarUrl ? (
        <Image
          source={{ uri: avatarUrl }}
          style={[
            styles.image,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
        />
      ) : (
        <View
          style={[
            styles.placeholder,
            {
              width:        size,
              height:       size,
              borderRadius: size / 2,
              backgroundColor: color,
            },
          ]}
        >
          <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
        </View>
      )}

      {showOnline && (
        <View
          style={[
            styles.onlineDot,
            {
              backgroundColor: isOnline ? Colors.success : Colors.textMuted,
              width:  size * 0.28,
              height: size * 0.28,
              borderRadius: size * 0.14,
            },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  image: {
    resizeMode: 'cover',
  },
  placeholder: {
    alignItems:     'center',
    justifyContent: 'center',
  },
  initials: {
    color:      Colors.textWhite,
    fontWeight: '700',
  },
  onlineDot: {
    position:    'absolute',
    bottom:      0,
    right:       0,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
});

export default Avatar;