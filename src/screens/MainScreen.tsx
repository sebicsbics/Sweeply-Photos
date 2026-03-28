import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/MainNavigator';
import * as MediaLibrary from 'expo-media-library';
import { useAppStore } from '../store/useAppStore';

import AlbumPicker from '../components/AlbumPicker';
import SwipeDeck from '../components/SwipeDeck';
import ActionButtons from '../components/ActionButtons';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Main'>;
};

export default function MainScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [permissionResponse, requestPermission] = MediaLibrary.usePermissions({
    granularPermissions: ['photo', 'video']
  });
  
  const { 
    selectedAlbum, 
    photosStack, 
    setPhotosStack, 
    appendPhotosToStack, 
    swipeLeft, 
    swipeRight, 
    undoLastAction, 
    undoStack 
  } = useAppStore();

  const [lastCursor, setLastCursor] = useState<string | undefined>();
  const [hasNextPage, setHasNextPage] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPhotos = useCallback(async (isInitial = false) => {
    if (!permissionResponse?.granted || isLoading || (!hasNextPage && !isInitial)) return;
    
    setIsLoading(true);
    try {
      const options: MediaLibrary.AssetsOptions = {
        first: 20,
        mediaType: 'photo',
        sortBy: [MediaLibrary.SortBy.creationTime],
      };
      
      if (selectedAlbum) {
        options.album = selectedAlbum;
      }
      
      if (!isInitial && lastCursor) {
        options.after = lastCursor;
      }

      const pagedInfo = await MediaLibrary.getAssetsAsync(options);
      
      if (isInitial) {
        setPhotosStack(pagedInfo.assets);
      } else {
        appendPhotosToStack(pagedInfo.assets);
      }
      
      setLastCursor(pagedInfo.endCursor);
      setHasNextPage(pagedInfo.hasNextPage);
      
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [permissionResponse, selectedAlbum, lastCursor, hasNextPage, isLoading]);

  useEffect(() => {
    if (permissionResponse && !permissionResponse.granted && permissionResponse.canAskAgain) {
      requestPermission();
    }
  }, [permissionResponse]);

  useEffect(() => {
    if (permissionResponse?.granted) {
      setLastCursor(undefined);
      setHasNextPage(true);
      fetchPhotos(true);
    }
  }, [selectedAlbum, permissionResponse]);

  const handleIndexChanged = () => {
    const remaining = photosStack.length - 1; // Ya que se sacó 1 elemento
    if (remaining <= 10 && hasNextPage && !isLoading) {
      fetchPhotos(false);
    }
  };

  if (!permissionResponse?.granted) {
    return (
      <View className="flex-1 bg-black justify-center items-center" style={{ paddingTop: insets.top }}>
        <Text className="text-white text-center mx-10">Requerimos permisos de almacenamiento para ayudarte a limpiar tu galería. Por favor aprovéchalos.</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black" style={{ paddingTop: insets.top }}>
      <AlbumPicker />
      
      <SwipeDeck 
        assets={photosStack}
        onSwipeLeft={swipeLeft}
        onSwipeRight={swipeRight}
        onIndexChanged={handleIndexChanged}
      />

      <ActionButtons 
        onSwipeLeft={() => {
          if (photosStack.length > 0) {
            swipeLeft(photosStack[0]);
            handleIndexChanged();
          }
        }}
        onSwipeRight={() => {
          if (photosStack.length > 0) {
            swipeRight(photosStack[0]);
            handleIndexChanged();
          }
        }}
        onUndo={undoLastAction}
        undoDisabled={undoStack.length === 0}
      />
    </View>
  );
}
