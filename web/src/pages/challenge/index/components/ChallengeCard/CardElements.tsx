import { theme } from '@bombom/shared';
import { Flex, Text } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { getDday } from '../../utils/date';
import { scaleByAppFontScale } from '@/libs/webview/appFontScale';
import type { ComponentProps } from 'react';
import PersonIcon from '#/assets/svg/person.svg';

export const Title = (props: ComponentProps<typeof Text>) => (
  <Text as="h3" font="t7Bold" color="textPrimary" {...props} />
);

export const Tag = styled.span`
  padding: 4px 10px;
  border-radius: 999px;

  align-self: flex-start;

  background-color: ${({ theme }) => `${theme.colors.primaryLight}40`};
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t3SemiBold};
`;

export const Applicant = (props: ComponentProps<typeof Text>) => (
  <ApplicantContainer gap={2} align="center">
    <PersonIcon width={14} height={14} color={theme.colors.textSecondary} />
    <Text font="t3Regular" color="textSecondary" {...props} />
  </ApplicantContainer>
);

const ApplicantContainer = styled(Flex)`
  padding: 4px 8px;
  border-radius: 999px;

  background-color: ${({ theme }) => `${theme.colors.stroke}33`};

  /* 앱에서 글자가 커지면 옆의 아이콘도 같은 비율로 키운다. */
  svg {
    width: ${scaleByAppFontScale(14)};
    height: ${scaleByAppFontScale(14)};

    flex-shrink: 0;
  }
`;

interface DDayProps extends ComponentProps<typeof Text> {
  startDate: string;
}

export const DDay = ({ startDate, ...props }: DDayProps) => {
  const dday = getDday(startDate);

  return (
    <Text font="t5Regular" color="primaryBomBom" {...props}>
      D{dday}
    </Text>
  );
};

export const CardDetailButton = styled.button`
  border: none;

  align-self: flex-end;

  background-color: transparent;
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t5SemiBold};

  &:hover {
    text-decoration: underline;
  }
`;
