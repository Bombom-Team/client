import { NotebookPen } from 'lucide-react';
import BookmarkIcon from '#/assets/svg/bookmark-inactive.svg';
import HelpIcon from '#/assets/svg/help.svg';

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
    Icon: HelpIcon,
  },
] as const;
