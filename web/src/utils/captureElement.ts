// 이미지 저장 버튼을 누를 때만 쓰므로 이 파일은 `await import()`로만 불러온다.
// 정적으로 import하면 저장 버튼을 누르지 않아도 화면을 열 때 html2canvas를 함께 받는다.
// html2canvas를 직접 동적 import하면 nodenext 설정에서 default의 타입이 맞지 않아 이 파일을 거친다.
import html2canvas from 'html2canvas';

export const captureElement = (element: HTMLElement) => html2canvas(element);
