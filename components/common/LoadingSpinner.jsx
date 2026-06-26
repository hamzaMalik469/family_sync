import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import Colors from '../../constants/colors';

const LoadingSpinner = ({
  message   = '',
  fullScreen = false,
  size      = 'large',
  color     = Colors.primary,
}) => {
  return (
    <View style={[styles.container, fullScreen && styles.fullScreen]}>
      <ActivityIndicator size={size} color={color} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems:     'center',
    justifyContent: 'center',
    padding:        20,
    gap:            12,
  },
  fullScreen: {
    flex: 1,
  },
  message: {
    fontSize:  14,
    color:     Colors.textSecondary,
    textAlign: 'center',
  },
});

export default LoadingSpinner;