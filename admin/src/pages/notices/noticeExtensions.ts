import { Node, mergeAttributes } from '@tiptap/core';
import HighlightExtension from '@tiptap/extension-highlight';
import ImageExtension from '@tiptap/extension-image';
import StarterKit from '@tiptap/starter-kit';

const Caption = Node.create({
  name: 'caption',
  group: 'block',
  content: 'inline*',
  parseHTML() {
    return [{ tag: 'p[data-caption]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['p', mergeAttributes(HTMLAttributes, { 'data-caption': '' }), 0];
  },
});

const NoticeImage = ImageExtension.extend({
  addAttributes() {
    return { ...this.parent?.(), imageId: { default: null } };
  },
});

export const noticeExtensions = ({
  editable,
  resizeImages = false,
}: {
  editable: boolean;
  resizeImages?: boolean;
}) => [
  StarterKit.configure({ link: { openOnClick: !editable } }),
  NoticeImage.configure({
    resize: resizeImages
      ? {
          enabled: true,
          directions: ['bottom-right', 'bottom-left', 'top-right', 'top-left'],
          minWidth: 80,
          minHeight: 80,
          alwaysPreserveAspectRatio: true,
        }
      : false,
  }),
  HighlightExtension.configure({ multicolor: true }),
  Caption,
];
