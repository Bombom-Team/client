import styled from '@emotion/styled';
import { useId, type ChangeEventHandler } from 'react';
import { PUBLICATION_COUNTRIES } from './publicationCountries';
import {
  FormGroup,
  Label,
  Select,
} from '@/routes/_admin/newsletters/NewsletterFormStyles';

interface PublicationCountryFieldProps {
  value: string;
  onChange: ChangeEventHandler<HTMLSelectElement>;
  disabled?: boolean;
  isApproval?: boolean;
}

const PublicationCountryField = ({
  value,
  onChange,
  disabled,
  isApproval,
}: PublicationCountryFieldProps) => {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <FormGroup>
      <Label htmlFor={id} required>
        발행 국가
      </Label>
      <Select
        id={id}
        name="publicationCountry"
        value={value}
        onChange={onChange}
        aria-describedby={hintId}
        disabled={disabled}
        required
      >
        {!value && <option value="">발행 국가 선택</option>}
        {value && !PUBLICATION_COUNTRIES.has(value) && (
          <option disabled value={value}>
            기존 국가 유지 ({value})
          </option>
        )}
        {Array.from(PUBLICATION_COUNTRIES, ([code, name]) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </Select>
      <Hint id={hintId}>
        {isApproval && (
          <>
            발행 국가는 초안에 저장되지 않으며 승인할 때 적용됩니다.
            <br />
          </>
        )}
        목록에 없는 국가는 먼저 클라이언트에 국가명과 국기를 추가해 주세요.
      </Hint>
    </FormGroup>
  );
};

export default PublicationCountryField;

const Hint = styled.span`
  color: ${({ theme }) => theme.colors.gray600};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;
