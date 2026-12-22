import { Flex, Text, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

const UnregisteredState = () => {
  const { t } = useTranslation();
  const device = useDevice();

  return (
    <Flex direction="column" gap={device === 'mobile' ? 12 : 16} align="center">
      <Text
        font={device === 'mobile' ? 't10Bold' : 't11Bold'}
        color="textPrimary"
      >
        {t('event.queue.unregistered.title')}
      </Text>
      <Description
        font={device === 'mobile' ? 't6Regular' : 't7Regular'}
        color="textPrimary"
      >
        {t('event.queue.unregistered.description')}
      </Description>

      <Flex
        direction="column"
        align="flex-start"
        gap={device === 'mobile' ? 8 : 4}
      >
        <Caution
          font={device === 'mobile' ? 't5Regular' : 't6Regular'}
          color="textSecondary"
        >
          {t('event.queue.unregistered.caution')}
        </Caution>
      </Flex>
    </Flex>
  );
};

export default UnregisteredState;

const Description = styled(Text)`
  text-align: center;
`;

const Caution = styled(Text)`
  line-height: 1.4;
`;
