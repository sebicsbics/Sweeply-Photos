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
  const markDeleted = useAppStore(state => state.markDeleted);

  const [isDeleting, setIsDeleting] = useState(false);
  const count = executionList.length;

  const handleDelete = async () => {
    if (executionList.length === 0) return;
    
    setIsDeleting(true);
    try {
      const idsToDelete = executionList.map(a => a.id);
      
      // Native prompt by OS
      const success = await MediaLibrary.deleteAssetsAsync(idsToDelete);
      
      if (success) {
        markDeleted(idsToDelete);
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

      {/* En el flujo (no absolute): así nunca tapa la última fila del grid ni queda bajo la barra de navegación */}
      <View className="px-6 pt-3 border-t border-neutral-900" style={{ paddingBottom: insets.bottom + 12 }}>
        <TouchableOpacity
          onPress={handleDelete}
          disabled={count === 0 || isDeleting}
          className={`py-5 rounded-full flex-row justify-center items-center ${
            count === 0 ? 'bg-neutral-900 border border-neutral-800' : 'bg-red-600'
          } ${isDeleting ? 'opacity-60' : ''}`}
        >
          <Ionicons name="trash" size={20} color={count === 0 ? "#666" : "white"} />
          <Text className={`font-bold text-base ml-2 ${count === 0 ? "text-neutral-500" : "text-white"}`}>
            Borrar permanentemente{count > 0 ? ` ${count} ${count === 1 ? 'foto' : 'fotos'}` : ''}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
