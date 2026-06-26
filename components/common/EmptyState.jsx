import { View, Text, StyleSheet } from 'react-native';
import Button from './Button';
import Colors from '../../constants/colors';

const EmptyState = ({
  emoji    = '📋',
  title    = 'Nothing here yet',
  message  = '',
  actionLabel,
  onAction,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction && (
        <Button
          title={actionLabel}
          onPress={onAction}
          fullWidth={false}
          style={styles.button}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical:   60,
    gap:            16,
  },
  emoji: {
    fontSize: 64,
  },
  title: {
    fontSize:   20,
    fontWeight: '700',
    color:      Colors.textPrimary,
    textAlign:  'center',
  },
  message: {
    fontSize:   14,
    color:      Colors.textSecondary,
    textAlign:  'center',
    lineHeight: 22,
  },
  button: {
    marginTop: 8,
  },
});

export default EmptyState;