import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as MediaLibrary from 'expo-media-library';
import { useAppStore } from '../store/useAppStore';

import AlbumPicker from '../components/AlbumPicker';
import SwipeDeck, { type SwipeDeckHandle } from '../components/SwipeDeck';
import ActionButtons from '../components/ActionButtons';

export default function MainScreen() {
  const insets = useSafeAreaInsets();
  const deckRef = useRef<SwipeDeckHandle>(null);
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

  // Control de paginación en refs: los callbacks de swipe se ejecutan tras la animación y un estado
  // capturado en su closure estaría desfasado (doble fetch, mismo cursor dos veces).
  const cursorRef = useRef<string | undefined>(undefined);
  const hasNextPageRef = useRef(true);
  const loadingRef = useRef(false);
  const requestIdRef = useRef(0);
  const [isLoading, setIsLoading] = useState(false); // solo para el spinner

  const fetchPhotos = useCallback(async (isInitial = false) => {
    if (!permissionResponse?.granted) return;
    // Una carga inicial (cambio de álbum) nunca se bloquea por una paginación en curso
    if (!isInitial && (loadingRef.current || !hasNextPageRef.current)) return;

    if (isInitial) {
      cursorRef.current = undefined;
      hasNextPageRef.current = true;
    }
    const requestId = ++requestIdRef.current;
    loadingRef.current = true;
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

      if (!isInitial && cursorRef.current) {
        options.after = cursorRef.current;
      }

      const pagedInfo = await MediaLibrary.getAssetsAsync(options);
      // Llegó tarde: mientras cargaba se pidió otro álbum. Sus fotos no deben entrar en el mazo nuevo.
      if (requestId !== requestIdRef.current) return;

      if (isInitial) {
        setPhotosStack(pagedInfo.assets);
      } else {
        appendPhotosToStack(pagedInfo.assets);
      }

      cursorRef.current = pagedInfo.endCursor;
      hasNextPageRef.current = pagedInfo.hasNextPage;
    } catch (error) {
      console.error(error);
    } finally {
      if (requestId === requestIdRef.current) {
        loadingRef.current = false;
        setIsLoading(false);
      }
    }
  }, [permissionResponse, selectedAlbum]);

  useEffect(() => {
    if (permissionResponse && !permissionResponse.granted && permissionResponse.canAskAgain) {
      requestPermission();
    }
  }, [permissionResponse]);

  useEffect(() => {
    if (permissionResponse?.granted) {
      fetchPhotos(true);
    }
  }, [selectedAlbum, permissionResponse]);

  const handleIndexChanged = () => {
    // Se lee del store y de refs: este callback corre tras la animación, con un closure de un render anterior
    if (useAppStore.getState().photosStack.length <= 10) {
      fetchPhotos(false);
    }
  };

  // Mientras se resuelve el permiso no se muestra nada: evita el parpadeo del aviso en cada arranque
  if (!permissionResponse) {
    return <View className="flex-1 bg-black" />;
  }

  if (!permissionResponse.granted) {
    const canAsk = permissionResponse.canAskAgain;
    return (
      <View className="flex-1 bg-black justify-center items-center px-10" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <Text className="text-white text-center mb-6">
          Necesitamos acceso a tus fotos para ayudarte a limpiar tu galería.
        </Text>
        <TouchableOpacity
          onPress={() => (canAsk ? requestPermission() : Linking.openSettings())}
          className="bg-purple-600 py-3 px-6 rounded-full"
        >
          <Text className="text-white font-bold">{canAsk ? 'Conceder acceso' : 'Abrir ajustes'}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <AlbumPicker />

      {photosStack.length === 0 && isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator color="#A855F7" />
        </View>
      ) : (
        <SwipeDeck
          ref={deckRef}
          assets={photosStack}
          onSwipeLeft={(asset) => {
            swipeLeft(asset);
            handleIndexChanged();
          }}
          onSwipeRight={(asset) => {
            swipeRight(asset);
            handleIndexChanged();
          }}
        />
      )}

      <ActionButtons
        onSwipeLeft={() => deckRef.current?.swipe('left')}
        onSwipeRight={() => deckRef.current?.swipe('right')}
        onUndo={undoLastAction}
        undoDisabled={undoStack.length === 0}
      />
    </View>
  );
}
