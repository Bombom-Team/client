import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import type { LinkProps } from '@tanstack/react-router';
import type { ReactNode } from 'react';

interface HubMenuItemProps {
  to: LinkProps['to'];
  icon: ReactNode;
  label: string;
  value?: string;
  onClick?: () => void;
}

const HubMenuItem = ({ to, icon, label, value, onClick }: HubMenuItemProps) => {
  return (
    <Container>
      <ItemLink to={to} onClick={onClick}>
        <IconBox aria-hidden>{icon}</IconBox>
        <Label>{label}</Label>
        {value && <Value>{value}</Value>}
        <ChevronIcon width={20} height={20} direction="right" aria-hidden />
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

  text-decoration: none;

  -webkit-tap-highlight-color: transparent;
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
