import {
  queryOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  deletePermissionMember,
  getPermissionMembers,
  putPermissionMember,
} from './permissions.api';
import { membersQueries } from '@/apis/members/members.query';
import type { AdminPermission } from '@/types/adminPermission';

export const permissionsQueries = {
  all: ['permissions'] as const,

  members: (permission: AdminPermission) =>
    queryOptions({
      queryKey: ['permissions', permission, 'members'] as const,
      queryFn: () => getPermissionMembers(permission),
    }),
};

/**
 * 실패 안내는 훅에 둔다. 응답 전에 화면을 떠나 컴포넌트가 사라져도 안내가 빠지지 않는다.
 * 서버 문구(400 자기 자신 회수, 403 권한 없음 등)는 그대로 보여줄 수 있는 문장이다.
 *
 * 부여·회수는 성공·실패와 관계없이 보유자 목록을 다시 조회한다. 그 사이 다른 운영자가 바꿔
 * 실패한 경우에도 실제 보유자를 보여주기 위해서다. 내 권한이 바뀌었을 수 있어 내 정보도
 * 함께 다시 조회한다.
 */
const useInvalidatePermissionMembers = () => {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: permissionsQueries.all }),
      queryClient.invalidateQueries({
        queryKey: membersQueries.me().queryKey,
      }),
    ]);
};

export const useGrantPermissionMutation = () => {
  const invalidatePermissionMembers = useInvalidatePermissionMembers();

  return useMutation({
    mutationFn: putPermissionMember,
    onError: (error) => alert(`권한 부여 실패: ${error.message}`),
    onSettled: invalidatePermissionMembers,
  });
};

export const useRevokePermissionMutation = () => {
  const invalidatePermissionMembers = useInvalidatePermissionMembers();

  return useMutation({
    mutationFn: deletePermissionMember,
    onError: (error) => alert(`권한 회수 실패: ${error.message}`),
    onSettled: invalidatePermissionMembers,
  });
};
