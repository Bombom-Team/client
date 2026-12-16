import { useEffect } from 'react';
import { trackOnce } from './visit';
import type { ProductEvent, ProductProperties } from './events';

export const useTrackedView = (
  name: ProductEvent,
  properties: ProductProperties = {},
  ready = true,
) => {
  useEffect(() => {
    if (ready) trackOnce(name, properties);
  }, [name, properties, ready]);
};
