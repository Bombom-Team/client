import styled from '@emotion/styled';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { membersQueries } from '@/apis/members/members.query';
import {
  permissionsQueries,
  useGrantPermissionMutation,
  useRevokePermissionMutation,
} from '@/apis/permissions/permissions.query';
import { Button } from '@/components/Button';
import { INQUIRY_SUPER_PERMISSION } from '@/types/adminPermission';
import type { PermissionMember } from '@/apis/permissions/permissions.api';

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

  const [selectedMemberId, setSelectedMemberId] = useState('');

  // 권한 목록이 없는 서버 응답(배포 전·롤백)에서도 화면이 깨지지 않게 permissions까지 확인한다.
  const canManage =
    me?.permissions?.includes(INQUIRY_SUPER_PERMISSION) ?? false;
  const holderIds = new Set(holders.map((holder) => holder.memberId));
  const candidates = admins.content.filter((admin) => !holderIds.has(admin.id));
  // 마지막 보유자를 회수하면 아무도 권한을 줄 수 없게 된다. 서버도 409로 막는다.
  const isLastHolder = holders.length <= 1;

  const handleGrant = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedMemberId) return;

    grantPermission(
      {
        permission: INQUIRY_SUPER_PERMISSION,
        memberId: Number(selectedMemberId),
      },
      // 실패 안내는 mutation 훅이 맡는다.
      { onSuccess: () => setSelectedMemberId('') },
    );
  };

  const handleRevoke = (holder: PermissionMember) => {
    const isMe = holder.memberId === me?.id;
    const message = isMe
      ? '내 권한을 회수하시겠습니까? 다른 보유자가 다시 부여하기 전까지 채팅방 삭제와 권한 관리를 할 수 없습니다.'
      : `${holder.nickname}님의 권한을 회수하시겠습니까?`;
    if (!confirm(message)) return;

    // 실패 안내는 mutation 훅이 맡는다.
    revokePermission({
      permission: INQUIRY_SUPER_PERMISSION,
      memberId: holder.memberId,
    });
  };

  return (
    <Container>
      <Header>
        <Title>문의 최고 관리자 ({holders.length}명)</Title>
        <Description>
          채팅방을 삭제하고, 이 권한을 다른 운영자에게 부여하거나 회수할 수
          있습니다.
          {/* 내 정보를 받기 전에는 보유자일 수도 있으니 권한이 없다고 단정하지 않는다. */}
          {me !== undefined &&
            !canManage &&
            ' 권한을 가진 운영자만 부여·회수할 수 있습니다.'}
        </Description>
      </Header>

      {canManage && (
        <GrantForm onSubmit={handleGrant}>
          <AdminSelect
            aria-label="권한을 부여할 운영자"
            value={selectedMemberId}
            onChange={(e) => setSelectedMemberId(e.target.value)}
          >
            <option value="">운영자 선택</option>
            {candidates.map((admin) => (
              <option key={admin.id} value={admin.id}>
                {admin.nickname} ({admin.email})
              </option>
            ))}
          </AdminSelect>
          <Button
            type="submit"
            size="sm"
            disabled={!selectedMemberId || isGranting}
          >
            권한 부여
          </Button>
        </GrantForm>
      )}

      <HolderList>
        {holders.map((holder) => (
          <HolderRow key={holder.memberId}>
            <HolderInfo>
              <HolderName>
                {holder.nickname}
                {holder.memberId === me?.id && <MeBadge>나</MeBadge>}
              </HolderName>
              <HolderEmail>{holder.email}</HolderEmail>
            </HolderInfo>
            {canManage && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLastHolder || isRevoking}
                title={
                  isLastHolder
                    ? '마지막 보유자의 권한은 회수할 수 없습니다.'
                    : undefined
                }
                onClick={() => handleRevoke(holder)}
              >
                회수
              </Button>
            )}
          </HolderRow>
        ))}
        {holders.length === 0 && (
          <EmptyState>권한을 가진 운영자가 없습니다.</EmptyState>
        )}
      </HolderList>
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

const GrantForm = styled.form`
  margin-bottom: ${({ theme }) => theme.spacing.lg};

  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
`;

const AdminSelect = styled.select`
  min-width: 240px;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.borderRadius.md};

  background-color: ${({ theme }) => theme.colors.white};
  font-size: ${({ theme }) => theme.fontSize.base};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const HolderList = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-direction: column;
`;

const HolderRow = styled.div`
  padding: ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.borderRadius.md};

  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const HolderInfo = styled.div`
  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const HolderName = styled.span`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  align-items: center;

  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
`;

const MeBadge = styled.span`
  padding: 0 ${({ theme }) => theme.spacing.xs};
  border-radius: ${({ theme }) => theme.borderRadius.full};

  background-color: ${({ theme }) => theme.colors.gray100};
  color: ${({ theme }) => theme.colors.gray600};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const HolderEmail = styled.span`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const EmptyState = styled.div`
  padding: ${({ theme }) => theme.spacing.xxl};

  color: ${({ theme }) => theme.colors.gray500};
  text-align: center;
`;
