import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, View } from 'react-native';
import Colors from '../../constants/colors';

const Button = ({
  title,
  onPress,
  variant   = 'primary',   // primary | secondary | danger | ghost
  size      = 'medium',    // small | medium | large
  loading   = false,
  disabled  = false,
  icon      = null,
  fullWidth = true,
  style,
}) => {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[
        styles.base,
        styles[variant],
        styles[size],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? Colors.textWhite : Colors.primary}
          size="small"
        />
      ) : (
        <View style={styles.inner}>
          {icon && <Text style={styles.icon}>{icon}</Text>}
          <Text style={[styles.text, styles[`${variant}Text`], styles[`${size}Text`]]}>
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius:   14,
    alignItems:     'center',
    justifyContent: 'center',
    flexDirection:  'row',
  },
  inner: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            8,
  },
  icon: {
    fontSize: 18,
  },
  // Variants
  primary: {
    backgroundColor: Colors.primary,
  },
  secondary: {
    backgroundColor: Colors.primaryLight,
    borderWidth:     1,
    borderColor:     Colors.primary,
  },
  danger: {
    backgroundColor: Colors.danger,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth:     1,
    borderColor:     Colors.border,
  },
  // Sizes
  small: {
    paddingVertical:   10,
    paddingHorizontal: 16,
  },
  medium: {
    paddingVertical:   14,
    paddingHorizontal: 20,
  },
  large: {
    paddingVertical:   18,
    paddingHorizontal: 28,
  },
  // Width
  fullWidth: {
    width: '100%',
  },
  // Disabled
  disabled: {
    opacity: 0.55,
  },
  // Text styles
  text: {
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  primaryText: {
    color: Colors.textWhite,
  },
  secondaryText: {
    color: Colors.primary,
  },
  dangerText: {
    color: Colors.textWhite,
  },
  ghostText: {
    color: Colors.textPrimary,
  },
  smallText: {
    fontSize: 13,
  },
  mediumText: {
    fontSize: 15,
  },
  largeText: {
    fontSize: 17,
  },
});

export default Button;