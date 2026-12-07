import { useWebViewRouting } from './useWebViewRouting';

// 알림 열림 기록에 useMutation을 쓰므로 QueryClientProvider 안에서 렌더링해야 한다.
const WebViewRoutingHandler = () => {
  useWebViewRouting();

  return null;
};

export default WebViewRoutingHandler;
