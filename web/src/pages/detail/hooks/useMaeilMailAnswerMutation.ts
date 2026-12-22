import { useMutation } from '@tanstack/react-query';
import { postMaeilMailAnswer } from '@/apis/maeilMail/maeilMail.api';
import { trackAction } from '@/libs/posthog/actions';

export const useMaeilMailAnswerMutation = () => {
  return useMutation({
    meta: trackAction('maeil_mail_answer_submitted', {}),
    mutationFn: postMaeilMailAnswer,
  });
};
