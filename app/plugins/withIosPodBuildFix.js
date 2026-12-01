const { withPodfile } = require('@expo/config-plugins');

const MARKER = '# withIosPodBuildFix';
const MIN_DEPLOYMENT_TARGET = '15.1';

// Xcode 26 이상에서 Pod 빌드가 실패하는 두 가지를 Podfile의 post_install에서 고친다.
// 1. deployment target이 15.0 미만인 Pod(Firebase·Google 계열, Sentry 등)은 빌드 오류가 난다.
// 2. fmt 11.0.2의 consteval 코드가 새 clang에서 컴파일되지 않는다. C++17로 빌드하면 fmt가 consteval을 쓰지 않는다.
// React Native의 post_install이 C++ 표준을 다시 지정하므로 그 호출 뒤에 넣는다.
const POD_BUILD_FIX = `
    ${MARKER}
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |build_configuration|
        build_settings = build_configuration.build_settings
        if build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_s.to_f < ${MIN_DEPLOYMENT_TARGET}
          build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '${MIN_DEPLOYMENT_TARGET}'
        end
        if target.name == 'fmt'
          build_settings['CLANG_CXX_LANGUAGE_STANDARD'] = 'c++17'
        end
      end
    end`;

const addPodBuildFix = (podfile) => {
  if (podfile.includes(MARKER)) return podfile;

  const lines = podfile.split('\n');
  const postInstallIndex = lines.findIndex((line) =>
    /^\s*post_install do \|installer\|/.test(line),
  );
  const reactNativePostInstallIndex = lines.findIndex(
    (line, index) =>
      index > postInstallIndex && /^\s*react_native_post_install\(/.test(line),
  );
  const callEndIndex = lines.findIndex(
    (line, index) => index > reactNativePostInstallIndex && /^\s*\)\s*$/.test(line),
  );

  if (
    postInstallIndex === -1 ||
    reactNativePostInstallIndex === -1 ||
    callEndIndex === -1
  ) {
    throw new Error(
      'withIosPodBuildFix: Podfile에서 react_native_post_install 호출을 찾지 못했습니다.',
    );
  }

  lines.splice(callEndIndex + 1, 0, POD_BUILD_FIX);

  return lines.join('\n');
};

module.exports = function withIosPodBuildFix(config) {
  return withPodfile(config, (config) => {
    config.modResults.contents = addPodBuildFix(config.modResults.contents);

    return config;
  });
};
