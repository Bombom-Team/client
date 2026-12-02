// 이미지 저장 버튼을 누를 때만 쓰므로 이 파일은 `await import()`로만 불러온다.
// 정적으로 import하면 html2canvas가 그 화면의 첫 로딩에 다시 포함된다.
// html2canvas를 직접 동적 import하면 nodenext 설정에서 default의 타입이 맞지 않아 이 파일을 거친다.
import html2canvas from 'html2canvas';

type CaptureElementOptions = Parameters<typeof html2canvas>[1];

export const captureElement = (
  element: HTMLElement,
  options?: CaptureElementOptions,
) => html2canvas(element, options);
