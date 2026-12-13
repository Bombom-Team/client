import { ApiError } from '@bombom/shared/apis';
import { toast } from '@bombom/shared/ui-web';
import { useMutation } from '@tanstack/react-query';
import { t } from 'i18next';
import { uploadInquiryImages } from '@/apis/inquiry/inquiry.api';

export const useInquiryImagesUploadMutation = () =>
  useMutation({
    mutationFn: (images: File[]) => uploadInquiryImages(images),
    onError: (error) => {
      toast.error(
        error instanceof ApiError && error.message
          ? error.message
          : t('support.inquiry.message.uploadFailed'),
      );
    },
  });
