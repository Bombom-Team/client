import path from 'path';
import { sentryWebpackPlugin } from '@sentry/webpack-plugin';
import { tanstackRouter } from '@tanstack/router-plugin/webpack';
import CopyWebpackPlugin from 'copy-webpack-plugin';
import dotenv from 'dotenv';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import { SwcMinifyWebpackPlugin } from 'swc-minify-webpack-plugin';
import webpack from 'webpack';
import 'webpack-dev-server';
import { appendLlmsLinks } from './scripts/llms';
import { createPrerenderPlugin } from './scripts/prerender';
import { appendDynamicUrls } from './scripts/sitemap';

dotenv.config();
dotenv.config({ path: '.env.local' });

const CLIENT_ENV_KEYS = [
  'API_BASE_URL',
  'API_BASE_URL_EVENT',
  'API_BASE_URL_NOTIFICATION',
  'API_TOKEN',
  'SENTRY_DSN',
  'SENTRY_RELEASE',
  'CLARITY_PROJECT_ID',
  'POSTHOG_PROJECT_TOKEN',
  'MONITORING_STATUS_URL',
  'CAPTCHA_SITE_KEY',
  'ENABLE_I18N',
];

type Env = Record<string, string>;
type Mode = 'development' | 'production';
type Argv = { mode: Mode };

export default (env: Env, argv: Argv) => {
  const isProduction = argv.mode === 'production';

  const config: webpack.Configuration = {
    mode: argv.mode,
    entry: './src/main.tsx',
    devtool: isProduction ? 'hidden-source-map' : 'eval-source-map',
    output: {
      filename: 'js/[name].[contenthash:8].js',
      chunkFilename: 'js/[name].[contenthash:8].chunk.js',
      path: path.resolve(__dirname, 'dist'),
      publicPath: '/',
    },
    module: {
      rules: [
        {
          test: /\.(ts|tsx)$/,
          use: [
            {
              loader: 'swc-loader',
              options: {
                jsc: {
                  parser: {
                    syntax: 'typescript',
                    tsx: true,
                  },
                  transform: {
                    react: {
                      runtime: 'automatic',
                    },
                  },
                },
                cacheDirectory: true,
              },
            },
          ],
          exclude: /node_modules/,
        },
        {
          test: /\.css$/, // .css 파일을 처리
          use: [
            'style-loader', // CSS를 <style> 태그로 주입
            'css-loader', // CSS를 JavaScript 모듈로 변환
          ],
        },
        {
          test: /\.(avif|jpg|jpeg|gif|avif)$/i,
          type: 'asset',
        },
        {
          test: /\.(woff|woff2|eot|ttf|otf)$/i,
          type: 'asset/resource',
          generator: {
            filename: 'assets/[name][ext]',
          },
        },
        {
          test: /\.svg$/i,
          issuer: /\.[jt]sx?$/,
          use: [{ loader: '@svgr/webpack' }],
        },
      ],
    },
    resolve: {
      extensions: ['.tsx', '.ts', '.js'],
      alias: {
        '#': path.resolve(__dirname, 'public'),
        '@': path.resolve(__dirname, 'src'),
        '@bombom/shared/env': path.resolve(__dirname, 'src/apis/env.ts'),
      },
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: './index.html', // 템플릿 HTML
        filename: 'index.html', // 출력될 HTML 파일 이름
        inject: true, // <script> 태그 자동 삽입
        favicon: './public/assets/avif/logo.avif',
      }),
      tanstackRouter({
        target: 'react',
        autoCodeSplitting: true,
        semicolons: true,
      }),
      new webpack.DefinePlugin({
        'process.env': '{}',
        ...Object.fromEntries(
          CLIENT_ENV_KEYS.map((key) => [
            `process.env.${key}`,
            JSON.stringify(process.env[key]),
          ]),
        ),
        'process.env.ENABLE_MSW': JSON.stringify(env.ENABLE_MSW),
      }),
      new CopyWebpackPlugin({
        patterns: [
          {
            from: 'public/assets',
            to: 'assets',
          },
          {
            from: 'public/favicon*',
            to: '[name][ext]',
          },
          {
            from: 'public/prerendered',
            to: 'prerendered',
          },
          {
            from: path.resolve(
              __dirname,
              'public',
              `robots.${process.env.SERVER_TYPE}.txt`,
            ),
            to: path.resolve(__dirname, 'dist', 'robots.txt'),
          },
          {
            from: path.resolve(__dirname, 'public', 'llms.txt'),
            to: path.resolve(__dirname, 'dist', 'llms.txt'),
            ...(isProduction && {
              transform: (content: Buffer) =>
                appendLlmsLinks(content.toString(), process.env.API_BASE_URL),
            }),
          },
          ...(isProduction
            ? [
                {
                  from: path.resolve(__dirname, 'public', 'sitemap.xml'),
                  to: path.resolve(__dirname, 'dist', 'sitemap.xml'),
                  transform: (content: Buffer) =>
                    appendDynamicUrls(
                      content.toString(),
                      process.env.API_BASE_URL,
                    ),
                },
              ]
            : []),
        ],
      }),
      ...(isProduction
        ? [
            createPrerenderPlugin(process.env.API_BASE_URL),
            sentryWebpackPlugin({
              org: process.env.SENTRY_ORG,
              project: process.env.SENTRY_PROJECT,
              authToken: process.env.SENTRY_AUTH_TOKEN,
              release: {
                name: process.env.SENTRY_RELEASE,
                inject: false,
              },
              sourcemaps: {
                filesToDeleteAfterUpload: ['./dist/**/*.map'],
              },
            }),
          ]
        : []),
    ],
    devServer: {
      static: [
        { directory: path.join(__dirname, 'dist') },
        { directory: path.join(__dirname, 'public') },
      ],
      port: 3000, // localhost:3000에서 실행
      open: true, // 서버 실행 시 브라우저 자동 열기
      hot: true, // HMR 사용
      historyApiFallback: true, // SPA 라우팅 지원
      client: {
        overlay: true, // 에러 발생 시 브라우저에 띄워줘요
      },
    },
    optimization: {
      usedExports: true, // 사용되지 않는 export 제거
      sideEffects: false, // side effect가 없는 모듈들 최적화
      minimize: isProduction,
      minimizer: isProduction
        ? [
            new SwcMinifyWebpackPlugin({
              compress: {
                drop_debugger: true, // debugger 제거
                pure_funcs: ['console.log', 'console.info', 'console.warn'], // console 제거
              },
              mangle: {
                toplevel: true, // 상위 스코프 변수명 난독화
                reserved: [], // 특정 변수 이름 보호
              },
              format: {
                comments: false, // 주석 제거
              },
            }),
          ]
        : [],
      splitChunks: {
        chunks: 'all', // 모든 청크에 대해 코드 분할 적용
        minSize: 30000, // 최소 분할 크기 (30KB)
        maxSize: 100000, // 최대 분할 크기 (100KB)
        minChunks: 1, // 최소 참조 횟수 (1회 이상 사용된 모듈 분리)
        maxAsyncRequests: 10, // 비동기 요청 최대 수
        maxInitialRequests: 5, // 초기 요청 최대 수
        automaticNameDelimiter: '~', // 자동 생성 청크 이름 구분자
        cacheGroups: {
          // React 관련 라이브러리 별도 분리
          react: {
            test: /[\\/]node_modules[\\/](react|react-dom)[\\/]/,
            name: 'react',
            chunks: 'all',
            priority: 30,
          },
          // 첫 로딩에 쓰는 라이브러리만 vendor로 묶는다.
          // 'all'로 바꾸면 일부 화면에서만 지연 로드하는 라이브러리까지 vendor에 들어가 첫 로딩에 실린다.
          // 지연 로드하는 라이브러리는 vendor·common에 들어가지 않아, 그 라이브러리를 쓰는 화면만 받는다.
          vendor: {
            test: /[\\/]node_modules[\\/](?!(react|react-dom)[\\/])/,
            name: 'vendor',
            chunks: 'initial',
            priority: 20,
            minSize: 50000,
          },
          // 공통 모듈 분리
          // 라이브러리는 넣지 않는다. common은 거의 모든 화면이 받는 한 덩어리라,
          // 지연 로드하는 라이브러리가 들어오면 쓰지 않는 화면에서도 받게 된다.
          common: {
            test: (module: webpack.Module) =>
              !/[\\/]node_modules[\\/]/.test(module.nameForCondition() ?? ''),
            name: 'common',
            minChunks: 3, // 3번 이상 사용된 모듈
            chunks: 'all',
            priority: 10,
            reuseExistingChunk: true,
          },
        },
      },
    },
  };

  return config;
};
