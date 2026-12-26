import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { useNavigateToLogin } from '../../hooks/useNavigateToLogin';

interface LeagueJoinCardProps {
  isLoggedIn: boolean;
}

// 로그인하지 않았거나 아직 이번 주에 읽지 않아 내 기록이 없는 사람에게 내 기록 자리에 보여 준다.
const LeagueJoinCard = ({ isLoggedIn }: LeagueJoinCardProps) => {
  const { t } = useTranslation();
  const navigateToLogin = useNavigateToLogin();

  return (
    <Container>
      <TextWrapper>
        <Title>
          {isLoggedIn
            ? t('ranking.league.join.memberTitle')
            : t('ranking.league.join.guestTitle')}
        </Title>
        <Description>
          {isLoggedIn
            ? t('ranking.league.join.memberDescription')
            : t('ranking.league.join.guestDescription')}
        </Description>
      </TextWrapper>
      {!isLoggedIn && (
        <LoginButton onClick={navigateToLogin}>
          {t('ranking.league.join.login')}
        </LoginButton>
      )}
    </Container>
  );
};

export default LeagueJoinCard;

const Container = styled.section`
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 20px;
  box-shadow: 0 8px 20px rgb(0 0 0 / 8%);

  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;

  background: ${({ theme }) => theme.colors.white};
`;

const TextWrapper = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const Title = styled.h3`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Bold};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};

  word-break: keep-all;
`;

const LoginButton = styled(Button)`
  flex-shrink: 0;
  font: ${({ theme }) => theme.fonts.t4Bold};
`;
