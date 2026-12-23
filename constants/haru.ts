import { ImageSourcePropType } from 'react-native';

/** 「いっしょに学ぶハル」の候補。id は User.character に保存する。 */
export const HARU_POSES = [
  { id: 'haru:greeting', label: 'あいさつ', image: require('../assets/haru/greeting.png') as ImageSourcePropType },
  { id: 'haru:jump', label: 'ジャンプ', image: require('../assets/haru/jump.png') as ImageSourcePropType },
  { id: 'haru:heart', label: 'ハート', image: require('../assets/haru/heart.png') as ImageSourcePropType },
  { id: 'haru:book', label: '読書', image: require('../assets/haru/book.png') as ImageSourcePropType },
  { id: 'haru:pencil', label: '鉛筆', image: require('../assets/haru/pencil.png') as ImageSourcePropType },
  { id: 'haru:walk', label: 'さんぽ', image: require('../assets/haru/walk.png') as ImageSourcePropType },
];

/** 以前のバージョンで選んだ動物の絵文字なら undefined。 */
export const findHaru = (character?: string) => HARU_POSES.find((p) => p.id === character);
