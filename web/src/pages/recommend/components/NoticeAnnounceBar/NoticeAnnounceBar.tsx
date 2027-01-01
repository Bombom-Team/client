import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useAnnounceBar } from '../../hooks/useAnnounceBar';
import {
  MOBILE_HORIZONTAL_PADDING,
  PC_CONTENT_MAX_WIDTH,
  PC_HORIZONTAL_PADDING,
} from '@/components/PageLayout/PageLayout.constants';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { NOTICE_CATEGORY_COLORS } from '@/pages/notice/constants/notice';
import { isNoticeCategory } from '@/pages/notice/utils/noticeCategory';
import type { NoticeResponse } from '@/apis/notice/notice.api';
import type { AppTheme } from '@bombom/shared/theme';
import CloseIcon from '#/assets/svg/close.svg';
import MegaphoneIcon from '#/assets/svg/megaphone.svg';

interface NoticeAnnounceBarProps {
  notice: NoticeResponse;
}

const NoticeAnnounceBar = ({ notice }: NoticeAnnounceBarProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';
  const { isVisible, hide, close } = useAnnounceBar(notice.noticeId);
  const categoryColor = isNoticeCategory(notice.categoryName)
    ? NOTICE_CATEGORY_COLORS[notice.categoryName]
    : 'textSecondary';

  if (!isVisible) return null;

  return (
    <Container
      ref={observeExposure('notice_banner_viewed', {
        notice_id: notice.noticeId,
      })}
      isPC={isPC}
      aria-label={t('recommend.noticeBar.label')}
    >
      <Content isPC={isPC}>
        <NoticeLink to={`/notice/${notice.noticeId}`} isPC={isPC}>
          {isPC && <MegaphoneIcon width={16} height={16} aria-hidden />}
          <Category isPC={isPC}>
            <CategoryDot colorKey={categoryColor} />
            {notice.categoryName}
          </Category>
          <Title isPC={isPC}>{notice.title}</Title>
          {isPC && <More>{t('recommend.noticeBar.more')}</More>}
        </NoticeLink>
        <Actions>
          {isPC && (
            <DismissButton
              variant="transparent"
              onClick={() => {
                trackPostHogEvent('notice_banner_dismissed', {
                  notice_id: notice.noticeId,
                  enabled: true,
                });
                hide();
              }}
            >
              {t('recommend.noticeBar.dontShowAgain')}
            </DismissButton>
          )}
          {/* PC는 이번 방문 동안만 닫고, 좁은 모바일은 X 하나로 다시 보지 않는다 */}
          <CloseButton
            variant="transparent"
            aria-label={t('recommend.noticeBar.close')}
            onClick={() => {
              trackPostHogEvent('notice_banner_dismissed', {
                notice_id: notice.noticeId,
                enabled: !isPC,
              });
              if (isPC) close();
              else hide();
            }}
          >
            <CloseIcon width={16} height={16} aria-hidden />
          </CloseButton>
        </Actions>
      </Content>
    </Container>
  );
};

export default NoticeAnnounceBar;

// BomBomPageLayout의 위쪽·좌우 여백을 상쇄해 헤더 바로 아래에 화면 전체 폭으로 붙인다
const Container = styled.aside<{ isPC: boolean }>`
  width: 100vw;
  margin-top: ${({ isPC }) =>
    `-${isPC ? PC_HORIZONTAL_PADDING : MOBILE_HORIZONTAL_PADDING}px`};
  margin-inline: calc(50% - 50vw);

  display: flex;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
`;

const Content = styled.div<{ isPC: boolean }>`
  width: 100%;
  height: ${({ isPC }) => (isPC ? '44px' : '40px')};
  max-width: ${PC_CONTENT_MAX_WIDTH}px;
  padding: ${({ isPC }) => (isPC ? '0 8px' : '0 4px 0 16px')};

  display: ${({ isPC }) => (isPC ? 'grid' : 'flex')};
  gap: 8px;
  align-items: center;

  /* PC는 공지를 띠 가운데에, 닫기 버튼들을 오른쪽 끝에 둔다 */
  grid-template-columns: 1fr minmax(0, max-content) 1fr;
`;

const NoticeLink = styled(Link, {
  shouldForwardProp: (prop) => prop !== 'isPC',
})<{ isPC: boolean }>`
  min-width: 0;

  display: flex;
  gap: 8px;
  flex: 1;
  align-items: center;

  color: ${({ theme }) => theme.colors.white};

  grid-column: 2;
`;

const Actions = styled.div`
  display: flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;
  justify-self: end;

  grid-column: 3;
`;

const Category = styled.span<{ isPC: boolean }>`
  display: flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;

  color: ${({ theme }) => theme.colors.stroke};
  font: ${({ theme, isPC }) =>
    isPC ? theme.fonts.t4Bold : theme.fonts.t3Bold};
`;

// 어두운 배경에서는 분류 색 글자가 잘 읽히지 않아 색은 점으로만 보여 준다
const CategoryDot = styled.span<{ colorKey: keyof AppTheme['colors'] }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;

  background-color: ${({ theme, colorKey }) => theme.colors[colorKey]};
`;

const Title = styled.span<{ isPC: boolean }>`
  overflow: hidden;

  font: ${({ theme, isPC }) =>
    isPC ? theme.fonts.t5SemiBold : theme.fonts.t4SemiBold};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const More = styled.span`
  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.stroke};
  font: ${({ theme }) => theme.fonts.t4SemiBold};

  text-decoration: underline;
  text-underline-offset: 4px;
`;

const DismissButton = styled(Button)`
  padding: 4px 8px;

  color: ${({ theme }) => theme.colors.stroke};
  font: ${({ theme }) => theme.fonts.t4SemiBold};
  white-space: nowrap;

  &:hover {
    background-color: transparent;
    color: ${({ theme }) => theme.colors.white};
  }
`;

const CloseButton = styled(Button)`
  width: 32px;
  height: 32px;
  padding: 0;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.stroke};

  svg {
    fill: currentcolor;
  }

  &:hover {
    background-color: transparent;
    color: ${({ theme }) => theme.colors.white};
  }
`;
