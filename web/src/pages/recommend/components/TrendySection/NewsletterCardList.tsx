import styled from '@emotion/styled';
import { createLink } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import ImageInfoCard from '@/components/ImageInfoCard/ImageInfoCard';
import { observeExposure, trackCardClick } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { createSlug } from '@/utils/url';
import type { Newsletter } from '@/types/newsletter';
import type { ReactNode } from 'react';

const MAEIL_MAIL_URL = 'https://maeilmail.bombom.news';

interface NewsletterCardListProps {
  newsletters: Newsletter[];
  showCountry: boolean;
  listId?: string;
  offset?: number;
  handleCardClick: (newsletter: Newsletter) => void;
  trailing?: ReactNode;
}

const NewsletterCardList = ({
  newsletters,
  showCountry,
  listId,
  offset = 0,
  handleCardClick,
  trailing,
}: NewsletterCardListProps) => {
  const { t } = useTranslation();
  return (
    <>
      {newsletters.map((newsletter, index) => {
        const fields = {
          newsletter_id: newsletter.newsletterId,
          position: offset + index + 1,
          section: 'trending' as const,
          list_id: listId,
        };
        const newsletterId = String(newsletter.newsletterId);
        const card = (
          <NewsletterCard
            imageUrl={newsletter.imageUrl ?? ''}
            title={newsletter.name}
            badge={
              showCountry &&
              newsletter.publicationCountry && (
                <CountryBadge>{newsletter.publicationCountry}</CountryBadge>
              )
            }
            description={newsletter.description}
            isSubscribed={newsletter.isSubscribed}
          />
        );

        return newsletter.source === 'MAEIL_MAIL' ? (
          <CardAnchor
            key={newsletter.newsletterId}
            href={MAEIL_MAIL_URL}
            ref={observeExposure('newsletter_impression', fields)}
            onClick={() => {
              trackPostHogEvent('newsletter_clicked', fields);
              handleCardClick(newsletter);
            }}
            aria-label={t('recommend.trendy.cardLabel', {
              name: newsletter.name,
            })}
          >
            {card}
          </CardAnchor>
        ) : (
          <CardLink
            key={newsletter.newsletterId}
            to="/newsletters/$newsletterId/$name"
            params={{
              newsletterId,
              name: createSlug(newsletter.name, newsletterId),
            }}
            ref={observeExposure('newsletter_impression', fields)}
            onClick={() => {
              trackCardClick('newsletter_clicked', fields);
              handleCardClick(newsletter);
            }}
            aria-label={t('recommend.trendy.cardLabel', {
              name: newsletter.name,
            })}
          >
            {card}
          </CardLink>
        );
      })}
      {trailing}
    </>
  );
};

export default NewsletterCardList;

const CardAnchor = styled.a`
  display: block;
`;

const CardLink = createLink(CardAnchor);

const NewsletterCard = styled(ImageInfoCard)`
  min-height: 80px;
  padding: 12px;
  border-radius: 16px;

  cursor: pointer;

  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    box-shadow: 0 8px 25px -8px rgb(0 0 0 / 12%);
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(-1px);
  }
`;

const CountryBadge = styled.span`
  padding: 0 4px;
  border-radius: 4px;

  background: ${({ theme }) => theme.colors.dividers};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t2Bold};
`;
