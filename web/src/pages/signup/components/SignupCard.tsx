import { useDevice, Checkbox } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useSearch } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useSignupMutation } from '../hooks/useSignupMutation';
import { ExternalLink } from '@/components/ExternalLink/ExternalLink';
import InputField from '@/components/InputField/InputField';
import Tooltip from '@/components/Tooltip/Tooltip';
import { useSessionStorageState } from '@/hooks/useSessionStorageState';
import { useUserInfoValidation } from '@/hooks/useUserInfoValidation';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Gender } from './SignupCard.types';
import type { Device } from '@bombom/shared/ui-web';
import type { ChangeEvent, FormEvent } from 'react';
import HelpIcon from '#/assets/svg/help.svg';

const EMAIL_DOMAIN = '@bombom.news';
const SIGNUP_ACCOUNT_STORAGE_KEY = 'signup-account';

type SignupAccount = {
  nickname: string;
  emailPart: string;
};

const SignupCard = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const { email: emailParam, name: nameParam } = useSearch({ from: '/signup' });
  const termsUrl = `${window.location.origin}/privacy-policy?from=signup`;
  const [storedSignupAccount, setStoredSignupAccount] =
    useSessionStorageState<SignupAccount | null>(
      SIGNUP_ACCOUNT_STORAGE_KEY,
      null,
    );
  const signupAccount =
    emailParam || nameParam
      ? {
          nickname: nameParam ?? '',
          emailPart: emailParam ?? '',
        }
      : storedSignupAccount;

  const nickname = signupAccount?.nickname ?? '';
  const emailPart = signupAccount?.emailPart ?? '';
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<Gender>('NONE');
  const [emailHelpOpened, setEmailHelpOpened] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const emailHelpButtonRef = useRef<HTMLButtonElement>(null);

  const {
    birthDateError,
    validateBirthDateField,
    clearBirthDateError,
    formatBirthDate,
  } = useUserInfoValidation();

  const email = `${emailPart.trim()}${EMAIL_DOMAIN}`;
  const isFormValid =
    nickname && emailPart && (!birthDate || !birthDateError) && termsAgreed;

  const { mutate: signup } = useSignupMutation({
    nickname,
    email,
    gender,
    birthDate,
    onSignupSuccess: () => {
      setStoredSignupAccount(null);
    },
  });

  const handleBirthDateBlur = () => {
    validateBirthDateField(birthDate);
  };

  const handleBirthDateChange = (e: ChangeEvent<HTMLInputElement>) => {
    const target = e.currentTarget;
    const formatted = formatBirthDate(target.value);
    setBirthDate(formatted);
    if (birthDateError) clearBirthDateError();
  };

  const handleGenderChange = (e: ChangeEvent<HTMLInputElement>) => {
    setGender(e.currentTarget.value as Gender);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    trackPostHogEvent('sign_up_submitted', {});
    signup();
  };

  const openEmailHelp = () => setEmailHelpOpened(true);
  const closeEmailHelp = () => setEmailHelpOpened(false);

  const handleTermsChange = (e: ChangeEvent<HTMLInputElement>) => {
    trackPostHogEvent('signup_terms_changed', { enabled: e.target.checked });
    setTermsAgreed(e.target.checked);
  };

  useEffect(() => {
    if (!emailParam && !nameParam) return;

    setStoredSignupAccount({
      nickname: nameParam ?? '',
      emailPart: emailParam ?? '',
    });
    setBirthDate('');
    setGender('NONE');
    setTermsAgreed(false);

    const cleanUrl = window.location.pathname;
    window.history.replaceState({}, '', cleanUrl);
  }, [emailParam, nameParam, setStoredSignupAccount]);

  return (
    <Container device={device}>
      <SignupForm onSubmit={handleSubmit}>
        <HeaderWrapper>
          <Title>{t('signup.title')}</Title>
          <Description>{t('signup.description')}</Description>
        </HeaderWrapper>

        <AccountInfoSection>
          <AccountInfoTitle>{t('signup.accountInfo')}</AccountInfoTitle>

          <AccountInfoBox>
            <AccountInfoRow>
              <AccountInfoLabel>{t('signup.nickname')}</AccountInfoLabel>
              <AccountInfoValue>{nickname}</AccountInfoValue>
            </AccountInfoRow>

            <AccountInfoDivider />

            <AccountInfoRow>
              <LabelRow>
                <AccountInfoLabel>{t('signup.email')}</AccountInfoLabel>
                <TooltipButton
                  type="button"
                  aria-label={t('signup.emailHelpLabel')}
                  aria-expanded={emailHelpOpened}
                  aria-describedby="email-why-tooltip"
                  onMouseEnter={openEmailHelp}
                  onMouseLeave={closeEmailHelp}
                  onFocus={openEmailHelp}
                  onBlur={closeEmailHelp}
                  ref={emailHelpButtonRef}
                >
                  <EmailHelpIcon aria-hidden="true" />
                </TooltipButton>
                <InfoText>{t('signup.emailInfo')}</InfoText>

                <Tooltip
                  id="email-help-tooltip"
                  opened={emailHelpOpened}
                  anchorRef={emailHelpButtonRef}
                >
                  <Trans
                    i18nKey="signup.emailHelp"
                    values={{ domain: EMAIL_DOMAIN }}
                    components={{ b: <b />, br: <br /> }}
                  />
                </Tooltip>
              </LabelRow>
              <AccountInfoValue>{emailPart + EMAIL_DOMAIN}</AccountInfoValue>
            </AccountInfoRow>
          </AccountInfoBox>
        </AccountInfoSection>

        <InputField
          name={t('signup.birthDate')}
          label={t('signup.birthDate')}
          inputValue={birthDate}
          onInputChange={handleBirthDateChange}
          onBlur={handleBirthDateBlur}
          errorString={birthDateError}
          placeholder="YYYY-MM-DD"
        />

        <FieldGroup>
          <Label as="p">{t('signup.gender')}</Label>
          <RadioGroup role="radiogroup" aria-describedby="gender-hint">
            <RadioItem>
              <HiddenRadio
                id="gender-male"
                name="gender"
                value="MALE"
                type="radio"
                checked={gender === 'MALE'}
                onChange={handleGenderChange}
              />
              <RadioButtonLabel
                selected={gender === 'MALE'}
                htmlFor="gender-male"
              >
                {t('signup.male')}
              </RadioButtonLabel>
            </RadioItem>

            <RadioItem>
              <HiddenRadio
                id="gender-female"
                name="gender"
                value="FEMALE"
                type="radio"
                checked={gender === 'FEMALE'}
                onChange={handleGenderChange}
              />
              <RadioButtonLabel
                selected={gender === 'FEMALE'}
                htmlFor="gender-female"
              >
                {t('signup.female')}
              </RadioButtonLabel>
            </RadioItem>
          </RadioGroup>
        </FieldGroup>

        <Checkbox
          id="terms-checkbox"
          checked={termsAgreed}
          onChange={handleTermsChange}
        >
          <TermsText>
            {t('signup.terms')}
            <RequiredText>
              (<RequiredMark>*</RequiredMark>
              {t('signup.required')})
            </RequiredText>
            <ViewTermsLink to={termsUrl} openInNewTab>
              {t('signup.viewTerms')}
            </ViewTermsLink>
          </TermsText>
        </Checkbox>

        <SubmitButton type="submit" disabled={!isFormValid}>
          {t('signup.submit')}
        </SubmitButton>
      </SignupForm>
    </Container>
  );
};

export default SignupCard;

const Container = styled.div<{ device: Device }>`
  width: min(100%, 420px);
  padding: ${({ device }) => (device === 'mobile' ? '28px 24px' : '48px 40px')};

  background-color: ${({ theme }) => theme.colors.white};

  ${({ device }) =>
    device !== 'mobile' &&
    `
    border-radius: 20px;
  `}
`;

const SignupForm = styled.form`
  display: flex;
  gap: 16px;
  flex-direction: column;
`;

const HeaderWrapper = styled.div`
  display: flex;
  gap: 6px;
  flex-direction: column;
`;

const Title = styled.h4`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const FieldGroup = styled.div`
  width: fit-content;

  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const Label = styled.label`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const AccountInfoSection = styled.section`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const AccountInfoTitle = styled.h5`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Bold};
`;

const AccountInfoBox = styled.div`
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 12px;

  display: flex;
  gap: 16px;
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.backgroundHover};
`;

const AccountInfoRow = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const AccountInfoLabel = styled.span`
  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;

const AccountInfoValue = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};

  user-select: text;
`;

const AccountInfoDivider = styled.div`
  height: 1px;
  background-color: ${({ theme }) => theme.colors.dividers};
`;

const LabelRow = styled.div`
  position: relative;

  display: inline-flex;
  gap: 6px;
  align-items: center;
`;

const TooltipButton = styled.button`
  width: 18px;
  height: 18px;
  padding: 0;
  border: none;
  border-radius: 50%;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  background: ${({ theme }) => theme.colors.disabledBackground};
  color: ${({ theme }) => theme.colors.textSecondary};

  cursor: help;

  &:focus {
    outline: none;
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primaryLight};
  }
`;

const InfoText = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const EmailHelpIcon = styled(HelpIcon)`
  width: 12px;
  height: 12px;
  border-radius: 50%;

  flex: none;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const SubmitButton = styled.button`
  width: 100%;
  height: 48px;
  border: none;
  border-radius: 12px;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t6Bold};

  transition:
    transform 0.06s ease,
    box-shadow 0.2s ease,
    filter 0.2s ease;

  &:hover {
    box-shadow: 0 10px 20px -10px rgb(0 0 0 / 25%);
    filter: brightness(1.02);
  }

  &:active {
    transform: translateY(1px);
  }

  &:disabled {
    box-shadow: none;

    background: ${({ theme }) => theme.colors.disabledBackground};
    color: ${({ theme }) => theme.colors.disabledText};

    cursor: not-allowed;
  }
`;

const RadioGroup = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const RadioItem = styled.div`
  position: relative;
`;

const HiddenRadio = styled.input`
  position: absolute;
  width: 100%;
  height: 100%;
  margin: 0;

  appearance: none;
  inset: 0;
  opacity: 0;
  pointer-events: none;

  &:focus-visible + label {
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primaryLight};
  }
`;

const RadioButtonLabel = styled.label<{ selected: boolean }>`
  min-width: 60px;
  padding: 10px 12px;
  border: 2px solid
    ${({ theme, selected }) => (selected ? 'transparent' : theme.colors.stroke)};
  border-radius: 12px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ selected, theme }) =>
    selected ? theme.colors.primaryBomBom : theme.colors.white};
  color: ${({ selected, theme }) =>
    selected ? theme.colors.white : theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;

  user-select: none;
`;

const TermsText = styled.span`
  display: flex;
  gap: 4px 8px;
  flex-wrap: wrap;
  align-items: center;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  a {
    color: ${({ theme }) => theme.colors.textPrimary};
    text-decoration: underline;

    &:hover {
      color: ${({ theme }) => theme.colors.textSecondary};
    }
  }
`;

const ViewTermsLink = styled(ExternalLink)`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  &:hover {
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const RequiredMark = styled.span`
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const RequiredText = styled.span``;
