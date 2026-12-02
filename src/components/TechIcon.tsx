import React from 'react';
import { View, StyleProp, ViewStyle } from 'react-native';
import Svg, { Path, Rect, Circle, Ellipse } from 'react-native-svg';

export interface TechIconProps {
  name: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export const TechIcon: React.FC<TechIconProps> = ({ name, size = 20, style }) => {
  const normalized = name.toLowerCase().trim();

  // ==========================================
  // HTML5 (Official W3C Orange Shield)
  // ==========================================
  if (normalized === 'html' || normalized === 'html5') {
    return (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Svg width={size} height={size} viewBox="0 0 512 512">
          <Path fill="#E34F26" d="M71 460L30 0h452l-41 460-185 52z" />
          <Path fill="#EF652A" d="M256 472l149-41 35-394H256z" />
          <Path
            fill="#EBEBEB"
            d="M256 208H181l-5-58h80V94H114l14 170h128zm0 147l-1 0-63-17-4-45h-56l7 89 117 32z"
          />
          <Path
            fill="#FFFFFF"
            d="M256 208v56h69l-7 74-62 17v59l117-32 15-174zm0-114v56h136l5-56z"
          />
        </Svg>
      </View>
    );
  }

  // ==========================================
  // CSS3 (Official W3C Blue Shield)
  // ==========================================
  if (normalized === 'css' || normalized === 'css3') {
    return (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Svg width={size} height={size} viewBox="0 0 512 512">
          <Path fill="#1572B6" d="M71 460L30 0h452l-41 460-185 52z" />
          <Path fill="#33A9DC" d="M256 472l149-41 35-394H256z" />
          <Path
            fill="#EBEBEB"
            d="M256 208H181l-5-58h80V94H114l14 170h128zm0 147l-64-17-4-45h-56l7 89 117 32z"
          />
          <Path
            fill="#FFFFFF"
            d="M256 208h131l-5 56H256v56h62l-7 75-55 15v59l117-32 15-174V94H256z"
          />
        </Svg>
      </View>
    );
  }

  // ==========================================
  // JavaScript (Official Yellow Badge with JS)
  // ==========================================
  if (normalized === 'javascript' || normalized === 'js') {
    return (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect width="24" height="24" rx="3.5" fill="#F7DF1E" />
          <Path
            fill="#000000"
            d="M7.7 18.2c-1.3 0-2.1-.6-2.6-1.5l1.5-1c.3.5.7.8 1.1.8.6 0 1-.3 1-.9V9.5h2v6.2c0 1.6-1 2.5-3 2.5zm6.5-.2c-1.6 0-2.6-.9-2.6-2.2 0-1.4.9-2 2.2-2.5l.5-.2c.7-.3 1.1-.5 1.1-1 0-.4-.3-.8-1-.8-.6 0-1.1.3-1.4.8l-1.5-1c.6-1 1.6-1.6 2.9-1.6 1.7 0 2.8.9 2.8 2.3 0 1.3-.8 1.9-2.1 2.4l-.5.2c-.7.3-1.2.5-1.2 1 0 .5.4.8 1.1.8.7 0 1.3-.4 1.7-1l1.4 1.1c-.7 1.1-1.8 1.7-3.1 1.7z"
          />
        </Svg>
      </View>
    );
  }

  // ==========================================
  // TypeScript (Official Blue Badge with TS)
  // ==========================================
  if (normalized === 'typescript' || normalized === 'ts') {
    return (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect width="24" height="24" rx="3.5" fill="#3178C6" />
          <Path
            fill="#FFFFFF"
            d="M5.5 8.5h5.8v1.8h-1.9V18H7.4v-7.7H5.5V8.5zm8.1 5.4c.8-.4 1.3-.9 1.3-1.6 0-1.1-.9-1.9-2.4-1.9-1.4 0-2.4.8-2.6 2l1.7.4c.1-.5.4-.8.9-.8.4 0 .7.2.7.5 0 .3-.3.5-.8.7l-1 .4c-1.2.5-1.8 1.3-1.8 2.3 0 1.4 1.1 2.2 2.6 2.2 1.4 0 2.4-.7 2.8-1.7l-1.6-.7c-.2.5-.6.8-1.2.8-.5 0-.9-.3-.9-.7 0-.4.3-.6.7-.8l1-.4z"
          />
        </Svg>
      </View>
    );
  }

  // ==========================================
  // Python (Official Two Serpents Emblem)
  // ==========================================
  if (normalized === 'python' || normalized === 'py') {
    return (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            fill="#3776AB"
            d="M11.9 2C8.2 2 8.4 3.6 8.4 3.6l.01 1.7h3.6v.5H4.8s-2.8-.3-2.8 3.8 2.5 3.9 2.5 3.9h1.5v-2.1s-.1-2.5 2.5-2.5h4.2s2.4.04 2.4-2.3V5.9s.3-3.9-3.5-3.9zm-2.2 1.2c.4 0 .7.3.7.7s-.3.7-.7.7-.7-.3-.7-.7.3-.7.7-.7z"
          />
          <Path
            fill="#FFD43B"
            d="M12.1 22c3.7 0 3.5-1.6 3.5-1.6l-.01-1.7H12v-.5h7.2s2.8.3 2.8-3.8-2.5-3.9-2.5-3.9h-1.5v2.1s.1 2.5-2.5 2.5h-4.2s-2.4-.04-2.4 2.3v2.7s-.3 3.9 3.5 3.9zm2.2-1.2c-.4 0-.7-.3-.7-.7s.3-.7.7-.7.7.3.7.7-.3.7-.7.7z"
          />
        </Svg>
      </View>
    );
  }

  // ==========================================
  // React (Official Cyan Atomic Orbitals)
  // ==========================================
  if (normalized === 'react' || normalized === 'reactjs' || normalized === 'react native') {
    return (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Ellipse
            cx="12"
            cy="12"
            rx="10"
            ry="4"
            fill="none"
            stroke="#61DAFB"
            strokeWidth="1.5"
          />
          <Ellipse
            cx="12"
            cy="12"
            rx="10"
            ry="4"
            fill="none"
            stroke="#61DAFB"
            strokeWidth="1.5"
            transform="rotate(60 12 12)"
          />
          <Ellipse
            cx="12"
            cy="12"
            rx="10"
            ry="4"
            fill="none"
            stroke="#61DAFB"
            strokeWidth="1.5"
            transform="rotate(120 12 12)"
          />
          <Circle cx="12" cy="12" r="1.8" fill="#61DAFB" />
        </Svg>
      </View>
    );
  }

  // ==========================================
  // Node.js (Official Green Hexagon)
  // ==========================================
  if (normalized === 'node' || normalized === 'node.js' || normalized === 'nodejs') {
    return (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            fill="#539E43"
            d="M12 2l9 5.2v10.4L12 22.8 3 17.6V7.2L12 2z"
          />
          <Path
            fill="#333333"
            d="M12 4.4L18.8 8.3v7.8L12 20 5.2 16.1V8.3L12 4.4z"
          />
          <Path
            fill="#539E43"
            d="M12 7l5 2.9v5.8L12 18.6 7 15.7V9.9L12 7z"
          />
        </Svg>
      </View>
    );
  }

  // ==========================================
  // SQL / SQLite (Official Database Cylinders)
  // ==========================================
  if (normalized === 'sql' || normalized === 'sqlite' || normalized === 'database') {
    return (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            fill="#00758F"
            d="M4 6v4c0 1.66 3.58 3 8 3s8-1.34 8-3V6"
          />
          <Path
            fill="#00758F"
            d="M4 11v4c0 1.66 3.58 3 8 3s8-1.34 8-3v-4"
          />
          <Path
            fill="#005B6F"
            d="M4 16v2c0 1.66 3.58 3 8 3s8-1.34 8-3v-2"
          />
          <Ellipse cx="12" cy="6" rx="8" ry="3" fill="#00A1C9" />
        </Svg>
      </View>
    );
  }

  // ==========================================
  // Git (Official Orange Diamond)
  // ==========================================
  if (normalized === 'git' || normalized === 'github') {
    return (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            fill="#F05032"
            d="M22.5 10.9L13.1 1.5c-.7-.7-1.8-.7-2.5 0L8.7 3.4l3.1 3.1c.7-.2 1.6 0 2.2.6.6.6.8 1.5.6 2.2l3 3c.7-.2 1.6 0 2.2.6.8.8.8 2.1 0 2.9s-2.1.8-2.9 0c-.7-.7-.8-1.7-.5-2.5l-2.8-2.8v5.8c.2.2.3.4.3.7 0 1.1-.9 2-2 2s-2-.9-2-2c0-.3.1-.5.3-.7V9.7c-.3-.2-.5-.5-.6-.9-.3-.8 0-1.8.6-2.4L8.7 3.3 1.5 10.5c-.7.7-.7 1.8 0 2.5l9.4 9.4c.7.7 1.8.7 2.5 0l9.1-9.1c.7-.6.7-1.7 0-2.4z"
          />
        </Svg>
      </View>
    );
  }

  // ==========================================
  // AI / IA / Machine Learning (Brain & Chip)
  // ==========================================
  if (normalized === 'ai' || normalized === 'ia' || normalized === 'ai/ia') {
    return (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="4" y="4" width="16" height="16" rx="4" fill="#FACC15" />
          <Circle cx="9" cy="9" r="1.5" fill="#000000" />
          <Circle cx="15" cy="9" r="1.5" fill="#000000" />
          <Path
            d="M8 14c1.2 1.5 2.8 2 4 2s2.8-.5 4-2"
            stroke="#000000"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
          <Path d="M12 2v2m0 16v2M2 12h2m16 0h2" stroke="#EAB308" strokeWidth="2" strokeLinecap="round" />
        </Svg>
      </View>
    );
  }

  // ==========================================
  // Security / Cripto
  // ==========================================
  if (normalized === 'segurança' || normalized === 'security' || normalized === 'crypto') {
    return (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            fill="#EF4444"
            d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"
          />
          <Path
            fill="#FFFFFF"
            d="M12 6a3 3 0 00-3 3v2h-.5c-.8 0-1.5.7-1.5 1.5v4c0 .8.7 1.5 1.5 1.5h6c.8 0 1.5-.7 1.5-1.5v-4c0-.8-.7-1.5-1.5-1.5H15V9a3 3 0 00-3-3zm1.5 5h-3V9a1.5 1.5 0 013 0v2z"
          />
        </Svg>
      </View>
    );
  }

  // Default: Generic Developer Tag </ >
  return (
    <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Rect width="24" height="24" rx="4" fill="#6366F1" />
        <Path
          d="M8 9l-3 3 3 3m8-6l3 3-3 3m-4-7l-2 8"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </View>
  );
};

export function getTechNameFromTitle(title: string, defaultName = 'javascript'): string {
  const lower = title.toLowerCase();
  if (lower.includes('html')) return 'html5';
  if (lower.includes('css')) return 'css3';
  if (lower.includes('react')) return 'react';
  if (lower.includes('node') || lower.includes('express')) return 'nodejs';
  if (lower.includes('python')) return 'python';
  if (lower.includes('typescript') || lower.includes('ts')) return 'typescript';
  if (lower.includes('sql') || lower.includes('banco') || lower.includes('sqlite')) return 'sql';
  if (lower.includes('git')) return 'git';
  if (lower.includes('segurança')) return 'segurança';
  if (lower.includes('javascript') || lower.includes('js')) return 'javascript';
  return defaultName;
}
