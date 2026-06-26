import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics     from 'expo-haptics';
import { useColors }    from '../../context/ThemeContext';

const ImagePickerComponent = ({
  currentUrl,
  name       = '',
  avatarColor = '#4A90E2',
  size        = 90,
  onImageSelected,
  loading    = false,
}) => {
  const colors   = useColors();
  const [imgUri, setImgUri] = useState(null);

  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const pickImage = async () => {
    Haptics.selectionAsync();

    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please allow access to your photo library to set a profile photo.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Profile Photo',
      'Choose how to add your photo',
      [
        {
          text: '📷 Take Photo',
          onPress: takePhoto,
        },
        {
          text: '🖼️ Choose from Library',
          onPress: chooseFromLibrary,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera permission is required');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect:        [1, 1],
      quality:       0.7,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setImgUri(uri);
      onImageSelected?.(uri);
    }
  };

  const chooseFromLibrary = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect:        [1, 1],
      quality:       0.7,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setImgUri(uri);
      onImageSelected?.(uri);
    }
  };

  const displayUri = imgUri || currentUrl;
  const fontSize   = size * 0.36;

  return (
    <TouchableOpacity
      onPress={pickImage}
      activeOpacity={0.8}
      style={[styles.container, { width: size, height: size }]}
    >
      {/* Avatar / Image */}
      {displayUri ? (
        <Image
          source={{ uri: displayUri }}
          style={[
            styles.image,
            {
              width:        size,
              height:       size,
              borderRadius: size / 2,
              borderWidth:  3,
              borderColor:  colors.primary,
            },
          ]}
        />
      ) : (
        <View
          style={[
            styles.placeholder,
            {
              width:           size,
              height:          size,
              borderRadius:    size / 2,
              backgroundColor: avatarColor,
            },
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
          )}
        </View>
      )}

      {/* Camera overlay */}
      <View
        style={[
          styles.cameraOverlay,
          {
            width:           size * 0.34,
            height:          size * 0.34,
            borderRadius:    size * 0.17,
            backgroundColor: colors.primary,
            bottom:          2,
            right:           2,
          },
        ]}
      >
        <Text style={[styles.cameraIcon, { fontSize: size * 0.16 }]}>📷</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position:       'relative',
    alignSelf:      'center',
    alignItems:     'center',
    justifyContent: 'center',
  },
  image: {
    resizeMode: 'cover',
  },
  placeholder: {
    alignItems:     'center',
    justifyContent: 'center',
  },
  initials: {
    color:      '#FFFFFF',
    fontWeight: '700',
  },
  cameraOverlay: {
    position:       'absolute',
    alignItems:     'center',
    justifyContent: 'center',
    borderWidth:    2,
    borderColor:    '#FFFFFF',
  },
  cameraIcon: {
    textAlign: 'center',
  },
});

export default ImagePickerComponent;