import type { ComponentType, PropsWithChildren, ReactNode } from 'react';

export interface InquiryChatFrameProps {
  header?: ReactNode;
  footer: ReactNode;
}

/**
 * 채팅 본문을 감싸는 바깥 틀이다. 문의 화면과 플로팅 패널이 서로 다른 틀을 넘긴다.
 */
export type InquiryChatFrame = ComponentType<
  PropsWithChildren<InquiryChatFrameProps>
>;
