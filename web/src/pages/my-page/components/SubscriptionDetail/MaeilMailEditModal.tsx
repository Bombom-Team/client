import { Text, Button, Checkbox } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Track } from '../../types/subscribeNewsletters';

const TRACKS: Track[] = ['FE', 'BE'];

interface MaeilMailEditModalProps {
  initialTracks: Track[];
  isPending: boolean;
  onSave: (tracks: Track[]) => void;
  onClose: () => void;
}

const MaeilMailEditModal = ({
  initialTracks,
  isPending,
  onSave,
  onClose,
}: MaeilMailEditModalProps) => {
  const { t } = useTranslation();
  const [selectedTracks, setSelectedTracks] = useState(initialTracks);

  const handleToggleTrack = (track: Track) => {
    trackPostHogEvent('maeil_mail_track_changed', {
      step: track,
      enabled: !selectedTracks.includes(track),
    });
    setSelectedTracks((prev) =>
      prev.includes(track) ? prev.filter((t) => t !== track) : [...prev, track],
    );
  };

  return (
    <Container>
      <Title>{t('my.maeilMail.editTitle')}</Title>
      <TrackGrid>
        {TRACKS.map((value) => (
          <Checkbox
            key={value}
            id={`edit-track-${value}`}
            checked={selectedTracks.includes(value)}
            onChange={() => handleToggleTrack(value)}
          >
            {t(`my.maeilMail.tracks.${value}`)}
          </Checkbox>
        ))}
      </TrackGrid>
      <Text color="primaryBomBom" font="t4Regular">
        {t('my.maeilMail.selectAtLeastOne')}
        <br />
        {t('my.maeilMail.appliesNextIssue')}
      </Text>
      <ButtonWrapper>
        <ModalButton
          variant="filled"
          onClick={() => onSave(selectedTracks)}
          disabled={selectedTracks.length === 0 || isPending}
        >
          {t('my.maeilMail.edit')}
        </ModalButton>
        <ModalButton variant="outlined" onClick={onClose}>
          {t('my.maeilMail.cancel')}
        </ModalButton>
      </ButtonWrapper>
    </Container>
  );
};

export default MaeilMailEditModal;

const Container = styled.div`
  width: 100%;

  display: flex;
  gap: 20px;
  flex-direction: column;
  align-items: center;

  text-align: center;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

const TrackGrid = styled.div`
  display: flex;
  gap: 16px;
`;

const ButtonWrapper = styled.div`
  display: flex;
  gap: 12px;
  justify-content: center;
`;

const ModalButton = styled(Button)`
  height: 48px;
  min-width: 100px;
  border-radius: 8px;

  font: ${({ theme }) => theme.fonts.t5Regular};

  word-break: keep-all;
`;
