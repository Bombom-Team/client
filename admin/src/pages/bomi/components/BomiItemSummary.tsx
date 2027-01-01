import styled from '@emotion/styled';
import BomiItemPreview from './BomiItemPreview';
import { BOMI_SLOT_LABELS } from '../constants/bomi';
import type { BomiItem } from '@/apis/bomi/bomi.api';

interface BomiItemSummaryProps {
  item: BomiItem;
}

const BomiItemSummary = ({ item }: BomiItemSummaryProps) => {
  return (
    <Container>
      <BomiItemPreview
        imageUrls={item.previewImageUrls}
        slot={item.slot}
        size={80}
      />
      <Info>
        <Name>{item.name}</Name>
        <Meta>
          {BOMI_SLOT_LABELS[item.slot]} ·{' '}
          {item.isBasic ? '기본 아이템' : `보유자 ${item.ownerCount}명`}
        </Meta>
      </Info>
    </Container>
  );
};

export default BomiItemSummary;

const Container = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  align-items: center;
`;

const Info = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-direction: column;
`;

const Name = styled.h3`
  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.xl};
`;

const Meta = styled.p`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;
