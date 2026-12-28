import styled from '@emotion/styled';
import { useState } from 'react';
import {
  composeBomiLayersToPng,
  downloadBlob,
  getBomiCompositeImageUrls,
  getBomiReferenceErrorMessage,
} from '../utils/bomiReferenceImage';
import { Button } from '@/components/Button';
import type { BomiItemImage } from '@/apis/bomi/bomi.api';

type ReferenceFileName = 'body-base.png' | 'reference-outfit.png';

interface BomiReferenceDownloadsProps {
  bodyLayers: BomiItemImage[];
  // 지금 입혀 보기에 보이는 레이어. BLINK는 합성하지 않는다.
  outfitLayers: BomiItemImage[];
}

const BomiReferenceDownloads = ({
  bodyLayers,
  outfitLayers,
}: BomiReferenceDownloadsProps) => {
  const [pendingFileName, setPendingFileName] =
    useState<ReferenceFileName | null>(null);
  const [message, setMessage] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  const handleDownload = async (
    fileName: ReferenceFileName,
    layers: BomiItemImage[],
  ) => {
    setPendingFileName(fileName);
    setMessage(null);
    try {
      const png = await composeBomiLayersToPng(
        getBomiCompositeImageUrls(layers),
      );
      downloadBlob(png, fileName);
      setMessage({ text: `${fileName}을 내려받았어요.`, isError: false });
    } catch {
      setMessage({
        text: getBomiReferenceErrorMessage(window.location.hostname),
        isError: true,
      });
    } finally {
      setPendingFileName(null);
    }
  };

  return (
    <Container>
      <Actions>
        <Button
          size="sm"
          variant="secondary"
          disabled={bodyLayers.length === 0 || pendingFileName !== null}
          onClick={() => handleDownload('body-base.png', bodyLayers)}
        >
          {pendingFileName === 'body-base.png'
            ? '만드는 중...'
            : '뼈대 PNG 내려받기'}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={outfitLayers.length === 0 || pendingFileName !== null}
          onClick={() => handleDownload('reference-outfit.png', outfitLayers)}
        >
          {pendingFileName === 'reference-outfit.png'
            ? '만드는 중...'
            : '입혀 본 모습 PNG 내려받기'}
        </Button>
      </Actions>
      {message && (
        <Message role="status" isError={message.isError}>
          {message.text}
        </Message>
      )}
    </Container>
  );
};

export default BomiReferenceDownloads;

const Container = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-direction: column;
`;

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-wrap: wrap;
`;

const Message = styled.p<{ isError: boolean }>`
  max-width: 360px;

  color: ${({ isError, theme }) =>
    isError ? theme.colors.error : theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;
