import type { BomiLayerTemplate } from '../constants/bomiLayers';

export type BomiLayerDraftStatus = 'empty' | 'processing' | 'ready' | 'error';

export interface BomiLayerDraft extends Omit<BomiLayerTemplate, 'zIndex'> {
  // 입력 중 빈 값을 허용하려고 문자열로 둔다
  zIndexInput: string;
  isEnabled: boolean;
  status: BomiLayerDraftStatus;
  // AVIF로 변환을 마친 파일
  file: File | null;
  objectUrl: string | null;
  errorMessage: string | null;
  // 파일 이름으로 슬롯을 고르거나 고르지 않은 이유
  notice: string | null;
}
