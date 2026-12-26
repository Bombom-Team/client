import styled from '@emotion/styled';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import {
  inquirySettingsQueries,
  useUpdateInquirySettingsMutation,
} from '@/apis/inquiries/inquirySettings.query';
import { Button } from '@/components/Button';

// 서버가 1개월 미만을 거절하므로 입력에서도 같은 하한을 둔다.
const MIN_VISIBLE_MONTHS = 1;

export function InquiryVisibilitySetting() {
  const { data: settings } = useSuspenseQuery(inquirySettingsQueries.detail());
  const { mutate: updateSettings, isPending } =
    useUpdateInquirySettingsMutation();

  const [monthsInput, setMonthsInput] = useState(
    String(settings.visibleMonths),
  );

  const months = Number(monthsInput);
  // 최대값은 서버와 아직 정하지 않았다. 지수 표기처럼 정수로 다룰 수 없는 큰 값만 막는다.
  const isValidMonths =
    monthsInput.trim() !== '' &&
    Number.isSafeInteger(months) &&
    months >= MIN_VISIBLE_MONTHS;
  const isChanged = months !== settings.visibleMonths;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isValidMonths || !isChanged) return;

    updateSettings(
      { visibleMonths: months },
      {
        onSuccess: () => alert('노출 기간을 저장했습니다.'),
        onError: (error) => alert(`노출 기간 저장 실패: ${error.message}`),
      },
    );
  };

  return (
    <Container>
      <Header>
        <Title>고객 문의 노출 기간</Title>
        <Description>
          마지막 메시지가 설정한 기간 안에 있는 문의만 고객의 문의 목록에
          보입니다. 기간이 지난 문의도 답장하면 다시 목록에 나타납니다.
        </Description>
      </Header>

      <Form onSubmit={handleSubmit}>
        <Label htmlFor="inquiry-visible-months">최근</Label>
        <MonthsInput
          id="inquiry-visible-months"
          type="number"
          inputMode="numeric"
          min={MIN_VISIBLE_MONTHS}
          step={1}
          value={monthsInput}
          onChange={(e) => setMonthsInput(e.target.value)}
        />
        <Unit>개월</Unit>
        <Button
          type="submit"
          size="sm"
          disabled={!isValidMonths || !isChanged || isPending}
        >
          저장
        </Button>
      </Form>
      {!isValidMonths && (
        <ErrorText role="alert">
          {MIN_VISIBLE_MONTHS}개월 이상의 정수로 입력해 주세요.
        </ErrorText>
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

const Form = styled.form`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
`;

const Label = styled.label`
  color: ${({ theme }) => theme.colors.gray700};
  font-size: ${({ theme }) => theme.fontSize.base};
`;

const MonthsInput = styled.input`
  width: 80px;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.borderRadius.md};

  font-size: ${({ theme }) => theme.fontSize.base};
  text-align: right;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const Unit = styled.span`
  color: ${({ theme }) => theme.colors.gray700};
  font-size: ${({ theme }) => theme.fontSize.base};
`;

const ErrorText = styled.p`
  margin-top: ${({ theme }) => theme.spacing.sm};

  color: ${({ theme }) => theme.colors.error};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;
