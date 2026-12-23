import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';
import { MY_PAGE_ICON_STROKE_WIDTH } from '../../constants/icon';
import type { LinkProps } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';

interface HubMenuItemProps {
  to: LinkProps['to'];
  icon: LucideIcon;
  label: string;
  value?: string;
  onClick?: () => void;
}

const HubMenuItem = ({
  to,
  icon: Icon,
  label,
  value,
  onClick,
}: HubMenuItemProps) => {
  return (
    <Container>
      <ItemLink to={to} onClick={onClick}>
        <IconBox aria-hidden>
          <Icon size={24} strokeWidth={MY_PAGE_ICON_STROKE_WIDTH} />
        </IconBox>
        <Label>{label}</Label>
        {value && <Value>{value}</Value>}
        <ChevronRight
          size={20}
          strokeWidth={MY_PAGE_ICON_STROKE_WIDTH}
          aria-hidden
        />
      </ItemLink>
    </Container>
  );
};

export default HubMenuItem;

const Container = styled.li`
  list-style: none;
`;

const ItemLink = styled(Link)`
  min-height: 56px;

  display: flex;
  gap: 12px;
  align-items: center;

  color: ${({ theme }) => theme.colors.icons};

  -webkit-tap-highlight-color: transparent;

  text-decoration: none;
  transition: background-color 0.2s ease;

  &:active {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

const IconBox = styled.span`
  display: inline-flex;
  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  line-height: 0;
`;

const Label = styled.span`
  min-width: 0;

  flex: 1;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const Value = styled.span`
  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  font-variant-numeric: tabular-nums;
`;
