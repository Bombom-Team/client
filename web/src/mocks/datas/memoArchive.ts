import { SIGNUP_RECOMMENDATIONS } from './signupRecommendations';

export const useMemoSamples = process.env.NODE_ENV === 'development';

type Sample = [string, string, string, [string, string?][]];
const articles: Sample[] = [
  [
    '디그',
    '미국에서 누가 돌아왔~게?😎',
    '2026-11-28',
    [
      [
        '상호 관세 못지않게 한국 경제에 큰 타격을 줄 것으로 우려된 건 품목 관세였어요.',
        '은행 면접에서 ‘관세가 국내 은행에 어떤 영향을 줄까요?’\n\n자동차 부품사를 예로 들자. 미국 수출이 줄면 부품사의 현금흐름이 나빠질 수 있고, 은행 입장에서는 대출을 제때 갚을 수 있을지 살펴야 한다.',
      ],
    ],
  ],
  [
    '미스터동',
    '🦈 쿠팡에 문전박대 당한 공정위… 아세요?',
    '2026-08-26',
    [
      [
        '쿠팡이 싸게 해주는 걸까요, 판매자가 싸게 해주는 걸까요? 공정위는 쿠팡이 쿠폰 금액만큼을 나중에 납품업체에 전가한 사례가 있다고 의심하고 있습니다.',
        '쿠팡의 최저가 보장이 쿠팡 지갑에서 나가는 게 아니라 판매자 지갑에서 나가는 거였다니…',
      ],
    ],
  ],
  [
    '디그',
    '디그왔숑! 카카오를 쪼개는 이유✂️',
    '2026-08-24',
    [
      [
        '미국과 사실상 ‘무역 전쟁’에 돌입했다고 선언했어요. 미국이 제시한 협상 조건이 지나치게 불공정했다며 추가 협상보다 맞대응을 택한 거예요.',
        '미국은 요즘의 다툼과 분쟁에서 빠진 적이 없는 것 같네요.',
      ],
    ],
  ],
  [
    '목요 뇌과학 뉴스',
    '🧠 말랑한 게 왜 이렇게 좋은 거야?',
    '2026-08-20',
    [
      [
        '연구진은 이를 부드러운 촉감에서 불쾌한 감각을 처리하는 반응이 상대적으로 줄어든 것으로 해석했어요.',
        '말랑이 대신 지압구슬을 샀는데 말랑이가 그냥 느낌만 좋아서 사는 게 아니었나 보네요.',
      ],
    ],
  ],
  [
    '트렌드라이트',
    '(광고) 🥤 지금 인재들은 왜 G마켓에 베팅할까요?',
    '2026-08-19',
    [
      [
        'G마켓은 최근에도 연간 10조 원이 넘는 거래액을 만들어내고 있고, 오랫동안 플랫폼을 이용해 온 충성도 높은 고객들도 보유하고 있습니다.',
        '지마켓을 요즘 사용하지 않아서 잘 운영되나, 미래가 밝나 했는데 최근에도 높은 거래액을 만들어내고 있군요!',
      ],
    ],
  ],
  [
    '피치바이피치',
    '🏞️ 일본 국립공원에서 경기도 안산 쓰레기 봉투가 발견됐대요.',
    '2026-08-14',
    [
      [
        '이번에 발견된 안산시 종량제 봉투에는 각종 캔과 플라스틱 용기, 과자 라면, 고기가지 뒤섞여 있었다고 하니 불법 쓰레기임이 뻔하단 말이지.',
        '쓰레기를 무단투기하고 게다가 봉투가 안산시 종량제였다니 창피하네요.',
      ],
      [
        '이번 사건은 경기도 안산시에서 온 트레커들이 캠핑을 하면서 온갖 쓰레기를 봉투에 담아 불법으로 버리고 가면서 발생한',
      ],
    ],
  ],
  [
    '목요 뇌과학 뉴스',
    '🧠 휴가 다녀온 뒤 더 피곤한 이유',
    '2026-08-13',
    [
      [
        '새로운 환경에서 처음 겪는 경험 때문에 도파민이 분비되고 기분이 좋아지기도 하지만 뇌는 그만큼 더 바쁘게 일하게 돼요.',
      ],
      [
        '휴가 다녀왔는데 왜 이렇게 멍하지?',
        '휴가 안 다녀와도 멍한데 다녀와서 멍한 게 낫지 않을까요',
      ],
    ],
  ],
  [
    'Trend A Word',
    '[Trend A Word #601] 이탈리안 브레인롯을 이을 AI 개구리의 등장이다',
    '2026-08-07',
    [['Trend A Word #601 이탈리안 브레인롯을 이을 AI 개구리의 등장이다.']],
  ],
  [
    '트렌드라이트',
    '🥤 트레이더 조는 홈플러스와 차원이 달라',
    '2026-07-29',
    [
      [
        '트레이더 조는 바로 이 지점에서 강점을 가집니다. 상품 수는 적지만 대부분이 자체 브랜드 상품입니다.',
        '홈플러스가 한국판 트레이더 조를 바라본다고 하는데, 트레이더 조는 어떤 마트로군요.',
      ],
    ],
  ],
  [
    '아근좀',
    '🏛️ 요즘 제일 힙한 콜라보 상대가 국가지라고?',
    '2026-07-23',
    [
      [
        '데브시스터즈가 실물이 사라졌던 대한민국새의 복원 프로젝트를 후원하고, 국내 첫 목원품을 기증했거든요.',
        '데브시스터즈를 쿠키런이라는 게임으로만 알고 있었는데 국가 유산 보존에 기여까지 하고 있는 줄 몰랐네요!',
      ],
    ],
  ],
];

const sources = [...new Set(articles.map(([name]) => name))].map(
  (name, index) => ({
    id: index + 1,
    name,
    imageUrl:
      SIGNUP_RECOMMENDATIONS.newsletters.find((source) => source.name === name)
        ?.imageUrl ?? '',
  }),
);
export const memoSamples = articles.flatMap(
  ([name, articleTitle, date, entries], index) => {
    const source = sources.find((source) => source.name === name)!;
    return entries.map(([text, memo], offset) => ({
      articleId: index + 1,
      id: (index + 1) * 100 + offset,
      newsletterId: source.id,
      newsletterName: name,
      newsletterImageUrl: source.imageUrl,
      articleTitle,
      text,
      memo,
      createdAt: date + 'T12:00:00+09:00',
    }));
  },
);
export const memoSampleCounts = {
  totalCount: memoSamples.length,
  newsletters: sources.map((source) => ({
    ...source,
    highlightCount: memoSamples.filter(
      (item) => item.newsletterId === source.id,
    ).length,
  })),
};
