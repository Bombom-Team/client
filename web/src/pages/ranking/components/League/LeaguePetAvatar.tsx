import styled from '@emotion/styled';
import { getPetImageUrl } from '../../utils/petImage';

// 줄마다 다른 색이 돌아가며 나온다.
const AVATAR_BACKGROUNDS = [
  '#FFF1E6',
  '#EAF6EC',
  '#EEF0FB',
  '#FDF3D9',
  '#F3ECFA',
  '#E7F5F8',
] as const;

interface LeaguePetAvatarProps {
  petLevel: number | null;
  index: number;
  isMine: boolean;
}

const LeaguePetAvatar = ({ petLevel, index, isMine }: LeaguePetAvatarProps) => (
  <Container
    isMine={isMine}
    backgroundColor={
      AVATAR_BACKGROUNDS[index % AVATAR_BACKGROUNDS.length] ??
      AVATAR_BACKGROUNDS[0]
    }
  >
    <PetImage src={getPetImageUrl(petLevel)} alt="" />
  </Container>
);

export default LeaguePetAvatar;

const Container = styled.span<{ isMine: boolean; backgroundColor: string }>`
  overflow: hidden;
  width: 32px;
  height: 32px;
  border-radius: 50%;

  display: flex;
  flex-shrink: 0;
  align-items: flex-end;
  justify-content: center;

  background: ${({ isMine, backgroundColor, theme }) =>
    isMine ? theme.colors.primaryLight : backgroundColor};
`;

const PetImage = styled.img`
  width: 88%;
  height: 88%;

  object-fit: contain;
`;
