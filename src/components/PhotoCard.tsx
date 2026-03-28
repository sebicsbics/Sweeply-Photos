import React from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import * as MediaLibrary from 'expo-media-library';

type Props = {
  asset: MediaLibrary.Asset;
};

export default function PhotoCard({ asset }: Props) {
  return (
    <View className="flex-1 rounded-3xl overflow-hidden bg-neutral-900 border border-neutral-800 shadow-xl">
      <Image
        source={{ uri: asset.uri }}
        style={{ flex: 1, width: '100%', height: '100%' }}
        contentFit="cover"
        cachePolicy="memory-disk"
      />
    </View>
  );
}
