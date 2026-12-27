import styled from '@emotion/styled';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import BomiItemPreview from './BomiItemPreview';
import { BOMI_SLOT_LABELS } from '../constants/bomi';
import { bomiQueries } from '@/apis/bomi/bomi.query';

const BomiItemTable = () => {
  const { data: items } = useSuspenseQuery(bomiQueries.items());
  // 운영자가 다루는 특별 아이템을 먼저 보여 준다
  const sortedItems = [...items].sort(
    (a, b) => Number(a.isBasic) - Number(b.isBasic),
  );

  return (
    <Table>
      <Thead>
        <tr>
          <Th>미리보기</Th>
          <Th>이름</Th>
          <Th>부위</Th>
          <Th>구분</Th>
          <Th>보유자</Th>
        </tr>
      </Thead>
      <tbody>
        {sortedItems.map((item) => (
          <Tr key={item.id}>
            <Td>
              <BomiItemPreview
                imageUrls={item.previewImageUrls}
                slot={item.slot}
                size={64}
              />
            </Td>
            <Td>
              {item.isBasic ? (
                item.name
              ) : (
                <Link
                  to="/bomi/$itemId"
                  params={{ itemId: String(item.id) }}
                  search={{ page: 0 }}
                >
                  <ItemName>{item.name}</ItemName>
                </Link>
              )}
            </Td>
            <Td>{BOMI_SLOT_LABELS[item.slot]}</Td>
            <Td>
              <Badge isSpecial={!item.isBasic}>
                {item.isBasic ? '기본' : '특별'}
              </Badge>
            </Td>
            <Td>{item.isBasic ? '전체 회원' : `${item.ownerCount}명`}</Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
};

export default BomiItemTable;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const Thead = styled.thead`
  background-color: ${({ theme }) => theme.colors.gray50};
`;

const Th = styled.th`
  padding: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};

  color: ${({ theme }) => theme.colors.gray700};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-align: left;
`;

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
  vertical-align: middle;
`;

const ItemName = styled.span`
  color: ${({ theme }) => theme.colors.primary};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};

  &:hover {
    text-decoration: underline;
  }
`;

const Badge = styled.span<{ isSpecial: boolean }>`
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.full};

  background-color: ${({ isSpecial, theme }) =>
    isSpecial ? theme.colors.primary : theme.colors.gray200};
  color: ${({ isSpecial, theme }) =>
    isSpecial ? theme.colors.white : theme.colors.gray700};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;
