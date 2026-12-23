import React from 'react';
import { Image } from 'react-native';
import { render } from '@testing-library/react-native';
import { Companion } from '../../components/Companion';
import { HARU_POSES } from '../../constants/haru';

const JUMP = HARU_POSES[1].image;
const sourceOf = (character?: string, pose?: typeof JUMP) =>
  render(<Companion character={character} size={90} pose={pose} />).UNSAFE_getByType(Image).props.source;

it('はじめはハル。動物を選ぶと、ポーズの指定があってもその動物になる', () => {
  const zodiac = require('../../assets/zodiac.png');
  expect(sourceOf()).toBe(HARU_POSES[0].image);
  expect(sourceOf('👤')).toBe(HARU_POSES[0].image);
  expect(sourceOf('haru:book')).toBe(HARU_POSES[3].image);
  expect(sourceOf('haru:book', JUMP)).toBe(JUMP);
  expect(sourceOf('🐯')).toBe(zodiac);
  expect(sourceOf('🐯', JUMP)).toBe(zodiac);
});
