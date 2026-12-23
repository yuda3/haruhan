import React from 'react';
import { Image, ImageSourcePropType } from 'react-native';
import { findHaru, HARU_POSES } from '../constants/haru';
import { ZODIAC, ZodiacAvatar } from './Zodiac';

interface CompanionProps {
  /** User.character。未設定ならハル。 */
  character?: string;
  size: number;
  /** ハルのときに見せるポーズ。なければ選んだポーズ。 */
  pose?: ImageSourcePropType;
  thumbsUp?: boolean;
}

/** いっしょに学ぶキャラクター。動物を選んだ人にはその動物、それ以外はハルを出す。 */
export const Companion: React.FC<CompanionProps> = ({ character, size, pose, thumbsUp }) =>
  ZODIAC.some(([key]) => key === character) ? (
    <ZodiacAvatar value={character} size={size} thumbsUp={thumbsUp} />
  ) : (
    <Image
      source={thumbsUp ? require('../assets/haru/thumb.png') : pose ?? (findHaru(character) ?? HARU_POSES[0]).image}
      style={{ width: size, height: size }}
      accessible={false}
    />
  );
