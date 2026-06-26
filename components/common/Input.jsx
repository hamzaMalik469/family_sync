import { useState } from 'react';
import {
  View, TextInput, Text, TouchableOpacity, StyleSheet,
} from 'react-native';
import Colors from '../../constants/colors';

const Input = ({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  secureTextEntry = false,
  keyboardType    = 'default',
  autoCapitalize  = 'none',
  autoComplete,
  multiline       = false,
  numberOfLines   = 1,
  maxLength,
  editable        = true,
  leftIcon,
  rightIcon,
  onRightIconPress,
  style,
  inputStyle,
}) => {
  const [isFocused, setIsFocused]     = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = secureTextEntry;

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View
        style={[
          styles.inputWrapper,
          isFocused && styles.inputFocused,
          error     && styles.inputError,
          !editable && styles.inputDisabled,
          multiline && styles.inputMultiline,
        ]}
      >
        {leftIcon && (
          <Text style={styles.leftIcon}>{leftIcon}</Text>
        )}

        <TextInput
          style={[styles.input, inputStyle]}
          placeholder={placeholder}
          placeholderTextColor={Colors.textMuted}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={isPassword && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          multiline={multiline}
          numberOfLines={numberOfLines}
          maxLength={maxLength}
          editable={editable}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />

        {isPassword && (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.rightIconBtn}
          >
            <Text style={styles.eyeIcon}>
              {showPassword ? '🙈' : '👁️'}
            </Text>
          </TouchableOpacity>
        )}

        {rightIcon && !isPassword && (
          <TouchableOpacity
            onPress={onRightIconPress}
            style={styles.rightIconBtn}
          >
            <Text style={styles.rightIcon}>{rightIcon}</Text>
          </TouchableOpacity>
        )}
      </View>

      {error && <Text style={styles.errorText}>⚠️  {error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize:     14,
    fontWeight:   '600',
    color:        Colors.textPrimary,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection:    'row',
    alignItems:       'center',
    backgroundColor:  Colors.surfaceSecond,
    borderRadius:     12,
    borderWidth:      1.5,
    borderColor:      Colors.border,
    paddingHorizontal:14,
    minHeight:        52,
  },
  inputFocused: {
    borderColor:     Colors.primary,
    backgroundColor: Colors.surface,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  inputDisabled: {
    opacity: 0.6,
  },
  inputMultiline: {
    alignItems:  'flex-start',
    paddingTop:  12,
    minHeight:   100,
  },
  input: {
    flex:      1,
    fontSize:  15,
    color:     Colors.textPrimary,
    paddingVertical: 0,
  },
  leftIcon: {
    fontSize:    20,
    marginRight: 10,
  },
  rightIconBtn: {
    padding: 4,
  },
  rightIcon: {
    fontSize: 20,
  },
  eyeIcon: {
    fontSize: 18,
  },
  errorText: {
    fontSize:   12,
    color:      Colors.danger,
    marginTop:  6,
    marginLeft: 4,
  },
});

export default Input;