import { theme } from '@bombom/shared/theme';
import { toast, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { useAddBookmarkMutation } from '@/hooks/useAddBookmarkMutation';
import { useRemoveBookmarkMutation } from '@/hooks/useRemoveBookmarkMutation';
import { scaleByAppFontScale } from '@/libs/webview/appFontScale';
import BookmarkActiveIcon from '#/assets/svg/bookmark-active.svg';
import BookmarkInactiveIcon from '#/assets/svg/bookmark-inactive.svg';

interface ArticleBookmarkButtonProps {
  articleId: number;
  isBookmarked: boolean;
}

const ArticleBookmarkButton = ({
  articleId,
  isBookmarked,
}: ArticleBookmarkButtonProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device === 'mobile';
  const iconSize = isMobile ? 20 : 24;
  const { mutate: addBookmark, isPending: isAdding } = useAddBookmarkMutation({
    articleId,
  });
  const { mutate: removeBookmark, isPending: isRemoving } =
    useRemoveBookmarkMutation({ articleId });
  const isPending = isAdding || isRemoving;

  const handleClick = () => {
    if (isPending) return;

    const mutate = isBookmarked ? removeBookmark : addBookmark;
    mutate(undefined, {
      onError: () => {
        toast.error(t('today.bookmark.error'));
      },
    });
  };

  return (
    <Container
      type="button"
      aria-label={
        isBookmarked ? t('today.bookmark.remove') : t('today.bookmark.add')
      }
      aria-pressed={isBookmarked}
      aria-busy={isPending}
      isPending={isPending}
      iconSize={iconSize}
      onClick={handleClick}
    >
      {isBookmarked ? (
        <BookmarkActiveIcon />
      ) : (
        <BookmarkInactiveIcon color={theme.colors.stroke} />
      )}
    </Container>
  );
};

export default ArticleBookmarkButton;

/* 앱에서 글자가 커지면 옆의 글자 줄과 어울리게 버튼과 아이콘도 같은 비율로 키운다. */
const Container = styled.button<{ isPending: boolean; iconSize: number }>`
  position: relative;
  z-index: ${({ theme }) => theme.zIndex.elevated};
  width: ${scaleByAppFontScale(32)};
  height: ${scaleByAppFontScale(32)};
  margin: ${scaleByAppFontScale(-8)} ${scaleByAppFontScale(-4)};

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  cursor: ${({ isPending }) => (isPending ? 'progress' : 'pointer')};

  svg {
    width: ${({ iconSize }) => scaleByAppFontScale(iconSize)};
    height: ${({ iconSize }) => scaleByAppFontScale(iconSize)};

    opacity: ${({ isPending }) => (isPending ? 0.4 : 1)};
    transition: opacity 0.2s ease-in-out;
  }
`;
