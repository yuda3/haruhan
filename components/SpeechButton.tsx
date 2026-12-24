import React, { useState } from 'react';
import { TouchableOpacity, Text, ViewStyle, ActivityIndicator } from 'react-native';
import { Icon } from './Icon';
import { useTheme } from '../contexts/ThemeContext';
import { BORDER_RADIUS } from '../constants/theme';
import { speak, stopSpeaking } from '../services/voice';

interface SpeechButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'icon' | 'button';
  style?: ViewStyle;
  /** 控えめな色にする（アイコンのみ）。 */
  soft?: boolean;
}

export const SpeechButton: React.FC<SpeechButtonProps> = ({
  text,
  size = 'md',
  variant = 'icon',
  style,
  soft = false,
}) => {
  const { colors, onAccent } = useTheme();
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    speak(text, { onEnd: () => setIsSpeaking(false) });
    setIsSpeaking(true);
  };

  const sizeMap = {
    sm: 32,
    md: 40,
    lg: 48,
  };

  const iconSizeMap = {
    sm: 16,
    md: 20,
    lg: 24,
  };

  if (variant === 'icon') {
    const iconColor = soft ? colors.mint[800] : onAccent;
    return (
      <TouchableOpacity
        onPress={handleSpeak}
        accessibilityRole="button"
        accessibilityLabel="音声を聞く"
        style={[
          {
            width: sizeMap[size],
            height: sizeMap[size],
            borderRadius: 50,
            backgroundColor: soft ? colors.mint[100] : colors.sage[500],
            alignItems: 'center',
            justifyContent: 'center',
          },
          style,
        ]}
        activeOpacity={0.7}
      >
        {isSpeaking ? (
          <ActivityIndicator color={iconColor} size="small" />
        ) : (
          <Icon name="speaker" size={iconSizeMap[size]} color={iconColor} />
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={handleSpeak}
      style={[
        {
          paddingVertical: size === 'sm' ? 6 : size === 'md' ? 8 : 10,
          paddingHorizontal: size === 'sm' ? 12 : size === 'md' ? 16 : 20,
          borderRadius: BORDER_RADIUS.md,
          backgroundColor: colors.sage[500],
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        },
        style,
      ]}
      activeOpacity={0.7}
    >
      {isSpeaking ? (
        <ActivityIndicator color={onAccent} size="small" />
      ) : (
        <Text style={{ fontSize: iconSizeMap[size], color: onAccent }}>🔊</Text>
      )}
      <Text style={{ fontSize: size === 'sm' ? 12 : size === 'md' ? 14 : 16, color: onAccent, fontWeight: '600' }}>
        {isSpeaking ? '재생 중...' : '듣기'}
      </Text>
    </TouchableOpacity>
  );
};
