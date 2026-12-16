import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import type { Asset } from 'expo-media-library';
import { useAppStore } from '../store/useAppStore';
import ImagePreviewModal from './ImagePreviewModal';

const COLUMN_COUNT = 3;

export default function SummaryGrid() {
  const executionList = useAppStore(state => state.executionList);
  const removeFromExecutionList = useAppStore(state => state.removeFromExecutionList);
  const [previewAsset, setPreviewAsset] = useState<Asset | null>(null);

  if (executionList.length === 0) {
    return (
      <View className="flex-1 bg-black justify-center items-center">
        <Text className="text-neutral-500 font-medium">No hay fotos seleccionadas para borrar.</Text>
      </View>
    );
  }

  // La celda la dimensiona FlashList (ancho / columnas); aspectRatio + margin da huecos uniformes
  const renderItem = ({ item }: { item: Asset }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => setPreviewAsset(item)}
      style={{ aspectRatio: 1, margin: 1 }}
    >
      <Image
        source={{ uri: item.uri }}
        style={{ flex: 1 }}
        contentFit="cover"
        cachePolicy="memory-disk"
      />
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => removeFromExecutionList(item.id)}
        accessibilityLabel="Conservar esta foto"
        hitSlop={8}
        className="absolute top-2 right-2 bg-neutral-900/90 rounded-full w-8 h-8 items-center justify-center border border-neutral-700"
      >
        <Ionicons name="arrow-undo" size={16} color="#22C55E" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-black">
      <FlashList
        data={executionList}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        numColumns={COLUMN_COUNT}
      />

      <ImagePreviewModal
        asset={previewAsset}
        onClose={() => setPreviewAsset(null)}
      />
    </View>
  );
}
