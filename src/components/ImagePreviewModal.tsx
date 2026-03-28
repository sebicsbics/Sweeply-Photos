import React from 'react';
import { View, Modal, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';

type Props = {
  asset: MediaLibrary.Asset | null;
  onClose: () => void;
};

export default function ImagePreviewModal({ asset, onClose }: Props) {
  return (
    <Modal visible={!!asset} transparent animationType="fade">
      <View className="flex-1 bg-black">
        <TouchableOpacity 
          onPress={onClose}
          className="absolute top-12 right-6 z-50 w-12 h-12 bg-neutral-800 rounded-full items-center justify-center border border-neutral-700 shadow-xl"
        >
          <Ionicons name="close" size={24} color="white" />
        </TouchableOpacity>
        
        {asset && (
          <Image
            source={{ uri: asset.uri }}
            style={{ flex: 1, width: '100%', height: '100%' }}
            contentFit="contain"
            cachePolicy="memory-disk"
          />
        )}
      </View>
    </Modal>
  );
}
