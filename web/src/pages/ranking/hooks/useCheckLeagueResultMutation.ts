import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postLeagueLastResultCheck } from '@/apis/league/league.api';
import { queries } from '@/apis/queries';

// 지난주 결과는 한 번만 보여 준다. 사용자가 기다리는 요청이 아니라 실패해도 알리지 않고, 다음에 들어왔을 때 다시 보여 준다.
export const useCheckLeagueResultMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postLeagueLastResultCheck,
    // 응답을 기다리는 동안 결과 화면이 다시 열리지 않도록 먼저 지운다.
    onMutate: () => {
      queryClient.setQueryData(queries.myLeague().queryKey, (myLeague) =>
        myLeague ? { ...myLeague, lastResult: null } : myLeague,
      );
    },
  });
};
