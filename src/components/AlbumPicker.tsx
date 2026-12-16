import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList, Pressable, StyleSheet } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import { useAppStore } from '../store/useAppStore';
import { Ionicons } from '@expo/vector-icons';

export default function AlbumPicker() {
  const [albums, setAlbums] = useState<MediaLibrary.Album[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const selectedAlbum = useAppStore(state => state.selectedAlbum);
  const setSelectedAlbum = useAppStore(state => state.setSelectedAlbum);

  useEffect(() => {
    async function fetchAlbums() {
      const allAlbums = await MediaLibrary.getAlbumsAsync({ includeSmartAlbums: true });
      const nonEmpty = allAlbums.filter(a => a.assetCount > 0);
      setAlbums(nonEmpty);
    }
    fetchAlbums();
  }, []);

  const selectedAlbumName = selectedAlbum 
    ? albums.find(a => a.id === selectedAlbum)?.title || 'Toda la Galería'
    : 'Toda la Galería';

  return (
    <View className="z-50 px-4 mt-2 mb-4">
      <TouchableOpacity 
        className="flex-row items-center justify-between bg-neutral-800 rounded-full px-5 py-3 border border-neutral-700"
        onPress={() => setIsOpen(true)}
      >
        <Text className="text-white font-semibold text-base">{selectedAlbumName}</Text>
        <Ionicons name="chevron-down" size={20} color="white" />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => setIsOpen(false)}
      >
        <View className="flex-1 justify-center">
          {/* Fondo hermano de la tarjeta (no padre): tocar dentro de la tarjeta ya no cierra el modal */}
          <Pressable
            style={StyleSheet.absoluteFill}
            className="bg-black/80"
            onPress={() => setIsOpen(false)}
            accessibilityLabel="Cerrar selector de álbum"
          />
          <View className="bg-neutral-900 mx-6 rounded-3xl max-h-[70%] overflow-hidden border border-neutral-800">
            <Text className="text-white font-bold text-center py-5 border-b border-neutral-800 text-lg">Seleccionar Álbum</Text>
            <FlatList
              data={[{ id: null, title: 'Toda la Galería', assetCount: 0 } as any, ...albums]}
              keyExtractor={(item, idx) => item.id || `all-${idx}`}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  className={`flex-row justify-between items-center px-6 py-4 border-b border-neutral-800/50 ${(selectedAlbum === item.id) ? 'bg-neutral-800' : ''}`}
                  onPress={() => {
                    setSelectedAlbum(item.id);
                    setIsOpen(false);
                  }}
                >
                  <Text className={`text-base ${selectedAlbum === item.id ? 'text-purple-400 font-bold' : 'text-neutral-200'}`}>{item.title}</Text>
                  {item.id !== null && <Text className="text-neutral-500 text-sm font-medium">{item.assetCount}</Text>}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
