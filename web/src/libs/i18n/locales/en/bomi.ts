import type { Translation } from '../../types';
import type { KO_BOMI } from '../ko/bomi';

export const EN_BOMI: Translation<typeof KO_BOMI> = {
  title: 'Customize Bomi',
  cardDescription: 'Change how your Bomi looks',
  bannerTitle: 'Dress up your own Bomi!',
  bannerAction: 'Dress up Bomi',
  customize: 'Customize',
  poke: 'Pat Bomi',
  greeting: 'Hello!',
  backToMyPage: 'Back to my page',
  avatarLabel: 'Bomi: {{look}}',
  categories: {
    HAIR: 'Hair',
    FACE: 'Face',
    TOP: 'Top',
    BOTTOM: 'Bottom',
    SHOES: 'Shoes',
    HEAD: 'Head',
    NECK: 'Neck',
    BACK: 'Back',
  },
  pose: {
    STANDING: 'Standing',
  },
  scrollCategoriesLeft: 'Scroll tabs left',
  scrollCategoriesRight: 'Scroll tabs right',
  none: 'None',
  locked: 'Locked',
  unlocked: 'Special item you received',
  lockReason: 'A special item given by BomBom. You can still try it on',
  unavailableSaveBlocked:
    "Locked or removed items can't be saved. Switch to another item",
  save: 'Save',
  saved: 'Saved',
  saveFailed: "Couldn't save your Bomi. Please try again.",
  loadFailed: "Couldn't load your Bomi.",
  retry: 'Try again',
};
