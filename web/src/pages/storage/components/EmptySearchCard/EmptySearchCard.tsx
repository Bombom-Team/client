import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import EmptySearchIcon from '#/assets/svg/empty-search.svg';

interface EmptySearchCardProps {
  searchQuery: string;
}

function EmptySearchCard({ searchQuery }: EmptySearchCardProps) {
  const { t } = useTranslation();
  return (
    <Container>
      <EmptySearchIconWrapper>
        <EmptySearchIcon width={100} height={100} />
      </EmptySearchIconWrapper>

      <EmptyTitle>{t('storage.search.emptyTitle')}</EmptyTitle>

      <DescriptionWrapper>
        <Lead>{t('storage.search.emptyLead', { query: searchQuery })}</Lead>
        <Support>{t('storage.search.emptySupport')}</Support>
      </DescriptionWrapper>
    </Container>
  );
}

export default EmptySearchCard;

const Container = styled.section`
  width: 100%;

  display: flex;
  gap: 22px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const EmptySearchIconWrapper = styled.div`
  padding: 38px;
`;

const EmptyTitle = styled.h2`
  background: linear-gradient(90deg, #181818 0%, #f96 100%);
  background-clip: text;
  font: ${({ theme }) => theme.fonts.t13Bold};
  text-align: center;

  -webkit-text-fill-color: transparent;
`;

const DescriptionWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const Lead = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
  text-align: center;
`;

const Support = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  text-align: center;
`;
