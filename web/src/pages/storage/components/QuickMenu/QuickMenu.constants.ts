import { CircleQuestionMark, NotebookPen } from 'lucide-react';
import BookmarkIcon from '#/assets/svg/bookmark-inactive.svg';

export const MENU_ITEMS = [
  {
    key: 'bookmark',
    path: '/bookmark',
    Icon: BookmarkIcon,
  },
  {
    key: 'memo',
    path: '/memo',
    Icon: NotebookPen,
  },
  {
    key: 'guide',
    path: '/guide',
    Icon: CircleQuestionMark,
  },
] as const;
