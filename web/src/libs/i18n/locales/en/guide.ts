import type { Translation } from '../../types';
import type { KO_GUIDE } from '../ko/guide';

export const EN_GUIDE: Translation<typeof KO_GUIDE> = {
  tag: 'BomBom guide',
  warning: '⚠️ Note',
  newsletterName: 'BomBom',
  category: 'Guide',
  subscribe: {
    title: '[BomBom guide] Subscribing to newsletters',
    summary:
      'A step-by-step guide to subscribing: pick a category in Explore, open the subscription page, and paste your BomBom email.',
    headerTitle: 'Subscribing to newsletters',
    headerDescription:
      'Pick the newsletters you like, subscribe, and read them on <strong>BomBom</strong>.',
    browseTitle: '🔍 Browse newsletters',
    browseText:
      'Go to the <strong>“Explore”</strong> page from the top navigation.<br/>Choose a category to see the list of newsletters.<br/>Click a newsletter to read its full introduction.',
    browseWarning: 'Be sure to check which days each newsletter is published.',
    pageTitle: '📧 Open the subscription page',
    pageText:
      'Tap <strong>“Subscribe”</strong> on the newsletter you want to go to its subscription page.',
    imageAlt: 'Subscribing to a newsletter - {{step}}',
    pageWarning:
      'Your BomBom email is copied automatically when you tap the button.',
    pasteTitle: '📝 Paste your BomBom email',
    pasteText:
      'Paste the copied BomBom email into the email field on the subscription page.<br/>If you’re logged in to BomBom, it can be pasted automatically.',
    doneTitle: '✅ You’re subscribed',
    doneText: '🎉 Congrats! Your newsletters will now arrive regularly.',
    doneWarning:
      'Some newsletters may not send a welcome email.<br/>After subscribing, you can find new articles in <strong>“Today”</strong>.',
    cta: 'Start subscribing',
  },
  highlight: {
    title: '[BomBom guide] Using highlights & notes',
    summary:
      'Learn to read actively: highlight by dragging text, add notes, and find all your highlights and notes from the left shortcuts.',
    headerTitle: 'Using highlights & notes',
    intro:
      'While reading, <strong>highlight</strong> key passages and leave <strong>personal notes</strong> to organize what you learn.',
    overviewTitle: '🎯 Capture what matters with highlights & notes',
    createTitle: '🖍️ Create a highlight',
    createText:
      'Drag to select a key passage in an article and a quick menu appears.<br/>Click <strong>Highlight</strong> to mark the selected text in yellow.',
    createDone: '<strong>Done!</strong> The passage is now highlighted.',
    memoTitle: '📝 Add a note',
    memoText:
      'Select text, then click <strong>Note</strong> in the quick menu to open the note editor.<br/>Write down any thoughts, questions, or ideas about the passage.',
    collectTitle: '📚 See all your highlights & notes',
    collectPath:
      '<strong>Where</strong>: Find them all from the left shortcuts.',
    collectHighlight:
      '<strong>🖍️ Highlights</strong>: A list of just the key passages',
    collectMemo:
      '<strong>📝 Notes</strong>: Highlights that include your notes',
    tipTitle: '🎓 Learn more effectively!',
    tipText:
      'Highlights and notes take you beyond reading to <strong>active learning</strong>.<br/>Build your own knowledge archive and revisit it anytime!',
  },
};
