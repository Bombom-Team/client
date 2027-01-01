import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import BomiReferenceDownloads from './BomiReferenceDownloads';
import {
  BOMI_REFERENCE_IMAGES,
  BOMI_SLOT_LAYER_GUIDES,
  BOMI_STRUCTURE_GUIDES,
  BOMI_UPLOAD_CHECKLIST,
} from '../constants/bomiItemGuide';
import {
  BOMI_BODY_Z_INDEX,
  BOMI_LAYER_TEMPLATES,
} from '../constants/bomiLayers';
import { isLocalHostname } from '../utils/bomiReferenceImage';
import { bomiQueries } from '@/apis/bomi/bomi.query';
import { Button } from '@/components/Button';
import type { BomiItemImage } from '@/apis/bomi/bomi.api';

const Z_INDEX_ROWS = [
  { label: '맨몸', zIndex: BOMI_BODY_Z_INDEX },
  ...Object.values(BOMI_LAYER_TEMPLATES)
    .flat()
    .map(({ label, zIndex }) => ({ label, zIndex })),
].sort((a, b) => a.zIndex - b.zIndex);

interface BomiItemGuideModalProps {
  bodyLayers: BomiItemImage[];
  outfitLayers: BomiItemImage[];
  onClose: () => void;
}

const BomiItemGuideModal = ({
  bodyLayers,
  outfitLayers,
  onClose,
}: BomiItemGuideModalProps) => {
  const {
    data: prompt,
    isPending: isPromptLoading,
    isError: isPromptError,
    refetch: refetchPrompt,
  } = useQuery(bomiQueries.itemPrompt());
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>(
    'idle',
  );

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const handleCopyClick = async () => {
    if (!prompt) return;
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  return (
    <ModalOverlay onClick={onClose}>
      <Container
        role="dialog"
        aria-modal="true"
        aria-labelledby="bomi-guide-title"
        onClick={(event) => event.stopPropagation()}
      >
        <TitleRow>
          <Title id="bomi-guide-title">봄이 아이템 만들기 도움말</Title>
          <Button size="sm" variant="secondary" onClick={onClose}>
            닫기
          </Button>
        </TitleRow>

        <Section>
          <SectionTitle>구조</SectionTitle>
          <List>
            {BOMI_STRUCTURE_GUIDES.map((guide) => (
              <li key={guide}>{guide}</li>
            ))}
          </List>
          <ZIndexTable>
            <thead>
              <tr>
                <ZIndexCell as="th">레이어</ZIndexCell>
                <ZIndexCell as="th">z-index</ZIndexCell>
              </tr>
            </thead>
            <tbody>
              {Z_INDEX_ROWS.map(({ label, zIndex }) => (
                <tr key={label}>
                  <ZIndexCell>{label}</ZIndexCell>
                  <ZIndexCell>{zIndex}</ZIndexCell>
                </tr>
              ))}
            </tbody>
          </ZIndexTable>
        </Section>

        <Section>
          <SectionTitle>슬롯별 레이어</SectionTitle>
          <List>
            {BOMI_SLOT_LAYER_GUIDES.map((guide) => (
              <li key={guide}>{guide}</li>
            ))}
          </List>
        </Section>

        <Section>
          <SectionTitle>AI 생성 프롬프트</SectionTitle>
          <Hint>
            헤어·표정·상의·하의·신발·머리·목·등 장식 모두에 씁니다. 아래 기준
            이미지 두 장을 내려받아 프롬프트와 함께 AI 대화창에 첨부해 주세요.
          </Hint>
          <PromptToolbar>
            <Button size="sm" disabled={!prompt} onClick={handleCopyClick}>
              프롬프트 복사
            </Button>
            {copyState !== 'idle' && (
              <CopyResult role="status">
                {copyState === 'copied'
                  ? '복사했습니다.'
                  : '복사하지 못했습니다. 직접 선택해 복사해 주세요.'}
              </CopyResult>
            )}
          </PromptToolbar>
          {isPromptLoading && (
            <Hint role="status">프롬프트를 불러오는 중...</Hint>
          )}
          {isPromptError && (
            <PromptError role="alert">
              <Hint>
                프롬프트를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
                {isLocalHostname(window.location.hostname) &&
                  ' 로컬에서는 S3 CORS 설정이 없어 실패하는 게 정상이에요.'}
              </Hint>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => refetchPrompt()}
              >
                다시 시도
              </Button>
            </PromptError>
          )}
          {prompt !== undefined && <Prompt>{prompt}</Prompt>}
        </Section>

        <Section>
          <SectionTitle>기준 이미지</SectionTitle>
          <Hint>
            AI 도구의 실행 환경은 외부 주소를 열지 못해, PNG로 내려받아 첨부해야
            합니다. 입혀 본 모습은 지금 입혀 보기 그대로입니다.
          </Hint>
          <BomiReferenceDownloads
            bodyLayers={bodyLayers}
            outfitLayers={outfitLayers}
          />
          <Hint>원본 AVIF</Hint>
          <ReferenceList>
            {BOMI_REFERENCE_IMAGES.map(({ label, fileName, url }) => (
              <li key={fileName}>
                <ReferenceLink
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={fileName}
                >
                  {label} ({fileName})
                </ReferenceLink>
              </li>
            ))}
          </ReferenceList>
        </Section>

        <Section>
          <SectionTitle>업로드 전 체크리스트</SectionTitle>
          <List>
            {BOMI_UPLOAD_CHECKLIST.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </List>
        </Section>
      </Container>
    </ModalOverlay>
  );
};

export default BomiItemGuideModal;

const ModalOverlay = styled.div`
  position: fixed;
  z-index: 1000;
  padding: ${({ theme }) => theme.spacing.lg};

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: rgb(15 23 42 / 45%);

  inset: 0;
`;

const Container = styled.div`
  width: min(760px, 100%);
  max-height: 100%;
  padding: ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.md};

  display: flex;
  gap: ${({ theme }) => theme.spacing.lg};
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.white};

  overflow-y: auto;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h4`
  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.lg};
`;

const Section = styled.section`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-direction: column;
`;

const SectionTitle = styled.h5`
  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.base};
`;

const List = styled.ul`
  padding-left: ${({ theme }) => theme.spacing.lg};

  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-direction: column;

  color: ${({ theme }) => theme.colors.gray700};
  font-size: ${({ theme }) => theme.fontSize.sm};

  list-style: disc;
`;

const ZIndexTable = styled.table`
  width: 240px;
  border-collapse: collapse;
`;

const ZIndexCell = styled.td`
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.gray200};

  color: ${({ theme }) => theme.colors.gray700};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-align: left;
`;

const PromptToolbar = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
`;

const Hint = styled.p`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const PromptError = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
`;

const CopyResult = styled.span`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const Prompt = styled.pre`
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.borderRadius.md};

  background-color: ${({ theme }) => theme.colors.gray50};
  color: ${({ theme }) => theme.colors.gray800};
  font-size: ${({ theme }) => theme.fontSize.xs};
  white-space: pre-wrap;
`;

const ReferenceList = styled.ul`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-direction: column;
`;

const ReferenceLink = styled.a`
  color: ${({ theme }) => theme.colors.primary};
  font-size: ${({ theme }) => theme.fontSize.sm};

  &:hover {
    text-decoration: underline;
  }
`;
