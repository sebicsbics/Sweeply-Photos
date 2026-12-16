import React from 'react';
import { View, Modal, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import type { Asset } from 'expo-media-library';

type Props = {
  asset: Asset | null;
  onClose: () => void;
};

export default function ImagePreviewModal({ asset, onClose }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={!!asset}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black">
        {asset && (
          <Image
            source={{ uri: asset.uri }}
            style={{ flex: 1 }}
            contentFit="contain"
            cachePolicy="memory-disk"
          />
        )}

        <TouchableOpacity
          onPress={onClose}
          accessibilityLabel="Cerrar"
          style={{ top: insets.top + 12 }}
          className="absolute right-6 w-12 h-12 bg-neutral-800 rounded-full items-center justify-center border border-neutral-700"
        >
          <Ionicons name="close" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </Modal>
  );
}
