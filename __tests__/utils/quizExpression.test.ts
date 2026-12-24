import { Question } from '../../types';
import { quizExpression } from '../../utils/quizExpression';

const make = (id: number, question: string, answer: string): Question => ({
  id, category: 'basic', questionJa: '', question, options: ['x', answer], correctAnswer: 1,
  explanation: `解説${id}`, detailedExplanation: '',
});
const choose = make(1, '「おすすめは何ですか？」は韓国語で？', '추천 메뉴가 뭐예요?');
const meaning = make(2, '「선생님이 계세요」の意味は？', '先生がいらっしゃいます');
const term = make(3, 'アルバム発売後「最初の1週間」の販売量は？', '초동 (初動)');

describe('quizExpression', () => {
  it('韓国語を選ぶ問題も意味を選ぶ問題も、韓国語を大きく見せる', () => {
    expect(quizExpression(choose)).toMatchObject({ text: '추천 메뉴가 뭐예요?', meaning: 'おすすめは何ですか？', speech: '추천 메뉴가 뭐예요?' });
    expect(quizExpression(meaning)).toMatchObject({ text: '선생님이 계세요', meaning: '先生がいらっしゃいます', speech: '선생님이 계세요' });
  });
  it('場面を聞く問題では、問題文をそのまま見せる', () => {
    const scene = make(4, '夜中の配信で「眠いです」と言うときは？', '졸려요');
    expect(quizExpression(scene)).toMatchObject({ text: '졸려요', meaning: scene.question, speech: '졸려요' });
  });
  it('読める形にしてから読み上げる', () => {
    const speech = (answer: string) => quizExpression(make(6, '問題は？', answer)).speech;
    expect(speech('〜해도 돼요?')).toBe('해도 돼요?');
    expect(speech('여러분~')).toBe('여러분');
    expect(speech('화이팅 (파이팅)')).toBe('화이팅');
    expect(speech('안녕하세요, 사랑하는 ~~님')).toBeUndefined();
    expect(speech('〜을/를 좋아해요')).toBeUndefined();
  });
  it('韓国語だけの文が取り出せなければ、読み上げない', () => {
    expect(quizExpression(term)).toMatchObject({ text: '초동 (初動)', meaning: term.question });
    expect(quizExpression(term).speech).toBeUndefined();
  });
});
