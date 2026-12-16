import styled from '@emotion/native';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { WebViewLoginFailure } from '@bombom/shared/webview';
import { showLoginFailureAlert } from './loginFailureAlert';

import { AppleIcon } from '@/components/icons/AppleIcon';
import { GoogleIcon } from '@/components/icons/GoogleIcon';
import { useAuth } from '@/contexts/AuthContext';
import { useWebView } from '@/contexts/WebViewContext';
import { useMessages } from '@/libs/i18n/messages';
import {
  captureNativeLoginFailure,
  type NativeLoginFailureReport,
} from '@/libs/sentry/nativeLoginReporting';
import {
  getNativeLoginFailure,
  loginWithApple,
  loginWithGoogle,
  type NativeLoginCredential,
  type NativeLoginProvider,
} from '@/utils/auth';
import { trackNative } from '@/libs/posthog';

const logo = require('@/app/assets/images/logo.png');

export interface LoginScreenProps {
  webLoginFailure?: WebViewLoginFailure | null;
  onWebLoginFailureHandled?: () => void;
}

export const LoginScreen = ({
  webLoginFailure,
  onWebLoginFailureHandled,
}: LoginScreenProps) => {
  const { showLogin } = useAuth();
  const { sendMessageToWeb } = useWebView();
  const loginInProgressRef = useRef(false);
  const handledWebLoginFailureRef = useRef<WebViewLoginFailure | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { login } = useMessages();

  const handleLogin = useCallback(
    async (provider: NativeLoginProvider): Promise<void> => {
      if (loginInProgressRef.current) return;
      loginInProgressRef.current = true;
      trackNative('login_started', { provider });
      setIsLoggingIn(true);

      const handleNativeLoginFailure = (failure: NativeLoginFailureReport) => {
        trackNative('login_failed', { provider });
        captureNativeLoginFailure(failure);
        if (__DEV__) {
          console.error(`${failure.provider} 로그인 실패:`, failure.reason);
        }
        showLoginFailureAlert({
          reason: failure.reason,
          onRetry: () => void handleLogin(provider),
        });
      };

      try {
        let credential: NativeLoginCredential | null;
        try {
          credential = await (provider === 'google'
            ? loginWithGoogle()
            : loginWithApple());
        } catch (error) {
          const failure = getNativeLoginFailure(provider, error);
          if (failure) handleNativeLoginFailure({ provider, ...failure });
          return;
        }

        if (!credential) return;

        const isDispatched = sendMessageToWeb({
          type:
            provider === 'google' ? 'GOOGLE_LOGIN_TOKEN' : 'APPLE_LOGIN_TOKEN',
          payload: {
            identityToken: credential.identityToken,
            authorizationCode: credential.authorizationCode,
            email: credential.email,
            name: credential.name ?? '',
          },
        });

        if (!isDispatched) {
          handleNativeLoginFailure({
            provider,
            stage: 'webview_dispatch',
            reason: 'webview_dispatch_failed',
          });
          return;
        }

        showLogin();
      } finally {
        loginInProgressRef.current = false;
        setIsLoggingIn(false);
      }
    },
    [sendMessageToWeb, showLogin],
  );

  useEffect(() => {
    if (
      !webLoginFailure ||
      handledWebLoginFailureRef.current === webLoginFailure
    )
      return;
    handledWebLoginFailureRef.current = webLoginFailure;
    onWebLoginFailureHandled?.();
    const { provider } = webLoginFailure;
    showLoginFailureAlert({
      reason: webLoginFailure.reason ?? 'token_exchange_failed',
      onRetry: provider ? () => void handleLogin(provider) : undefined,
    });
  }, [webLoginFailure, onWebLoginFailureHandled, handleLogin]);

  const handleGoogleLogin = () => handleLogin('google');
  const handleAppleLogin = () => handleLogin('apple');

  return (
    <Container>
      <StyledKeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <StyledScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={scrollViewContentStyle}
        >
          <MainCard>
            <GreetingWrapper>
              <LogoImage source={logo} accessibilityLabel={login.logoLabel} />
              <Title>{login.title}</Title>
              <Subtitle>{login.subtitle}</Subtitle>
            </GreetingWrapper>

            <Divider />

            <LoginButton
              ph-label="google-login"
              onPress={handleGoogleLogin}
              disabled={isLoggingIn}
              accessibilityRole="button"
              accessibilityState={{ disabled: isLoggingIn, busy: isLoggingIn }}
            >
              <GoogleIcon width={24} height={24} />
              <LoginButtonText>{login.google}</LoginButtonText>
            </LoginButton>

            {Platform.OS === 'ios' && (
              <LoginButton
                ph-label="apple-login"
                onPress={handleAppleLogin}
                disabled={isLoggingIn}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: isLoggingIn,
                  busy: isLoggingIn,
                }}
              >
                <AppleIcon width={24} height={24} />
                <LoginButtonText>{login.apple}</LoginButtonText>
              </LoginButton>
            )}

            <TermsText>
              {login.termsPrefix}
              <TermsLink>{login.termsOfService}</TermsLink>
              {login.termsConjunction}
              <TermsLink>{login.privacyPolicy}</TermsLink>
              {login.termsSuffix}
            </TermsText>
          </MainCard>
        </StyledScrollView>
      </StyledKeyboardAvoidingView>
    </Container>
  );
};

const Container = styled(SafeAreaView)`
  flex: 1;
  background-color: ${(props) => props.theme.colors.white};
`;

const StyledKeyboardAvoidingView = styled(KeyboardAvoidingView)`
  flex: 1;
`;

const StyledScrollView = styled(ScrollView)`
  flex: 1;
`;

const scrollViewContentStyle = {
  flexGrow: 1,
  paddingHorizontal: 28,
  paddingVertical: 28,
  justifyContent: 'center' as const,
  minHeight: Dimensions.get('window').height - 100,
};

const MainCard = styled.View`
  width: 100%;
  max-width: 420px;
  align-self: center;
  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const GreetingWrapper = styled.View`
  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const LogoImage = styled(Image)`
  width: 56px;
  height: 56px;
  border-radius: 16px;
`;

const Title = styled.Text`
  font-size: 28px;
  font-weight: 700;
  line-height: 38px;
  text-align: center;
  color: ${(props) => props.theme.colors.textPrimary};
  background-color: transparent;
`;

const Subtitle = styled.Text`
  width: 100%;
  max-width: 380px;
  color: ${(props) => props.theme.colors.textSecondary};
  font-size: 18px;
  font-weight: 400;
  text-align: center;
  line-height: 24px;
`;

const Divider = styled.View`
  width: 100%;
  height: 2px;
  margin: 16px 0;
  background-color: ${(props) => props.theme.colors.dividers};
  opacity: 0.3;
`;

const LoginButton = styled.TouchableOpacity`
  width: 100%;
  padding: 12px;
  border: 2px solid ${(props) => props.theme.colors.dividers};
  border-radius: 8px;
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: center;
  flex-direction: row;
  background-color: ${(props) => props.theme.colors.white};
`;

const LoginButtonText = styled.Text`
  font-size: 16px;
  font-weight: 400;
  color: ${(props) => props.theme.colors.black};
  text-align: center;
`;

const TermsText = styled.Text`
  color: ${(props) => props.theme.colors.textTertiary};
  font-size: 12px;
  text-align: center;
  line-height: 18px;
`;

const TermsLink = styled.Text`
  color: ${(props) => props.theme.colors.primaryBomBom};
`;
