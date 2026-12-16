import { getAppLocale, useAppLocale, type AppLocale } from './appLocale';

const KO_MESSAGES = {
  login: {
    logoLabel: '봄봄 로고',
    title: '봄봄에 오신 걸 환영해요',
    subtitle:
      '당신의 하루에 찾아오는 작은 설렘\n뉴스레터를 한 곳에서 쉽게 관리하세요',
    google: 'Google로 시작하기',
    apple: 'Apple로 시작하기',
    // 약관 안내는 링크 두 개를 사이에 두고 문장이 이어진다
    termsPrefix: '로그인하시면 봄봄의 ',
    termsOfService: '서비스 약관',
    termsConjunction: '과 ',
    privacyPolicy: '개인정보 처리방침',
    termsSuffix: '에\n동의하는 것으로 간주됩니다.',
  },
  loginFailure: {
    guides: {
      retry: {
        title: '로그인을 완료하지 못했어요',
        message:
          '잠시 후 다시 시도해주세요. 같은 문제가 계속되면 문의하기로 알려주세요.',
      },
      credential: {
        title: '로그인을 완료하지 못했어요',
        message:
          '로그인 정보를 확인하는 중 문제가 생겼어요. 문의하기로 알려주세요.',
      },
      playServices: {
        title: 'Google Play 서비스를 확인해주세요',
        message:
          'Google Play 서비스를 최신 버전으로 업데이트한 뒤 다시 로그인해주세요. Google Play 서비스를 지원하지 않는 기기에서는 Google 로그인을 사용할 수 없어요.',
      },
      appleUnavailable: {
        title: 'Apple 로그인을 사용할 수 없어요',
        message:
          '이 기기에서는 Apple 로그인을 지원하지 않아요. Apple 로그인 지원 기기에서 다시 시도해주세요.',
      },
      webviewDispatch: {
        title: '로그인을 완료하지 못했어요',
        message:
          '앱을 종료한 뒤 다시 열어주세요. 같은 문제가 계속되면 문의하기로 알려주세요.',
      },
      network: {
        title: '인터넷 연결을 확인해주세요',
        message: 'Wi-Fi 또는 모바일 데이터에 연결한 뒤 다시 시도해주세요.',
      },
      reauthentication: {
        title: '다시 로그인이 필요해요',
        message: '계정 확인을 위해 다시 로그인해주세요.',
      },
      serverUnavailable: {
        title: '지금은 로그인할 수 없어요',
        message: '서비스에 일시적인 문제가 있어요. 잠시 후 다시 시도해주세요.',
      },
      tooManyRequests: {
        title: '잠시 후 다시 시도해주세요',
        message: '로그인 시도가 잠시 제한됐어요. 잠시 후 다시 시도해주세요.',
      },
    },
    supportUnavailableTitle: '문의 페이지를 열 수 없어요',
    supportUnavailableMessage: (email: string) =>
      `고객센터(${email})로 로그인 방법과 문제가 발생한 상황을 알려주세요.`,
    contact: '문의하기',
    close: '닫기',
    confirm: '확인',
    retryLogin: '다시 로그인',
  },
  forceUpdate: {
    title: '더 나은 봄봄을 위해 업데이트가 필요해요',
    description:
      '새로운 기능과 안정성 개선이 포함된 최신 버전으로 업데이트해주세요.',
    button: '지금 업데이트',
    storeErrorTitle: '오류',
    storeErrorMessage: '스토어를 열 수 없습니다. 잠시 후 다시 시도해주세요.',
  },
  webLoadError: {
    title: '페이지를 불러오지 못했어요',
    message: '네트워크 연결을 확인하고 다시 시도해 주세요.',
    close: '닫기',
    retry: '다시 시도',
  },
  exitApp: {
    title: '앱 종료',
    message: '앱을 종료하시겠습니까?',
    cancel: '취소',
    exit: '종료',
  },
  saveImage: {
    permissionTitle: '권한 필요',
    permissionMessage: '이미지를 저장하려면 갤러리 접근 권한이 필요합니다.',
    savedTitle: '저장 완료',
    savedMessage: '이미지가 갤러리에 저장되었습니다.',
    failedTitle: '저장 실패',
    failedMessage: '이미지 저장 중 오류가 발생했습니다.',
  },
  notificationChannel: {
    defaultName: '기본 알림',
  },
};

type AppMessages = typeof KO_MESSAGES;

const EN_MESSAGES: AppMessages = {
  login: {
    logoLabel: 'BomBom logo',
    title: 'Welcome to BomBom',
    subtitle:
      'A little delight that finds you every day\nManage all your newsletters in one place',
    google: 'Continue with Google',
    apple: 'Continue with Apple',
    termsPrefix: 'By logging in, you agree to BomBom’s ',
    termsOfService: 'Terms of Service',
    termsConjunction: ' and ',
    privacyPolicy: 'Privacy Policy',
    termsSuffix: '.',
  },
  loginFailure: {
    guides: {
      retry: {
        title: 'We couldn’t log you in',
        message:
          'Please try again in a moment. If the problem continues, let us know with Contact us.',
      },
      credential: {
        title: 'We couldn’t log you in',
        message:
          'Something went wrong while checking your login details. Please let us know with Contact us.',
      },
      playServices: {
        title: 'Check Google Play services',
        message:
          'Update Google Play services to the latest version and log in again. Google login isn’t available on devices without Google Play services.',
      },
      appleUnavailable: {
        title: 'Apple login isn’t available',
        message:
          'This device doesn’t support Apple login. Please try again on a device that supports it.',
      },
      webviewDispatch: {
        title: 'We couldn’t log you in',
        message:
          'Close the app and open it again. If the problem continues, let us know with Contact us.',
      },
      network: {
        title: 'Check your internet connection',
        message: 'Connect to Wi-Fi or mobile data and try again.',
      },
      reauthentication: {
        title: 'Please log in again',
        message: 'Log in again to verify your account.',
      },
      serverUnavailable: {
        title: 'Login is unavailable right now',
        message:
          'The service is having a temporary problem. Please try again in a moment.',
      },
      tooManyRequests: {
        title: 'Please try again in a moment',
        message:
          'Login attempts are temporarily limited. Please try again in a moment.',
      },
    },
    supportUnavailableTitle: 'We couldn’t open the contact page',
    supportUnavailableMessage: (email: string) =>
      `Email us at ${email} with how you logged in and what happened.`,
    contact: 'Contact us',
    close: 'Close',
    confirm: 'OK',
    retryLogin: 'Log in again',
  },
  forceUpdate: {
    title: 'Update BomBom for a better experience',
    description:
      'Please update to the latest version for new features and stability improvements.',
    button: 'Update now',
    storeErrorTitle: 'Error',
    storeErrorMessage: 'We couldn’t open the store. Please try again later.',
  },
  webLoadError: {
    title: 'We couldn’t load the page',
    message: 'Check your network connection and try again.',
    close: 'Close',
    retry: 'Try again',
  },
  exitApp: {
    title: 'Exit app',
    message: 'Do you want to exit the app?',
    cancel: 'Cancel',
    exit: 'Exit',
  },
  saveImage: {
    permissionTitle: 'Permission needed',
    permissionMessage: 'Allow access to your photos to save the image.',
    savedTitle: 'Saved',
    savedMessage: 'The image was saved to your photos.',
    failedTitle: 'Couldn’t save',
    failedMessage: 'Something went wrong while saving the image.',
  },
  notificationChannel: {
    defaultName: 'Default notifications',
  },
};

const MESSAGES: Record<AppLocale, AppMessages> = {
  ko: KO_MESSAGES,
  en: EN_MESSAGES,
};

// 알림창처럼 렌더링 밖에서 띄우는 문구는 띄우는 시점의 언어로 읽는다
export const getMessages = () => MESSAGES[getAppLocale()];

// 화면 문구는 언어가 바뀌면 다시 렌더링한다
export const useMessages = () => MESSAGES[useAppLocale()];

export type LoginFailureGuideKey = keyof AppMessages['loginFailure']['guides'];
