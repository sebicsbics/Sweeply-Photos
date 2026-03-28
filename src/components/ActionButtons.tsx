import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/MainNavigator';
import { useNavigation } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';

type Props = {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onUndo: () => void;
  undoDisabled: boolean;
};

export default function ActionButtons({ onSwipeLeft, onSwipeRight, onUndo, undoDisabled }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const executionList = useAppStore(state => state.executionList);

  return (
    <View className="absolute bottom-6 w-full px-6 flex-col items-center">
      <View className="flex-row justify-center items-center w-full gap-x-6 mb-6">
        <TouchableOpacity 
          onPress={onSwipeLeft}
          className="w-16 h-16 rounded-full bg-neutral-900 items-center justify-center border border-neutral-800 shadow-xl"
        >
          <Ionicons name="close" size={32} color="#EF4444" />
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={onUndo}
          disabled={undoDisabled}
          className={`w-14 h-14 rounded-full bg-neutral-900 items-center justify-center border border-neutral-800 shadow-xl ${undoDisabled ? 'opacity-40' : 'opacity-100'}`}
        >
          <Ionicons name="arrow-undo" size={24} color="#A855F7" />
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={onSwipeRight}
          className="w-16 h-16 rounded-full bg-neutral-900 items-center justify-center border border-neutral-800 shadow-xl"
        >
          <Ionicons name="heart" size={30} color="#22C55E" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        onPress={() => navigation.navigate('Summary')}
        className="bg-neutral-800 py-3 px-6 rounded-full border border-neutral-700 w-full flex-row justify-center items-center"
      >
        <Text className="text-white font-bold text-center tracking-wide">Finalizar Selección</Text>
        {executionList.length > 0 && (
          <View className="bg-red-500 rounded-full px-2 py-0.5 ml-2">
            <Text className="text-white text-xs font-bold">{executionList.length}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}
