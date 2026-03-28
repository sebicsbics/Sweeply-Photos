import React, { useEffect } from 'react';
import { View, Dimensions, Text, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import * as MediaLibrary from 'expo-media-library';
import PhotoCard from './PhotoCard';

const { width } = Dimensions.get('window');
const SWIPE_THRESHOLD = width * 0.3;

type Props = {
  assets: MediaLibrary.Asset[];
  onSwipeLeft: (asset: MediaLibrary.Asset) => void;
  onSwipeRight: (asset: MediaLibrary.Asset) => void;
  onIndexChanged: () => void;
};

const AnimatedCard = ({
  asset,
  index,
  isTopCard,
  onSwipeLeft,
  onSwipeRight,
  onIndexChanged,
}: any) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateX.value = 0;
    translateY.value = 0;
  }, [asset.id]);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      if (translateX.value > SWIPE_THRESHOLD) {
        translateX.value = withSpring(width + 100, { velocity: event.velocityX });
        runOnJS(onSwipeRight)(asset);
        runOnJS(onIndexChanged)();
      } else if (translateX.value < -SWIPE_THRESHOLD) {
        translateX.value = withSpring(-width - 100, { velocity: event.velocityX });
        runOnJS(onSwipeLeft)(asset);
        runOnJS(onIndexChanged)();
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    if (!isTopCard) {
      const scale = interpolate(index, [0, 1, 2], [1, 0.95, 0.9], Extrapolation.CLAMP);
      const translateYOffset = interpolate(index, [0, 1, 2], [0, 20, 40], Extrapolation.CLAMP);
      return {
        transform: [{ scale }, { translateY: translateYOffset }],
        zIndex: 10 - index,
      };
    }

    const rotate =
      interpolate(
        translateX.value,
        [-width / 2, 0, width / 2],
        [-10, 0, 10],
        Extrapolation.CLAMP
      ) + 'deg';

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate },
      ],
      zIndex: 10,
    };
  });

  if (!isTopCard) {
    return (
      <Animated.View style={[StyleSheet.absoluteFillObject, animatedStyle]}>
        <PhotoCard asset={asset} />
      </Animated.View>
    );
  }

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[StyleSheet.absoluteFillObject, animatedStyle]}>
        <PhotoCard asset={asset} />
      </Animated.View>
    </GestureDetector>
  );
};

export default function SwipeDeck({ assets, onSwipeLeft, onSwipeRight, onIndexChanged }: Props) {
  const visibleCards = assets.slice(0, 3);

  if (visibleCards.length === 0) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="text-neutral-500 font-medium">No hay más fotos en este álbum.</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 mb-[160px] mx-4 relative">
      {[...visibleCards].reverse().map((asset, revIdx) => {
        const index = visibleCards.length - 1 - revIdx;
        return (
          <AnimatedCard
            key={asset.id}
            asset={asset}
            index={index}
            isTopCard={index === 0}
            onSwipeLeft={onSwipeLeft}
            onSwipeRight={onSwipeRight}
            onIndexChanged={onIndexChanged}
          />
        );
      })}
    </View>
  );
}
