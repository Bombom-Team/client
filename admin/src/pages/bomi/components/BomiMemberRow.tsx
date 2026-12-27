import styled from '@emotion/styled';
import type { BomiMember } from '@/apis/bomi/bomi.api';

interface BomiMemberRowProps {
  member: BomiMember;
  isSelected: boolean;
  onToggle: (memberId: number) => void;
}

const BomiMemberRow = ({
  member,
  isSelected,
  onToggle,
}: BomiMemberRowProps) => {
  const isOwned = !!member.owned;

  return (
    <Tr>
      <Td>
        <input
          type="checkbox"
          aria-label={`${member.nickname} 선택`}
          checked={isOwned || isSelected}
          disabled={isOwned}
          onChange={() => onToggle(member.memberId)}
        />
      </Td>
      <Td>{member.memberId}</Td>
      <Td>{member.nickname}</Td>
      <Td>{member.email}</Td>
      <Td>
        {member.medalCount}개
        {member.medalCount > 0 && (
          <SubText>
            {' '}
            (금 {member.goldMedalCount} · 은 {member.silverMedalCount} · 동{' '}
            {member.bronzeMedalCount})
          </SubText>
        )}
      </Td>
      <Td>{member.bestStreakDays > 0 ? `${member.bestStreakDays}일` : '-'}</Td>
      <Td>{member.yearlyReadCount.toLocaleString('ko-KR')}</Td>
      <Td>{new Date(member.joinedAt).toLocaleDateString('ko-KR')}</Td>
      <Td>{isOwned ? <OwnedBadge>보유 중</OwnedBadge> : '-'}</Td>
    </Tr>
  );
};

export default BomiMemberRow;

const Tr = styled.tr`
  &:hover {
    background-color: ${({ theme }) => theme.colors.gray50};
  }
`;

const Td = styled.td`
  padding: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray100};

  color: ${({ theme }) => theme.colors.gray700};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const SubText = styled.span`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const OwnedBadge = styled.span`
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.full};

  background-color: ${({ theme }) => theme.colors.gray200};
  color: ${({ theme }) => theme.colors.gray700};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;
