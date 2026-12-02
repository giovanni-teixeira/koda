import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

interface SegmentedProgressRingProps {
  size?: number;
  strokeWidth?: number;
  totalSegments?: number;
  completedSegments?: number;
  activeColor?: string;
  inactiveColor?: string;
}

/**
 * Anel de progresso circular segmentado idêntico ao do Duolingo
 * Exibido ao redor do nó ativo na árvore de lições.
 */
export const SegmentedProgressRing: React.FC<SegmentedProgressRingProps> = ({
  size = 94,
  strokeWidth = 5,
  totalSegments = 5,
  completedSegments = 2,
  activeColor = '#FF4B4B',
  inactiveColor = '#24343D',
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const gap = 10; // Espaço em pixels entre cada segmento
  const segmentLength = (circumference - totalSegments * gap) / totalSegments;

  // Renderiza cada segmento individual como um arco
  const segments = Array.from({ length: totalSegments }).map((_, index) => {
    const isCompleted = index < completedSegments;
    const color = isCompleted ? activeColor : inactiveColor;
    const strokeDasharray = `${segmentLength} ${circumference - segmentLength}`;
    const rotation = (360 / totalSegments) * index - 90;

    return (
      <Circle
        key={index}
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={strokeDasharray}
        strokeDashoffset={0}
        strokeLinecap="round"
        fill="none"
        rotation={rotation}
        origin={`${size / 2}, ${size / 2}`}
      />
    );
  });

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        {segments}
      </Svg>
    </View>
  );
};
