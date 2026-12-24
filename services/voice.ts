import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Speech from 'expo-speech';
import { VOICE_FILES } from '../data/voiceFiles';
import { voiceKey } from '../data/voiceTexts';

interface SpeakOptions {
  /** 「ゆっくり」。声の高さは変えない。 */
  slow?: boolean;
  /** 読み終えたとき、または途中で止めたとき。 */
  onEnd?: () => void;
}

/** いま読んでいる音声を止める。何も読んでいなければ何もしない。 */
let stopCurrent: (() => void) | undefined;
let audioModeReady = false;

export const stopSpeaking = (): void => stopCurrent?.();

/** 端末の音声で読む。音声ファイルがまだない文や、再生できなかったときに使う。 */
const speakWithDevice = (text: string, slow: boolean, finish: () => void): (() => void) => {
  Speech.speak(text, {
    language: 'ko-KR',
    rate: slow ? 0.5 : 0.85,
    onDone: finish,
    onStopped: finish,
    onError: finish,
  });
  return () => {
    Speech.stop();
  };
};

const play = (file: number, slow: boolean, finish: () => void, onFail: () => void): (() => void) => {
  if (!audioModeReady) {
    audioModeReady = true;
    // 自分で押して聞く音なので、マナーモードでも鳴らす。ほかのアプリの音楽は止めずに小さくする
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {});
  }
  const player: AudioPlayer = createAudioPlayer(file, { updateInterval: 100 });
  const listener = player.addListener('playbackStatusUpdate', ({ didJustFinish, error }) => {
    if (error) onFail();
    else if (didJustFinish) finish();
  });
  player.shouldCorrectPitch = true;
  player.setPlaybackRate(slow ? 0.75 : 1, 'high');
  player.play();
  return () => {
    listener.remove();
    player.pause();
    player.remove();
  };
};

/** 韓国語を読み上げる。ほかの音声を読んでいたら、止めてから読む。 */
export const speak = (text: string, { slow = false, onEnd }: SpeakOptions = {}): void => {
  stopSpeaking();

  let release: (() => void) | undefined;
  const finish = () => {
    if (stopCurrent !== finish) return;
    stopCurrent = undefined;
    release?.();
    onEnd?.();
  };
  stopCurrent = finish;

  const useDevice = () => {
    if (stopCurrent !== finish) return;
    release?.();
    release = speakWithDevice(text, slow, finish);
  };
  const file = VOICE_FILES[voiceKey(text)];
  if (file === undefined) {
    useDevice();
    return;
  }
  try {
    release = play(file, slow, finish, useDevice);
  } catch {
    useDevice();
  }
};
