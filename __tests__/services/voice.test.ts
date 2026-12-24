import { createAudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { speak, stopSpeaking } from '../../services/voice';

jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));

const players = () => jest.mocked(createAudioPlayer).mock.results.map((r) => r.value);
const lastPlayer = () => players()[players().length - 1];
const emit = (player: ReturnType<typeof lastPlayer>, status: object) => player.addListener.mock.calls[0][1](status);

describe('voice', () => {
  beforeEach(() => {
    stopSpeaking();
    jest.clearAllMocks();
  });

  it('音声ファイルのある文は、ファイルを再生する。文末の「.」はあってもなくてもよい', () => {
    speak('저는 회사원이에요.');
    expect(lastPlayer().setPlaybackRate).toHaveBeenCalledWith(1, 'high');
    expect(lastPlayer().play).toHaveBeenCalled();
    speak('저는 회사원이에요', { slow: true });
    expect(lastPlayer().setPlaybackRate).toHaveBeenCalledWith(0.75, 'high');
    expect(createAudioPlayer).toHaveBeenCalledTimes(2);
    expect(Speech.speak).not.toHaveBeenCalled();
  });

  it('音声ファイルのない文は、端末の音声で読む', () => {
    speak('음성 파일이 없는 문장', { slow: true });
    expect(createAudioPlayer).not.toHaveBeenCalled();
    expect(Speech.speak).toHaveBeenCalledWith('음성 파일이 없는 문장', expect.objectContaining({ language: 'ko-KR', rate: 0.5 }));
  });

  it('読み終えたら1回だけ知らせて、片づける', () => {
    const onEnd = jest.fn();
    speak('저는 회사원이에요.', { onEnd });
    const player = lastPlayer();
    emit(player, { didJustFinish: false });
    expect(onEnd).not.toHaveBeenCalled();
    emit(player, { didJustFinish: true });
    stopSpeaking();
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(player.remove).toHaveBeenCalledTimes(1);
  });

  it('次の文を読むときは前の音声を止め、前のほうの遅れた知らせに影響されない', () => {
    const first = jest.fn();
    const second = jest.fn();
    speak('저는 회사원이에요.', { onEnd: first });
    const old = lastPlayer();
    speak('이거 뭐예요?', { onEnd: second });
    expect(first).toHaveBeenCalledTimes(1);
    expect(old.remove).toHaveBeenCalledTimes(1);
    emit(old, { didJustFinish: true });
    expect(second).not.toHaveBeenCalled();
  });

  it('ファイルを再生できなければ、端末の音声で読む', () => {
    speak('저는 회사원이에요.');
    emit(lastPlayer(), { didJustFinish: false, error: 'broken' });
    expect(lastPlayer().remove).toHaveBeenCalled();
    expect(Speech.speak).toHaveBeenCalledTimes(1);
  });
});
