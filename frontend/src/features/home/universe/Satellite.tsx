import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useLoop } from '../motion';

/** Lua minúscula em órbita inclinada; escurece ao passar por trás do planeta. */
export function Satellite({
  A,
  orbitR,
  size,
  color,
  dur,
  phase = 0,
}: {
  A: number;
  orbitR: number;
  size: number;
  color: string;
  dur: number;
  phase?: number;
}) {
  const t = useLoop(dur, { phase });
  const style = useAnimatedStyle(() => {
    const a = (t.value % 1) * Math.PI * 2;
    return {
      opacity: Math.sin(a) > 0 ? 1 : 0.35,
      transform: [{ translateX: Math.cos(a) * orbitR }, { translateY: Math.sin(a) * orbitR * 0.34 }],
    };
  });
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: A / 2 - size / 2, top: A / 2 - size / 2 }}>
      <Animated.View
        style={[
          {
            width: size,
            height: size,
            borderRadius: size,
            backgroundColor: color,
            boxShadow: `0 0 ${size * 2}px ${color}aa`,
          },
          style,
        ]}
      />
    </View>
  );
}
