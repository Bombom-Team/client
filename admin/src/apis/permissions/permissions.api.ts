import { fetcher } from '@bombom/shared/apis';
import type { AdminPermission } from '@/types/adminPermission';

// TODO(BOM-1340): 백엔드 배포 후 OpenAPI 타입으로 교체
export type PermissionMember = {
  memberId: number;
  nickname: string;
  email: string;
};

// TODO(BOM-1340): 백엔드 배포 후 OpenAPI 타입으로 교체
// 보유자 조회는 권한 없이 모든 어드민이 할 수 있다. 페이지 없이 전체를 내려준다.
export type GetPermissionMembersResponse = PermissionMember[];

export const getPermissionMembers = async (permission: AdminPermission) => {
  return fetcher.get<GetPermissionMembersResponse>({
    path: `/permissions/${permission}/members`,
  });
};

// TODO(BOM-1340): 백엔드 배포 후 OpenAPI 타입으로 교체
export type PermissionMemberParams = {
  permission: AdminPermission;
  memberId: number;
};

// 부여·회수 모두 요청자가 그 권한을 가져야 하며, 없으면 403이다.
// 부여는 이미 가진 회원이어도 성공한다. 대상이 어드민이 아니면 404다.
export const putPermissionMember = async ({
  permission,
  memberId,
}: PermissionMemberParams) => {
  return fetcher.put<never, void>({
    path: `/permissions/${permission}/members/${memberId}`,
  });
};

// 자기 자신의 권한을 회수하려 하면 서버가 400으로 거절하고, 그대로 보여줄 수 있는 문구를 내려준다.
export const deletePermissionMember = async ({
  permission,
  memberId,
}: PermissionMemberParams) => {
  return fetcher.delete<never, void>({
    path: `/permissions/${permission}/members/${memberId}`,
  });
};
