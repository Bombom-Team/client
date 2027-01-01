import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BOMI_BAD_REQUEST_MESSAGES } from '../constants/bomiErrorMessages';
import { BomiImageUploadError, getBomiErrorMessage } from '../utils/bomiError';
import { postBomiItem, postBomiItemImages } from '@/apis/bomi/bomi.api';
import { bomiQueries } from '@/apis/bomi/bomi.query';
import type { BomiItem, BomiItemImage, BomiSlot } from '@/apis/bomi/bomi.api';

interface CreateBomiItemVariables {
  name: string;
  slot: BomiSlot;
  isBasic: boolean;
  layers: (Omit<BomiItemImage, 'imageUrl'> & { file: File })[];
}

interface UseCreateBomiItemMutationParams {
  onCreated: (item: BomiItem) => void;
}

export const useCreateBomiItemMutation = ({
  onCreated,
}: UseCreateBomiItemMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      name,
      slot,
      isBasic,
      layers,
    }: CreateBomiItemVariables) => {
      let imageUrls: string[];
      try {
        ({ imageUrls } = await postBomiItemImages({
          slot,
          images: layers.map(({ file }) => file),
        }));
      } catch (error) {
        throw new BomiImageUploadError(error);
      }
      return postBomiItem({
        name,
        slot,
        isBasic,
        layers: layers.map(({ zIndex, role }, index) => ({
          imageUrl: imageUrls[index],
          zIndex,
          role,
        })),
      });
    },
    onSuccess: async (item) => {
      await queryClient.invalidateQueries({ queryKey: bomiQueries.all });
      alert(`${item.name}을(를) 추가했습니다.`);
      onCreated(item);
    },
    onError: (error) => {
      const isUploadError = error instanceof BomiImageUploadError;
      alert(
        getBomiErrorMessage(isUploadError ? error.original : error, {
          badRequestMessage: isUploadError
            ? BOMI_BAD_REQUEST_MESSAGES.uploadImages
            : BOMI_BAD_REQUEST_MESSAGES.createItem,
          fallbackMessage: '아이템을 추가하지 못했습니다.',
        }),
      );
    },
  });
};
