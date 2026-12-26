import {
  queryOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  getInquirySettings,
  patchInquirySettings,
} from './inquirySettings.api';

export const inquirySettingsQueries = {
  all: ['inquirySettings'] as const,

  detail: () =>
    queryOptions({
      queryKey: ['inquirySettings'] as const,
      queryFn: getInquirySettings,
    }),
};

export const useUpdateInquirySettingsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: patchInquirySettings,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: inquirySettingsQueries.all }),
  });
};
