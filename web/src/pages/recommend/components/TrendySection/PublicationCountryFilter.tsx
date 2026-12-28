import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Check, ChevronDown } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { hasFlag } from './publicationCountries';
import { useClickOutsideRef } from '@/hooks/useClickOutsideRef';
import { useLocale } from '@/libs/i18n/useLocale';

interface PublicationCountryFilterProps {
  countries: string[];
  value?: string;
  onChange: (country?: string) => void;
}

const PublicationCountryFilter = ({
  countries,
  value,
  onChange,
}: PublicationCountryFilterProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const regionNames = useMemo(() => {
    if (!Intl.DisplayNames?.supportedLocalesOf([locale]).length) return;
    return new Intl.DisplayNames(locale, { type: 'region', fallback: 'none' });
  }, [locale]);
  const isMobile = useDevice() !== 'pc';
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useClickOutsideRef<HTMLDivElement>(
    isOpen ? () => setIsOpen(false) : null,
  );

  const handleClose = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const getCountryName = (country?: string) => {
    if (!country) return t('recommend.trendy.countries.all');
    return (
      regionNames?.of(country) ??
      (hasFlag(country) ? t(`recommend.trendy.countries.${country}`) : country)
    );
  };

  const renderCountry = (country?: string, isTrigger = false) => (
    <CountryName>
      {isTrigger ? (
        <>
          <FullName>{getCountryName(country)}</FullName>
          <ShortName>
            {country === 'GB' ? 'UK' : (country ?? t('recommend.trendy.all'))}
          </ShortName>
        </>
      ) : (
        getCountryName(country)
      )}
      {country && hasFlag(country) && (
        <Flag src={`/assets/svg/flags/${country.toLowerCase()}.svg`} alt="" />
      )}
    </CountryName>
  );

  return (
    <Container
      ref={containerRef}
      onKeyDown={(event) => {
        if (isOpen && event.key === 'Escape') handleClose();
      }}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setIsOpen(false);
      }}
    >
      <Trigger
        type="button"
        ref={triggerRef}
        aria-expanded={isOpen}
        aria-label={`${t('recommend.trendy.country')} ${getCountryName(value)}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Label isMobile={isMobile}>
          <CountryLabel>{t('recommend.trendy.country')}</CountryLabel>
          {renderCountry(value, true)}
        </Label>
        <ChevronDown size={14} aria-hidden />
      </Trigger>
      {isOpen && (
        <Menu role="group" aria-label={t('recommend.trendy.countryTitle')}>
          <MenuTitle>{t('recommend.trendy.countryTitle')}</MenuTitle>
          {[undefined, ...countries].map((country) => (
            <Option
              key={country ?? 'all'}
              type="button"
              aria-pressed={value === country}
              onClick={() => {
                onChange(country);
                handleClose();
              }}
            >
              {renderCountry(country)}
              {value === country && <Check size={16} aria-hidden />}
            </Option>
          ))}
        </Menu>
      )}
    </Container>
  );
};

export default PublicationCountryFilter;

const Container = styled.div`
  position: relative;
  margin-left: auto;

  flex-shrink: 0;
`;

const Trigger = styled.button`
  min-height: 40px;
  padding: 8px 15px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 16px;

  display: flex;
  gap: 10px;
  align-items: center;

  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};
  white-space: nowrap;

  cursor: pointer;

  @container (max-width: 375px) {
    padding-inline: 11px;
    gap: 8px;
  }

  @container (max-width: 300px) {
    padding-inline: 5px;
    gap: 4px;
  }

  @container (width < 14rem) {
    min-height: 44px;
    padding-inline: 6px;

    gap: 4px;
  }

  & > svg {
    flex-shrink: 0;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  &[aria-expanded='true'] {
    background: ${({ theme }) => theme.colors.primaryInfo};
    border-color: ${({ theme }) => theme.colors.primaryBomBom};

    svg {
      transform: rotate(180deg);
    }
  }
`;

const Label = styled.span<{ isMobile: boolean }>`
  display: flex;
  gap: ${({ isMobile }) => (isMobile ? '4px' : '8px')};
  flex-direction: ${({ isMobile }) => (isMobile ? 'column' : 'row')};
  align-items: ${({ isMobile }) => (isMobile ? 'flex-start' : 'baseline')};

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Bold};

  & > span:last-child {
    color: ${({ theme }) => theme.colors.textPrimary};
    font: ${({ theme }) => theme.fonts.t5Bold};

    @container (max-width: 375px) {
      gap: 6px;
      font: ${({ theme }) => theme.fonts.t4Bold};

      img {
        width: 18px;
        height: 13.5px;
      }
    }
  }
`;

const CountryLabel = styled.span`
  @container (width < 14rem) {
    display: none;
  }
`;

const FullName = styled.span`
  @container (width < 19.75rem) {
    display: none;
  }
`;

const ShortName = styled.span`
  display: none;

  @container (width < 19.75rem) {
    display: inline;
  }
`;

const CountryName = styled.span`
  display: inline-flex;
  gap: 7px;
  align-items: center;
`;

const Flag = styled.img`
  width: 20px;
  height: 15px;
  box-shadow: 0 0 0 1px rgb(0 0 0 / 8%);

  flex-shrink: 0;
`;

const Menu = styled.div`
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  z-index: ${({ theme }) => theme.zIndex.elevated};
  width: min(212px, 65vw);
  max-height: min(270px, 45vh);
  padding: 8px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 16px;
  box-shadow: 0 8px 24px rgb(0 0 0 / 12%);

  background: ${({ theme }) => theme.colors.white};

  overflow-y: auto;
  overscroll-behavior: contain;
`;

const MenuTitle = styled.div`
  padding: 8px 12px;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Bold};
`;

const Option = styled.button`
  width: 100%;
  min-height: 44px;
  padding: 8px 12px;
  border: none;
  border-radius: 12px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  background: transparent;
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.dividers};
  }

  &[aria-pressed='true'] {
    background: ${({ theme }) => theme.colors.primaryInfo};
    font: ${({ theme }) => theme.fonts.t5Bold};
  }
`;
