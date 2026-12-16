import React, { useEffect, useImperativeHandle, type Ref } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { Asset } from 'expo-media-library';
import PhotoCard from './PhotoCard';

export type SwipeDirection = 'left' | 'right';
export type SwipeDeckHandle = { swipe: (direction: SwipeDirection) => void };

const EXIT_DURATION = 250;
const FLING_VELOCITY = 800;

type CardProps = {
  asset: Asset;
  index: number;
  width: number;
  onSwiped: (asset: Asset, direction: SwipeDirection) => void;
  ref?: Ref<SwipeDeckHandle>;
};

function AnimatedCard({ asset, index, width, onSwiped, ref }: CardProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  // Posición en el mazo como valor animado: al pasar al frente la carta crece suave, sin salto
  const position = useSharedValue(index);
  const exiting = useSharedValue(false);

  useEffect(() => {
    position.value = withTiming(index, { duration: 200 });
  }, [index]);

  const fling = (direction: SwipeDirection) => {
    'worklet';
    if (exiting.value) return;
    exiting.value = true;
    const sign = direction === 'right' ? 1 : -1;
    // El store se actualiza al TERMINAR la animación; antes desmontaba la carta en pleno vuelo
    translateX.value = withTiming(sign * width * 1.5, { duration: EXIT_DURATION }, (finished) => {
      if (finished) scheduleOnRN(onSwiped, asset, direction);
    });
  };

  useImperativeHandle(ref, () => ({ swipe: fling }));

  const pan = Gesture.Pan()
    .enabled(index === 0)
    .onUpdate((event) => {
      if (exiting.value) return;
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      if (exiting.value) return;
      const threshold = width * 0.3;
      if (event.translationX > threshold || event.velocityX > FLING_VELOCITY) {
        fling('right');
      } else if (event.translationX < -threshold || event.velocityX < -FLING_VELOCITY) {
        fling('left');
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      {
        translateY:
          translateY.value + interpolate(position.value, [0, 1, 2], [0, 20, 40], Extrapolation.CLAMP),
      },
      {
        rotate: `${interpolate(translateX.value, [-width / 2, 0, width / 2], [-10, 0, 10], Extrapolation.CLAMP)}deg`,
      },
      { scale: interpolate(position.value, [0, 1, 2], [1, 0.95, 0.9], Extrapolation.CLAMP) },
    ],
  }));

  // Siempre el mismo árbol (GestureDetector + enabled): si cambiara al pasar a top, la carta
  // se remontaría y la imagen parpadearía.
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[StyleSheet.absoluteFill, { zIndex: 10 - index }, animatedStyle]}>
        <PhotoCard asset={asset} />
      </Animated.View>
    </GestureDetector>
  );
}

type Props = {
  assets: Asset[];
  onSwipeLeft: (asset: Asset) => void;
  onSwipeRight: (asset: Asset) => void;
  ref?: Ref<SwipeDeckHandle>;
};

export default function SwipeDeck({ assets, onSwipeLeft, onSwipeRight, ref }: Props) {
  const { width } = useWindowDimensions();
  const visibleCards = assets.slice(0, 3);

  const handleSwiped = (asset: Asset, direction: SwipeDirection) =>
    direction === 'left' ? onSwipeLeft(asset) : onSwipeRight(asset);

  if (visibleCards.length === 0) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="text-neutral-500 font-medium">No hay más fotos en este álbum.</Text>
      </View>
    );
  }

  // mb deja ver las cartas de atrás, que asoman hasta 40px por debajo
  return (
    <View className="flex-1 mx-4 mb-10">
      {[...visibleCards].reverse().map((asset, revIdx) => {
        const index = visibleCards.length - 1 - revIdx;
        return (
          <AnimatedCard
            key={asset.id}
            asset={asset}
            index={index}
            width={width}
            onSwiped={handleSwiped}
            ref={index === 0 ? ref : undefined}
          />
        );
      })}
    </View>
  );
}
