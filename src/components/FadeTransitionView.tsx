import React, { useEffect, useRef } from 'react';
import { Animated, StyleProp, ViewStyle, Easing } from 'react-native';

interface FadeTransitionViewProps {
  children: React.ReactNode;
  duration?: number;
  delay?: number;
  translateYDistance?: number;
  style?: StyleProp<ViewStyle>;
  triggerKey?: any; // Re-triggers fade on key change (e.g. active tab or course)
}

export const FadeTransitionView: React.FC<FadeTransitionViewProps> = ({
  children,
  duration = 260,
  delay = 0,
  translateYDistance = 8,
  style,
  triggerKey,
}) => {
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(translateYDistance)).current;

  useEffect(() => {
    // Reset values before triggering in
    opacityAnim.setValue(0);
    translateYAnim.setValue(translateYDistance);

    const animation = Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateYAnim, {
        toValue: 0,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    return () => {
      animation.stop();
    };
  }, [triggerKey]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: opacityAnim,
          transform: [{ translateY: translateYAnim }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};
