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
  it('韓国語だけの文が取り出せなければ、読み上げない', () => {
    expect(quizExpression(term)).toMatchObject({ text: '초동 (初動)', meaning: term.question });
    expect(quizExpression(term).speech).toBeUndefined();
  });
});
