import { Question } from '../../types';
import { quizExpression } from '../../utils/quizExpression';

const make = (id: number, question: string, answer: string): Question => ({
  id, category: 'basic', questionJa: '', question, options: ['x', answer], correctAnswer: 1,
  explanation: `解説${id}`, detailedExplanation: '',
});
const choose = make(1, '「おすすめは何ですか？」は韓国語で？', '추천 메뉴가 뭐예요?');
const meaning = make(2, '「선생님이 계세요」의 의미는?', '先生がいらっしゃいます');
const term = make(3, 'アルバム発売後「最初の1週間」の販売量は？', '초동 (初動)');

describe('quizExpression', () => {
  it('韓国語を選ぶ問題も意味を選ぶ問題も、韓国語を大きく見せる', () => {
    expect(quizExpression(choose)).toMatchObject({ text: '추천 메뉴가 뭐예요?', meaning: 'おすすめは何ですか？', speech: '추천 메뉴가 뭐예요?' });
    expect(quizExpression(meaning)).toMatchObject({ text: '선생님이 계세요', meaning: '先生がいらっしゃいます', speech: '선생님이 계세요' });
  });
  it('意味が合わないものを選ぶ問題では、問題文をそのまま見せる', () => {
    const odd = make(4, '「愛してる」の様々な表現の中で、文脈に合わないものは？', '미워해요');
    expect(quizExpression(odd)).toMatchObject({ text: '미워해요', meaning: odd.question });
    const all = make(5, '「ちょっと待ってください」は？', '모두 쓸수 있어요');
    expect(quizExpression(all)).toMatchObject({ meaning: all.question });
    expect(quizExpression(all).speech).toBeUndefined();
  });
  it('読める形にしてから読み上げ、まちがった文は読み上げない', () => {
    const speech = (answer: string, question = '問題は？') => quizExpression(make(6, question, answer)).speech;
    expect(speech('〜해도 돼요?')).toBe('해도 돼요?');
    expect(speech('여러분~')).toBe('여러분');
    expect(speech('화이팅 (파이팅)')).toBe('화이팅');
    expect(speech('그렇네요 / 맞아요')).toBe('그렇네요. 맞아요');
    expect(speech('식사하셨습니까? / 진지 드셨습니까?')).toBe('식사하셨습니까? 진지 드셨습니까?');
    expect(speech('VIP 입장권 있어요?')).toBe('브이아이피 입장권 있어요?');
    expect(speech('안녕하세요, 사랑하는 ~~님')).toBeUndefined();
    expect(speech('〜을/를 좋아해요')).toBeUndefined();
    expect(speech('학교를 갔어요', '다음 중 조사 사용이 틀린 문장은?')).toBeUndefined();
  });
  it('韓国語だけの文が取り出せなければ、読み上げない', () => {
    expect(quizExpression(term)).toMatchObject({ text: '초동 (初動)', meaning: term.question });
    expect(quizExpression(term).speech).toBeUndefined();
  });
});
