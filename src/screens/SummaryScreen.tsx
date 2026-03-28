import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/MainNavigator';
import { Ionicons } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';
import { useAppStore } from '../store/useAppStore';
import SummaryGrid from '../components/SummaryGrid';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Summary'>;
};

export default function SummaryScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const executionList = useAppStore(state => state.executionList);
  const clearExecutionList = useAppStore(state => state.clearExecutionList);
  const setPhotosStack = useAppStore(state => state.setPhotosStack);
  const photosStack = useAppStore(state => state.photosStack);

  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (executionList.length === 0) return;
    
    setIsDeleting(true);
    try {
      const idsToDelete = executionList.map(a => a.id);
      
      // Native prompt by OS
      const success = await MediaLibrary.deleteAssetsAsync(idsToDelete);
      
      if (success) {
        clearExecutionList();
        
        // Remove purged photos from current active memory/deck list
        const purgedPhotos = photosStack.filter(p => !idsToDelete.includes(p.id));
        setPhotosStack(purgedPhotos);
        
        Alert.alert("Éxito", "Fotos borradas permanentemente.");
        navigation.goBack();
      } else {
        // User cancelled the prompt. No action needed but user feedback
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Ocurrió un error al intentar borrar las fotos.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <View className="flex-1 bg-black" style={{ paddingTop: insets.top }}>
      
      <View className="flex-row items-center justify-between px-6 py-4 border-b border-neutral-800">
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          className="w-10 h-10 bg-neutral-900 rounded-full items-center justify-center"
        >
          <Ionicons name="arrow-back" size={20} color="white" />
        </TouchableOpacity>
        <Text className="text-white font-bold text-lg">Resumen de Borrado</Text>
        <View className="w-10" />
      </View>

      <SummaryGrid />

      <View className="absolute bottom-8 w-full px-6 pointer-events-none">
        <TouchableOpacity 
          onPress={handleDelete}
          disabled={executionList.length === 0 || isDeleting}
          className={`pointer-events-auto py-5 rounded-full flex-row justify-center items-center shadow-2xl ${
            executionList.length === 0 ? 'bg-neutral-900 border border-neutral-800 opacity-90' : 'bg-red-600'
          }`}
        >
          <Ionicons name="trash" size={20} color={executionList.length === 0 ? "#666" : "white"} />
          <Text className={`font-bold text-base ml-2 ${executionList.length === 0 ? "text-neutral-500" : "text-white"}`}>
            Borrar Permanentemente {executionList.length > 0 ? `[${executionList.length}] Fotos` : ''}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
