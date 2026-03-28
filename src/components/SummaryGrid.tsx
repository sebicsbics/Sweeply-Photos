import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';
import { useAppStore } from '../store/useAppStore';
import ImagePreviewModal from './ImagePreviewModal';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 3;
const SPACING = 2;
const ITEM_SIZE = (width - SPACING * (COLUMN_COUNT - 1)) / COLUMN_COUNT;

export default function SummaryGrid() {
  const executionList = useAppStore(state => state.executionList);
  const removeFromExecutionList = useAppStore(state => state.removeFromExecutionList);
  const [previewAsset, setPreviewAsset] = useState<MediaLibrary.Asset | null>(null);

  if (executionList.length === 0) {
    return (
      <View className="flex-1 bg-black justify-center items-center">
        <Text className="text-neutral-500 font-medium">No hay fotos seleccionadas para borrar.</Text>
      </View>
    );
  }

  const renderItem = ({ item }: { item: MediaLibrary.Asset }) => (
    <TouchableOpacity 
      activeOpacity={0.8}
      onPress={() => setPreviewAsset(item)}
      className="relative mb-[2px]"
      style={{ width: ITEM_SIZE, height: ITEM_SIZE }}
    >
      <Image
        source={{ uri: item.uri }}
        style={{ flex: 1, width: '100%', height: '100%' }}
        contentFit="cover"
        cachePolicy="memory-disk"
      />
      <TouchableOpacity 
        activeOpacity={0.7}
        onPress={(e) => {
          e.stopPropagation();
          removeFromExecutionList(item.id);
        }}
        className="absolute top-2 right-2 bg-neutral-900/90 rounded-full w-8 h-8 items-center justify-center border border-neutral-700 shadow-md"
      >
        <Ionicons name="bookmark" size={16} color="#22C55E" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-black">
      <FlashList
        data={executionList}
        renderItem={renderItem}
        numColumns={COLUMN_COUNT}
      />
      
      <ImagePreviewModal 
        asset={previewAsset} 
        onClose={() => setPreviewAsset(null)} 
      />
    </View>
  );
}
