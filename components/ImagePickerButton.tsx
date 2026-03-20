// ============================================================
// ForkIt  ImagePickerButton
// Full-width 4:3 card, dashed border when empty, tap for camera/library
// ============================================================
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';
import { apiFetch } from '@/lib/api';
import { supabase } from '@/lib/supabase';

const SCREEN_W = Dimensions.get('window').width - Spacing.md * 2;

interface Props {
  imageUrl: string | null;
  onImageUploaded: (url: string) => void;
}

export default function ImagePickerButton({ imageUrl, onImageUploaded }: Props) {
  const [uploading, setUploading] = useState(false);
  const [progress] = useState(new Animated.Value(0));

  async function pickImage(source: 'camera' | 'library') {
    const opts: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    };

    let result: ImagePicker.ImagePickerResult;
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Camera access is required.');
        return;
      }
      result = await ImagePicker.launchCameraAsync(opts);
    } else {
      result = await ImagePicker.launchImageLibraryAsync(opts);
    }

    if (result.canceled || !result.assets?.[0]) return;
    await uploadImage(result.assets[0]);
  }

  async function uploadImage(asset: ImagePicker.ImagePickerAsset) {
    setUploading(true);
    progress.setValue(0);

    // Animate fake progress
    Animated.timing(progress, {
      toValue: 0.7,
      duration: 2000,
      useNativeDriver: false,
    }).start();

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) throw new Error('Not authenticated');

      const formData = new FormData();
      const filename = asset.uri.split('/').pop() ?? 'photo.jpg';
      const ext = filename.split('.').pop()?.toLowerCase() ?? 'jpg';
      const mimeType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';

      formData.append('file', {
        uri: asset.uri,
        name: filename,
        type: mimeType,
      } as unknown as Blob);

      const API_BASE = process.env.EXPO_PUBLIC_API_BASE ?? 'https://forkit-ashy.vercel.app';
      const res = await fetch(`${API_BASE}/api/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? 'Upload failed');
      }

      const { url } = await res.json();

      Animated.timing(progress, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start(() => {
        onImageUploaded(url);
        setUploading(false);
      });
    } catch (e: unknown) {
      setUploading(false);
      Alert.alert('Upload failed', e instanceof Error ? e.message : 'Try again');
    }
  }

  function showActionSheet() {
    Alert.alert('Add Photo', undefined, [
      { text: 'Take Photo', onPress: () => pickImage('camera') },
      { text: 'Choose from Library', onPress: () => pickImage('library') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <TouchableOpacity
      onPress={showActionSheet}
      activeOpacity={0.8}
      style={styles.wrapper}
      disabled={uploading}
    >
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.preview}
          contentFit="cover"
          transition={300}
        />
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}></Text>
          <Text style={styles.emptyText}>Tap to add a photo</Text>
        </View>
      )}

      {uploading && (
        <View style={styles.progressOverlay}>
          <Text style={styles.uploadingText}>Uploading</Text>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: SCREEN_W,
    aspectRatio: 4 / 3,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Colors.bg2,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    alignSelf: 'center',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyIcon: { fontSize: 42 },
  emptyText: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: Colors.muted },
  preview: { width: '100%', height: '100%' },
  progressOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,13,10,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  uploadingText: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: Colors.cream },
  progressTrack: {
    width: '60%',
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.bg3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.fire,
    borderRadius: 2,
  },
});