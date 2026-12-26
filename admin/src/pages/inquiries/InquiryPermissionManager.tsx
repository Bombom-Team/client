import styled from '@emotion/styled';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { FiPlus } from 'react-icons/fi';
import { membersQueries } from '@/apis/members/members.query';
import {
  permissionsQueries,
  useGrantPermissionMutation,
  useRevokePermissionMutation,
} from '@/apis/permissions/permissions.query';
import { Button } from '@/components/Button';
import { InquiryAvatar } from '@/pages/inquiries/InquiryAvatar';
import { INQUIRY_SUPER_PERMISSION } from '@/types/adminPermission';
import type { PermissionMember } from '@/apis/permissions/permissions.api';
import type { Member } from '@/types/member';

export function InquiryPermissionManager() {
  const { data: holders } = useSuspenseQuery(
    permissionsQueries.members(INQUIRY_SUPER_PERMISSION),
  );
  const { data: admins } = useSuspenseQuery(
    membersQueries.list({ role: 'ADMIN', size: 100 }),
  );
  // 보유자 목록은 누구나 볼 수 있다. 내 정보는 부여·회수 버튼을 보여줄지만 정하므로,
  // 늦거나 실패해도 목록은 그대로 보이도록 Suspense로 기다리지 않는다.
  const { data: me } = useQuery(membersQueries.me());

  const { mutate: grantPermission, isPending: isGranting } =
    useGrantPermissionMutation();
  const { mutate: revokePermission, isPending: isRevoking } =
    useRevokePermissionMutation();

  // 권한 목록이 없는 서버 응답(배포 전·롤백)에서도 화면이 깨지지 않게 permissions까지 확인한다.
  const canManage =
    me?.permissions?.includes(INQUIRY_SUPER_PERMISSION) ?? false;
  const holderIds = new Set(holders.map((holder) => holder.memberId));
  const candidates = admins.content.filter((admin) => !holderIds.has(admin.id));

  const handleGrant = (admin: Member) => {
    if (!confirm(`${admin.nickname}님에게 권한을 부여하시겠습니까?`)) return;

    // 실패 안내는 mutation 훅이 맡는다.
    grantPermission({
      permission: INQUIRY_SUPER_PERMISSION,
      memberId: admin.id,
    });
  };

  const handleRevoke = (holder: PermissionMember) => {
    if (!confirm(`${holder.nickname}님의 권한을 회수하시겠습니까?`)) return;

    // 실패 안내는 mutation 훅이 맡는다.
    revokePermission({
      permission: INQUIRY_SUPER_PERMISSION,
      memberId: holder.memberId,
    });
  };

  return (
    <Container>
      <Header>
        <Title>문의 최고 관리자</Title>
        <Description>
          채팅방을 삭제하고, 이 권한을 다른 운영자에게 부여하거나 회수할 수
          있습니다.
          {/* 내 정보를 받기 전에는 보유자일 수도 있으니 권한이 없다고 단정하지 않는다. */}
          {me !== undefined &&
            !canManage &&
            ' 권한을 가진 운영자만 부여·회수할 수 있습니다.'}
        </Description>
      </Header>

      <Group>
        <GroupTitle>
          권한 보유자 <Count>{holders.length}</Count>
        </GroupTitle>
        <MemberList aria-label="권한 보유자">
          {holders.map((holder) => {
            const isMe = holder.memberId === me?.id;
            return (
              <MemberRow key={holder.memberId}>
                <InquiryAvatar name={holder.nickname} />
                <MemberInfo>
                  <MemberName>
                    {holder.nickname}
                    {isMe && <MeBadge>나</MeBadge>}
                  </MemberName>
                  <MemberEmail>{holder.email}</MemberEmail>
                </MemberInfo>
                {/* 내 권한은 스스로 회수하지 않는다. 보유자가 나 혼자일 때 권한을 줄 사람이
                    사라지는 것도 이것으로 함께 막힌다. */}
                {canManage && !isMe && (
                  <RowButton
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={`${holder.nickname}의 권한 회수`}
                    disabled={isRevoking}
                    onClick={() => handleRevoke(holder)}
                  >
                    회수
                  </RowButton>
                )}
              </MemberRow>
            );
          })}
          {holders.length === 0 && (
            <EmptyState>권한을 가진 운영자가 없습니다.</EmptyState>
          )}
        </MemberList>
      </Group>

      {canManage && (
        <Group>
          <GroupTitle>
            부여할 수 있는 운영자 <Count>{candidates.length}</Count>
          </GroupTitle>
          <MemberList aria-label="부여할 수 있는 운영자">
            {candidates.map((admin) => (
              <MemberRow key={admin.id}>
                <InquiryAvatar name={admin.nickname} />
                <MemberInfo>
                  <MemberName>{admin.nickname}</MemberName>
                  <MemberEmail>{admin.email}</MemberEmail>
                </MemberInfo>
                <RowButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  aria-label={`${admin.nickname}에게 권한 부여`}
                  disabled={isGranting}
                  onClick={() => handleGrant(admin)}
                >
                  <FiPlus aria-hidden="true" />
                  부여
                </RowButton>
              </MemberRow>
            ))}
            {candidates.length === 0 && (
              <EmptyState>
                모든 운영자가 이미 권한을 가지고 있습니다.
              </EmptyState>
            )}
          </MemberList>
        </Group>
      )}
    </Container>
  );
}

const Container = styled.section`
  padding: ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.sm};

  background-color: ${({ theme }) => theme.colors.white};
`;

const Header = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  padding-bottom: ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};

  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-direction: column;
`;

const Title = styled.h3`
  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.xl};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const Group = styled.div`
  & + & {
    margin-top: ${({ theme }) => theme.spacing.lg};
  }
`;

const GroupTitle = styled.h4`
  margin-bottom: ${({ theme }) => theme.spacing.sm};

  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  align-items: center;

  color: ${({ theme }) => theme.colors.gray700};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const Count = styled.span`
  color: ${({ theme }) => theme.colors.gray400};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
`;

const MemberList = styled.ul`
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.borderRadius.md};
`;

const MemberRow = styled.li`
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};

  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  align-items: center;

  transition: background-color 0.2s;

  & + & {
    border-top: 1px solid ${({ theme }) => theme.colors.gray100};
  }

  &:hover {
    background-color: ${({ theme }) => theme.colors.gray50};
  }
`;

const MemberInfo = styled.div`
  min-width: 0;

  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex: 1;
  flex-direction: column;
`;

const MemberName = styled.span`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  align-items: center;

  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
`;

const MeBadge = styled.span`
  padding: 0 ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.full};

  background-color: ${({ theme }) => theme.colors.gray100};
  color: ${({ theme }) => theme.colors.gray600};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const MemberEmail = styled.span`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const RowButton = styled(Button)`
  gap: ${({ theme }) => theme.spacing.xs};
  flex-shrink: 0;
`;

const EmptyState = styled.li`
  padding: ${({ theme }) => theme.spacing.xl};

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-align: center;
`;
