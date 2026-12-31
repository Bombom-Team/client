import type { Translation } from '../../types';
import type { KO_BLOG } from '../ko/blog';

export const EN_BLOG: Translation<typeof KO_BLOG> = {
  title: 'Blog',
  footerLogo: 'BomBom Blog',
  footerDescription: 'A newsletter reading platform to read, note, and keep',
  featuredLabel: 'Featured blog post: {{title}}',
  postLabel: 'Blog post: {{title}}',
  noThumbnail: 'No image',
  featured: 'This week’s pick',
  readingTime: '{{minutes}} min',
  scrollTop: 'Back to top',
  share: 'Share',
  sharePost: 'Share this post',
  linkCopied: 'Link copied.',
  linkCopyFailed: 'Couldn’t copy the link. Please try again.',
  backToList: '← Back to list',
};
