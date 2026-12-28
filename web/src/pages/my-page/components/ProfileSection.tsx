import { Button, toast, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { postWithdraw } from '@/apis/auth/auth.api';
import { patchMemberInfo } from '@/apis/members/members.api';
import { clearRecapVisibility } from '@/apis/recap/recap.query';
import Divider from '@/components/Divider/Divider';
import InputField from '@/components/InputField/InputField';
import { useUserInfoValidation } from '@/hooks/useUserInfoValidation';
import { accountLocaleStorage } from '@/libs/i18n/accountLocaleStorage';
import { trackAction } from '@/libs/posthog/actions';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { syncPostHogMember } from '@/libs/posthog/syncPostHogMember';
import type { Gender } from '@/pages/signup/components/SignupCard.types';
import type { UserInfo } from '@/types/me';
import type { ApiError } from '@bombom/shared/apis';

interface ProfileSectionProps {
  userInfo: UserInfo;
}

const ProfileSection = ({ userInfo }: ProfileSectionProps) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const device = useDevice();
  const isMobile = device === 'mobile';

  const [nickname, setNickname] = useState(userInfo.nickname || '');
  const [birthDate, setBirthDate] = useState(userInfo.birthDate || '');
  const [gender, setGender] = useState<Gender>(userInfo.gender || 'NONE');

  const {
    nicknameError,
    birthDateError,
    validateNicknameField,
    validateBirthDateField,
    clearNicknameError,
    clearBirthDateError,
    formatBirthDate,
    setNicknameError,
    setBirthDateError,
  } = useUserInfoValidation();

  const { mutate: mutateWithdraw } = useMutation({
    mutationKey: ['withdraw'],
    meta: trackAction('withdrawal_completed', {}),
    mutationFn: postWithdraw,
    onSuccess: () => {
      window.gtag?.('set', { user_id: null });
      syncPostHogMember(null);
      // 로그아웃한 기기에는 계정 언어를 남기지 않는다
      accountLocaleStorage.remove();
      clearRecapVisibility(queryClient);
      window.location.reload();
    },
    onError: () => {
      toast.error(t('my.profile.withdrawFailed'));
    },
  });

  const { mutate: mutateMemberInfo, isPending: isMemberInfoUpdating } =
    useMutation({
      meta: trackAction('profile_updated', {
        nickname_changed: nickname !== userInfo.nickname,
        gender_changed: gender !== (userInfo.gender ?? 'NONE'),
        birth_date_changed: birthDate !== userInfo.birthDate,
      }),
      mutationFn: patchMemberInfo,
      onSuccess: () => {
        toast.success(t('my.profile.updated'));
        clearNicknameError();
        clearBirthDateError();
        queryClient.invalidateQueries({ queryKey: ['members', 'me'] });
      },
      onError: (error: ApiError) => {
        const errorMessage =
          error?.rawBody?.message || t('my.profile.updateFailed');
        setNicknameError(errorMessage);
      },
    });

  const handleNicknameChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNickname(value);
    validateNicknameField(value);
  };

  const handleBirthDateChange = (e: ChangeEvent<HTMLInputElement>) => {
    const formatted = formatBirthDate(e.target.value);
    setBirthDate(formatted);
    if (birthDateError) clearBirthDateError();
  };

  const handleBirthDateBlur = () => {
    validateBirthDateField(birthDate);
  };

  const handleGenderChange = (e: ChangeEvent<HTMLInputElement>) => {
    setGender(e.currentTarget.value as Gender);
  };

  const handleWithdrawClick = () => {
    trackPostHogEvent('withdrawal_started', {});
    const confirmWithdraw = confirm(t('my.profile.withdrawConfirm'));

    if (!confirmWithdraw)
      trackPostHogEvent('action_cancelled', {
        action: 'withdrawal_completed',
        step: 'confirm',
      });
    if (confirmWithdraw) {
      mutateWithdraw();
    }
  };

  const handleProfileUpdate = () => {
    if (!validateNicknameField(nickname)) return;

    if (!birthDate) {
      setBirthDateError(t('my.profile.birthDateRequired'));
      return;
    }

    if (!validateBirthDateField(birthDate)) {
      return;
    }

    mutateMemberInfo({
      nickname,
      birthDate,
      gender,
    });
  };

  const hasBirthDate = !!userInfo.birthDate;
  const hasGender = userInfo.gender && userInfo.gender !== 'NONE';

  const hasError = !!nicknameError || !!birthDateError;

  const hasNicknameChanged = nickname !== userInfo.nickname;
  const hasBirthDateChanged = birthDate !== userInfo.birthDate;
  const hasGenderChanged = gender !== (userInfo.gender || 'NONE');
  const hasChanges =
    hasNicknameChanged || hasBirthDateChanged || hasGenderChanged;

  return (
    <Container
      ref={observeExposure('my_page_section_viewed', { section: 'profile' })}
      isPC={device === 'pc'}
    >
      <Title>{t('my.tabs.profile')}</Title>
      <FormWrapper>
        <InputField
          name="nickname"
          label={t('my.profile.nickname')}
          inputValue={nickname}
          onInputChange={handleNicknameChange}
          placeholder={t('my.profile.nicknamePlaceholder')}
          errorString={nicknameError}
        />

        <FieldGroup>
          <Label>{t('my.profile.email')}</Label>
          <ValueText>{userInfo.email}</ValueText>
        </FieldGroup>

        {hasBirthDate ? (
          <FieldGroup>
            <Label>{t('my.profile.birthDate')}</Label>
            <DisabledText>{birthDate}</DisabledText>
          </FieldGroup>
        ) : (
          <InputField
            name="birthDate"
            label={t('my.profile.birthDate')}
            inputValue={birthDate}
            onInputChange={handleBirthDateChange}
            onBlur={handleBirthDateBlur}
            placeholder="YYYY-MM-DD"
            errorString={birthDateError}
          />
        )}

        <FieldGroup>
          <Label as="p">{t('my.profile.gender')}</Label>
          {hasGender ? (
            <DisabledText>
              {gender === 'MALE'
                ? t('my.profile.male')
                : gender === 'FEMALE'
                  ? t('my.profile.female')
                  : t('my.profile.none')}
            </DisabledText>
          ) : (
            <RadioGroup role="radiogroup">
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
                  {t('my.profile.male')}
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
                  {t('my.profile.female')}
                </RadioButtonLabel>
              </RadioItem>

              <RadioItem>
                <HiddenRadio
                  id="gender-none"
                  name="gender"
                  value="NONE"
                  type="radio"
                  checked={gender === 'NONE'}
                  onChange={handleGenderChange}
                />
                <RadioButtonLabel
                  selected={gender === 'NONE'}
                  htmlFor="gender-none"
                >
                  {t('my.profile.none')}
                </RadioButtonLabel>
              </RadioItem>
            </RadioGroup>
          )}
        </FieldGroup>

        <Button
          onClick={handleProfileUpdate}
          disabled={isMemberInfoUpdating || hasError || !hasChanges}
          style={{ marginLeft: 'auto' }}
        >
          {t('my.profile.update')}
        </Button>

        <Divider />

        <AccountActionWrapper>
          <WithdrawButton type="button" onClick={handleWithdrawClick}>
            {t('my.profile.withdraw')}
          </WithdrawButton>
          {isMobile && (
            <PrivacyPolicyLink to="/privacy-policy">
              {t('my.profile.privacyPolicy')}
            </PrivacyPolicyLink>
          )}
        </AccountActionWrapper>
      </FormWrapper>
    </Container>
  );
};

export default ProfileSection;

// 모바일은 마이페이지에서 들어가는 화면들과 제목 아래 간격(20px)을 맞춘다
const Container = styled.div<{ isPC: boolean }>`
  max-width: 400px;

  display: flex;
  gap: ${({ isPC }) => (isPC ? 16 : 20)}px;
  flex-direction: column;
`;

const FormWrapper = styled.div`
  display: flex;
  gap: 16px;
  flex-direction: column;
`;

const Title = styled.h2`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t9Bold};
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

const ValueText = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};

  user-select: text;
`;

const DisabledText = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};

  user-select: text;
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

const RadioButtonLabel = styled.label<{
  selected: boolean;
}>`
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

  cursor: pointer;

  transition: all 0.2s ease;
  user-select: none;

  &:hover {
    border-color: ${({ theme, selected }) =>
      selected ? 'transparent' : theme.colors.primaryBomBom};
  }
`;

const WithdrawButton = styled.button`
  width: fit-content;

  display: flex;
  align-items: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};

  &:hover {
    text-decoration: underline;
  }
`;

const AccountActionWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const PrivacyPolicyLink = styled(Link)`
  width: fit-content;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};

  &:hover {
    text-decoration: underline;
  }
`;
