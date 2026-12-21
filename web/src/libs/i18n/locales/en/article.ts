import type { Translation } from '../../types';
import type { KO_ARTICLE } from '../ko/article';

export const EN_ARTICLE: Translation<typeof KO_ARTICLE> = {
  previous: {
    loginToSubscribe: 'Log in to subscribe',
    subscribed: 'Subscribed',
    goSubscribe: 'Subscribe',
    subscribeNow: 'Subscribe',
    prompt: 'Enjoyed this newsletter? Subscribe to keep reading!',
    subscribe: 'Subscribe',
  },
  answerCheckFailed: 'Couldn’t check the answer. Please try again in a moment.',
  maeilMailAnswer: {
    title: 'Write your answer',
    question: 'Today’s question',
    answer: 'Your answer',
    placeholder: 'Just write whatever comes to mind',
    characterCount: '{{count}} characters',
    viewAnswer: 'See the answer',
    submit: 'Submit and see the answer',
    viewAnswerFailed:
      'Couldn’t open the answer page. Please try again in a moment.',
    submitFailed: 'Couldn’t submit your answer. Please try again in a moment.',
  },
};
