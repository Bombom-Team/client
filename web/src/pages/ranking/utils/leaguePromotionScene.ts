import { LEAGUE_TIER_COLORS } from '@/constants/league';
import {
  createLeagueGemSvg,
  createSvgUrl,
  getLeagueGemSparkCenter,
  hasLeagueGemTable,
  type LeagueGemPart,
} from '@/utils/leagueGem';
import type { LeagueTier } from '@/apis/league/league.api';
import type { Container, Sprite, Texture } from 'pixi.js';

type Pixi = typeof import('pixi.js');

/*
 * 승급 연출 '각성'. 확정한 시안(PixiJS + GSAP)의 시간표와 수치를 그대로 옮겼다.
 * 0.0초 지금 보석 → 1.0초 금과 떨림 → 1.95초 깨짐 → 2.05초 새 보석 → 2.45초 보석이 켜짐 → 2.95초 글자.
 * PixiJS와 GSAP이 커서 연출을 재생할 때(승급한 사람에게만) 동적 import로 내려받는다.
 */

// 시안 휴대폰의 크기. 더 큰 화면에서는 보석과 효과를 함께 키운다.
const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;
const MIN_STAGE_SCALE = 0.8;
const MAX_STAGE_SCALE = 1.5;

const GEM_TEXTURE_SIZE = 480;
const GEM_VIEW_BOX_SIZE = 120;
// 480px 텍스처를 화면에서 약 210px로 보여 준다.
const GEM_SCALE = 0.44;

const CRACK_COUNT = 9;
const CRACK_STEPS = 6;
const SHARD_COUNT = 16;
const SHARD_RADIUS = 150;
const BURST_AT = 1.95;

// 새 보석이 켜질 때 가장자리에서 반짝임이 튀는 자리(120×120 좌표)
const EDGE_POINTS: [number, number][] = [
  [60, 12],
  [100, 26],
  [100, 60],
  [60, 108],
  [20, 60],
  [20, 26],
];
// 가장자리가 위 자리와 많이 다른 보석은 따로 적는다.
const TIER_EDGE_POINTS: Partial<Record<LeagueTier, [number, number][]>> = {
  // 위쪽 양옆이 비어 있어 변 위의 점을 쓴다.
  SILVER: [
    [60, 12],
    [82, 34],
    [100, 60],
    [60, 108],
    [20, 60],
    [38, 34],
  ],
  // 금테의 발톱마다 튄다.
  RUBY: [
    [60, 9],
    [102.4, 33.5],
    [102.4, 82.5],
    [60, 107],
    [17.6, 82.5],
    [17.6, 33.5],
  ],
  // 별의 끝마다 튄다.
  VIBRANIUM: [
    [60, 5],
    [89.7, 28.3],
    [113, 58],
    [89.7, 87.7],
    [60, 111],
    [30.3, 87.7],
    [7, 58],
    [30.3, 28.3],
  ],
  // 날개 끝마다 튄다.
  DIAMOND: [
    [11, 7],
    [2, 37],
    [10, 69],
    [60, 111],
    [110, 69],
    [118, 37],
    [109, 7],
  ],
};

interface Particle {
  sprite: Sprite;
  age: number;
  life: number;
  velocityX: number;
  velocityY: number;
  gravity: number;
  baseAlpha: number;
  onUpdate?: (particle: Particle, deltaSeconds: number) => void;
}

interface AddParticleParams {
  x: number;
  y: number;
  scale: number;
  life: number;
  tint?: number;
  alpha?: number;
  velocityX?: number;
  velocityY?: number;
  gravity?: number;
  onUpdate?: Particle['onUpdate'];
}

interface Shard {
  container: Container;
  angle: number;
  speed: number;
  spin: number;
  elapsed: number;
}

const PARTICLE_DRAG = 1.6;

const getRandom = (min: number, max: number) =>
  min + Math.random() * (max - min);

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

const toColorNumber = (hex: string) => Number(`0x${hex.slice(1)}`);

// 120×120 좌표를 보석 한가운데가 원점인 텍스처 좌표로 바꾼다.
const toGemPoint = ([x, y]: [number, number]): [number, number] => {
  const ratio = GEM_TEXTURE_SIZE / GEM_VIEW_BOX_SIZE;
  const center = GEM_VIEW_BOX_SIZE / 2;

  return [(x - center) * ratio, (y - center) * ratio];
};

const createCanvasTexture = (
  pixi: Pixi,
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D) => void,
) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (context) draw(context);

  return pixi.Texture.from(canvas);
};

const loadGemTexture = (pixi: Pixi, tier: LeagueTier, part: LeagueGemPart) =>
  new Promise<Texture>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(pixi.Texture.from(image));
    image.onerror = () => reject(new Error('보석 그림을 만들지 못했습니다.'));
    image.src = createSvgUrl(createLeagueGemSvg(tier, part, GEM_TEXTURE_SIZE));
  });

const drawNightSky =
  (width: number, height: number) => (context: CanvasRenderingContext2D) => {
    context.fillStyle = '#07070F';
    context.fillRect(0, 0, width, height);

    const clouds: [string, number, number, number][] = [
      ['rgba(110,80,40,.45)', 0.5, 0.3, 0.42],
      ['rgba(36,30,78,.6)', 0.15, 0.72, 0.6],
      ['rgba(18,36,76,.5)', 0.9, 0.82, 0.5],
    ];
    clouds.forEach(([color, x, y, radius]) => {
      const gradient = context.createRadialGradient(
        x * width,
        y * height,
        0,
        x * width,
        y * height,
        radius * height,
      );
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
    });
  };

const drawVignette =
  (width: number, height: number) => (context: CanvasRenderingContext2D) => {
    const gradient = context.createRadialGradient(
      width / 2,
      height * 0.38,
      height * 0.2,
      width / 2,
      height * 0.45,
      height * 0.75,
    );
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, 'rgba(0,0,0,.7)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
  };

const drawDot = (context: CanvasRenderingContext2D) => {
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.25, 'rgba(255,255,255,.7)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
};

const drawBeams = (context: CanvasRenderingContext2D) => {
  const beamCount = 14;
  context.translate(512, 512);
  for (let index = 0; index < beamCount; index++) {
    context.rotate((Math.PI * 2) / beamCount);
    const gradient = context.createLinearGradient(0, 0, 512, 0);
    gradient.addColorStop(0, 'rgba(255,255,255,.5)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    const halfWidth = 18 + (index % 3) * 10;
    context.fillStyle = gradient;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(512, -halfWidth);
    context.lineTo(512, halfWidth);
    context.closePath();
    context.fill();
  }
};

const drawShine = (context: CanvasRenderingContext2D) => {
  const gradient = context.createLinearGradient(0, 0, 160, 0);
  gradient.addColorStop(0, 'rgba(255,255,255,0)');
  gradient.addColorStop(0.5, 'rgba(255,255,255,.85)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 160, 512);
};

const drawFlare = (context: CanvasRenderingContext2D) => {
  const line = context.createLinearGradient(0, 0, 512, 0);
  line.addColorStop(0, 'rgba(160,190,255,0)');
  line.addColorStop(0.5, 'rgba(235,242,255,1)');
  line.addColorStop(1, 'rgba(160,190,255,0)');
  context.fillStyle = line;
  context.fillRect(0, 30, 512, 4);

  const glow = context.createRadialGradient(256, 32, 0, 256, 32, 32);
  glow.addColorStop(0, 'rgba(255,255,255,.9)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = glow;
  context.fillRect(216, 0, 80, 64);
};

const createCenteredSprite = (pixi: Pixi, texture: Texture, x = 0, y = 0) => {
  const sprite = new pixi.Sprite(texture);
  sprite.anchor.set(0.5);
  sprite.position.set(x, y);
  return sprite;
};

interface PlayLeaguePromotionParams {
  canvas: HTMLCanvasElement;
  // 마지막에 자식 요소가 위에서부터 차례로 떠오른다.
  textContainer: HTMLElement;
  fromTier: LeagueTier;
  toTier: LeagueTier;
  // 취소하면 준비 중에는 시작하지 않고, 재생 중에는 멈추고 정리한다.
  signal: AbortSignal;
}

// 준비를 마치고 연출을 시작하면 끝난다. WebGL을 쓸 수 없거나 라이브러리를 받지 못하면 오류를 던진다.
export const playLeaguePromotion = async ({
  canvas,
  textContainer,
  fromTier,
  toTier,
  signal,
}: PlayLeaguePromotionParams) => {
  const [{ gsap }, pixi, filters] = await Promise.all([
    import('gsap'),
    import('pixi.js'),
    import('pixi-filters'),
  ]);
  const [fromTexture, bodyTexture, tableTexture, sparkTexture] =
    await Promise.all([
      loadGemTexture(pixi, fromTier, 'whole'),
      loadGemTexture(pixi, toTier, 'body'),
      loadGemTexture(pixi, toTier, 'table'),
      loadGemTexture(pixi, toTier, 'spark'),
    ]);

  // 기다리는 동안 화면을 떠났거나 결과만 보여 주기로 했으면 화면의 글자를 건드리지 않는다.
  if (signal.aborted) return;

  const fromMain = toColorNumber(LEAGUE_TIER_COLORS[fromTier].main);
  const fromLight = toColorNumber(LEAGUE_TIER_COLORS[fromTier].light);
  const toLight = toColorNumber(LEAGUE_TIER_COLORS[toTier].light);

  const width = canvas.clientWidth || BASE_WIDTH;
  const height = canvas.clientHeight || BASE_HEIGHT;
  const centerX = width / 2;
  const centerY = height * 0.32;
  const stageScale = clamp(
    Math.min(width / BASE_WIDTH, height / BASE_HEIGHT),
    MIN_STAGE_SCALE,
    MAX_STAGE_SCALE,
  );

  const app = new pixi.Application({
    view: canvas,
    width,
    height,
    background: 0x05060c,
    antialias: true,
    resolution: Math.min(window.devicePixelRatio, 2),
    autoDensity: true,
  });

  app.stage.addChild(
    new pixi.Sprite(
      createCanvasTexture(pixi, width, height, drawNightSky(width, height)),
    ),
  );
  // 흔들림과 화면 크기에 맞춘 확대를 한꺼번에 받는 묶음. 보석 한가운데를 기준으로 커진다.
  const camera = new pixi.Container();
  camera.pivot.set(centerX, centerY);
  camera.position.set(centerX, centerY);
  camera.scale.set(stageScale);
  app.stage.addChild(camera);

  // ── 빛 알갱이
  const dotTexture = createCanvasTexture(pixi, 64, 64, drawDot);
  const particleLayer = new pixi.ParticleContainer(2000, {
    scale: true,
    alpha: true,
    position: true,
    tint: true,
    rotation: true,
  });
  particleLayer.blendMode = pixi.BLEND_MODES.ADD;
  particleLayer.filters = [
    new filters.AdvancedBloomFilter({
      threshold: 0.35,
      bloomScale: 1.2,
      brightness: 1.05,
      blur: 10,
      quality: 7,
    }),
  ];
  const particles: Particle[] = [];

  const addParticle = ({
    x,
    y,
    scale,
    life,
    tint = 0xffffff,
    alpha = 1,
    velocityX = 0,
    velocityY = 0,
    gravity = 0,
    onUpdate,
  }: AddParticleParams) => {
    const sprite = createCenteredSprite(pixi, dotTexture, x, y);
    sprite.tint = tint;
    sprite.scale.set(scale);
    sprite.alpha = alpha;
    particleLayer.addChild(sprite);
    particles.push({
      sprite,
      age: 0,
      life,
      velocityX,
      velocityY,
      gravity,
      baseAlpha: alpha,
      onUpdate,
    });
  };

  const updateParticles = (deltaSeconds: number) => {
    for (let index = particles.length - 1; index >= 0; index--) {
      const particle = particles[index];
      if (!particle) continue;

      particle.age += deltaSeconds;
      if (particle.onUpdate) {
        particle.onUpdate(particle, deltaSeconds);
      } else {
        const drag = 1 - deltaSeconds * PARTICLE_DRAG;
        particle.velocityX *= drag;
        particle.velocityY =
          particle.velocityY * drag + particle.gravity * deltaSeconds;
        particle.sprite.x += particle.velocityX * deltaSeconds;
        particle.sprite.y += particle.velocityY * deltaSeconds;
        particle.sprite.alpha =
          particle.baseAlpha * clamp(1 - particle.age / particle.life);
      }

      if (particle.age > particle.life) {
        particle.sprite.destroy();
        particles.splice(index, 1);
      }
    }
  };

  // ── 배경 빛살과 후광
  const beamTexture = createCanvasTexture(pixi, 1024, 1024, drawBeams);
  const frontBeam = createCenteredSprite(pixi, beamTexture, centerX, centerY);
  const backBeam = createCenteredSprite(pixi, beamTexture, centerX, centerY);
  backBeam.scale.set(0.8);
  [frontBeam, backBeam].forEach((beam) => {
    beam.blendMode = pixi.BLEND_MODES.ADD;
    beam.alpha = 0;
    camera.addChild(beam);
  });

  const halo = createCenteredSprite(pixi, dotTexture, centerX, centerY);
  halo.blendMode = pixi.BLEND_MODES.ADD;
  halo.scale.set(6.5);
  halo.alpha = 0;
  halo.tint = fromMain;
  camera.addChild(halo);

  const shadow = createCenteredSprite(pixi, dotTexture, centerX, centerY + 112);
  shadow.tint = 0x000000;
  shadow.scale.set(3, 0.42);
  shadow.alpha = 0.6;
  camera.addChild(shadow);

  // 충격파는 시간이 0이어도 가운데를 일그러뜨려서 보석이 깨지기 전에는 꺼 둔다.
  const shockwave = new filters.ShockwaveFilter(
    [centerX, centerY],
    {
      amplitude: 28,
      wavelength: 160,
      speed: 620,
      brightness: 1.2,
      radius: -1,
    },
    0,
  );
  shockwave.enabled = false;
  app.stage.filters = [shockwave];

  // ── 지금 단계 보석
  const fromGem = createCenteredSprite(pixi, fromTexture, centerX, centerY);
  fromGem.alpha = 0;
  fromGem.scale.set(GEM_SCALE * 0.86);
  const fromGlow = new filters.GlowFilter({
    distance: 26,
    outerStrength: 0,
    color: fromLight,
    quality: 0.35,
  });
  fromGem.filters = [fromGlow];
  camera.addChild(fromGem);

  // ── 다음 단계 보석: 몸통 → 가운데 면 → 반짝 별
  const toGem = new pixi.Container();
  toGem.position.set(centerX, centerY);
  toGem.scale.set(GEM_SCALE * 1.22);
  toGem.visible = false;
  camera.addChild(toGem);

  toGem.addChild(createCenteredSprite(pixi, bodyTexture));

  const table = createCenteredSprite(pixi, tableTexture);
  table.alpha = 0;
  table.scale.set(0.3);
  toGem.addChild(table);

  const [sparkX, sparkY] = toGemPoint(getLeagueGemSparkCenter(toTier));
  const spark = createCenteredSprite(pixi, sparkTexture, sparkX, sparkY);
  spark.pivot.set(sparkX, sparkY);
  spark.scale.set(0);
  spark.rotation = -1.2;
  toGem.addChild(spark);

  // 보석 모양 안에서만 광택 띠가 한 번 스친다.
  const shineMask = createCenteredSprite(pixi, bodyTexture);
  toGem.addChild(shineMask);
  const shine = createCenteredSprite(
    pixi,
    createCanvasTexture(pixi, 160, 512, drawShine),
  );
  shine.x = -260;
  shine.rotation = 0.35;
  shine.height = 700;
  shine.blendMode = pixi.BLEND_MODES.ADD;
  shine.mask = shineMask;
  toGem.addChild(shine);

  const toGlow = new filters.GlowFilter({
    distance: 22,
    outerStrength: 0,
    color: toLight,
    quality: 0.35,
  });
  toGem.filters = [toGlow];

  // ── 금
  const crackGraphics = new pixi.Graphics();
  crackGraphics.blendMode = pixi.BLEND_MODES.ADD;
  crackGraphics.filters = [
    new filters.GlowFilter({
      distance: 14,
      outerStrength: 3,
      color: fromLight,
      quality: 0.3,
    }),
  ];
  camera.addChild(crackGraphics);

  const cracks = Array.from({ length: CRACK_COUNT }, (_, crackIndex) => {
    let angle = (crackIndex / CRACK_COUNT) * Math.PI * 2 + getRandom(-0.2, 0.2);
    let x = centerX;
    let y = centerY - 4;
    const points: [number, number][] = [[x, y]];
    for (let step = 0; step < CRACK_STEPS; step++) {
      angle += getRandom(-0.5, 0.5);
      const length = getRandom(11, 17);
      x += Math.cos(angle) * length;
      y += Math.sin(angle) * length;
      points.push([x, y]);
    }
    return points;
  });

  // ── 파편: 지금 보석 그림을 쐐기로 잘라 날린다
  const shardBlur = new filters.MotionBlurFilter([0, 0], 9, 0);
  const shards: Shard[] = Array.from({ length: SHARD_COUNT }, (_, index) => {
    const startAngle =
      (index / SHARD_COUNT) * Math.PI * 2 + getRandom(-0.08, 0.08);
    const endAngle = ((index + 1) / SHARD_COUNT) * Math.PI * 2;
    const container = new pixi.Container();
    const gem = createCenteredSprite(pixi, fromTexture);
    gem.scale.set(GEM_SCALE);
    container.addChild(gem);

    const points = [getRandom(-4, 4), getRandom(-4, 4)];
    for (let step = 0; step <= 3; step++) {
      const angle = startAngle + ((endAngle - startAngle) * step) / 3;
      points.push(
        Math.cos(angle) * SHARD_RADIUS,
        Math.sin(angle) * SHARD_RADIUS,
      );
    }
    const mask = new pixi.Graphics()
      .beginFill(0xffffff)
      .drawPolygon(points)
      .endFill();
    container.addChild(mask);
    gem.mask = mask;

    const angle = (startAngle + endAngle) / 2;
    container.pivot.set(Math.cos(angle) * 40, Math.sin(angle) * 40);
    container.visible = false;
    container.filters = [shardBlur];
    camera.addChild(container);

    return {
      container,
      angle,
      speed: getRandom(260, 520),
      spin: getRandom(-7, 7),
      elapsed: 0,
    };
  });

  const flare = createCenteredSprite(
    pixi,
    createCanvasTexture(pixi, 512, 64, drawFlare),
    centerX,
    centerY,
  );
  flare.blendMode = pixi.BLEND_MODES.ADD;
  flare.alpha = 0;
  flare.scale.set(0, 1);
  camera.addChild(flare);

  const flash = new pixi.Graphics()
    .beginFill(0xffffff)
    .drawRect(0, 0, width, height)
    .endFill();
  flash.alpha = 0;
  app.stage.addChild(flash);

  camera.addChild(particleLayer);
  app.stage.addChild(
    new pixi.Sprite(
      createCanvasTexture(pixi, width, height, drawVignette(width, height)),
    ),
  );

  // 둥둥 떠다니는 빛망울. 가까운 것은 크고 흐리다.
  for (let index = 0; index < 24; index++) {
    const isNear = Math.random() < 0.25;
    addParticle({
      x: getRandom(0, width),
      y: getRandom(0.05, 0.7) * height,
      scale: isNear ? getRandom(0.5, 1) : getRandom(0.05, 0.16),
      alpha: isNear ? getRandom(0.06, 0.14) : getRandom(0.3, 0.7),
      tint: 0xffe2b0,
      life: Number.POSITIVE_INFINITY,
      onUpdate: ({ sprite, age, baseAlpha }, deltaSeconds) => {
        sprite.y -= deltaSeconds * (isNear ? 6 : 12);
        sprite.x += Math.sin(age * 0.7 + index) * deltaSeconds * 6;
        sprite.alpha = baseAlpha * (0.6 + 0.4 * Math.sin(age * 2 + index));
        if (sprite.y < -20) sprite.y = height + 20;
      },
    });
  }

  // ── 시간표
  const crackProgress = { value: 0 };
  const shake = { value: 0 };
  let shockwaveElapsed = 0;
  let sceneElapsed = 0;

  const shatter = () => {
    fromGem.visible = false;
    crackGraphics.clear();
    shockwave.enabled = true;
    shockwaveElapsed = 0;
    halo.tint = toLight;
    shards.forEach((shard) => {
      shard.container.visible = true;
      shard.elapsed = 0;
    });
    for (let index = 0; index < 240; index++) {
      const angle = getRandom(0, Math.PI * 2);
      const speed = getRandom(200, 820);
      addParticle({
        x: centerX,
        y: centerY,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        gravity: 120,
        life: getRandom(0.8, 1.6),
        tint: index % 3 ? fromLight : 0xffffff,
        scale: getRandom(0.05, 0.17),
      });
    }
  };

  const burstTable = () => {
    for (let index = 0; index < 60; index++) {
      const angle = getRandom(0, Math.PI * 2);
      const speed = getRandom(60, 220);
      addParticle({
        x: centerX,
        y: centerY,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        life: getRandom(0.5, 1),
        tint: index % 2 ? toLight : 0xffffff,
        scale: getRandom(0.04, 0.1),
      });
    }
  };

  const sparkleEdge = (point: [number, number]) => {
    const [x, y] = toGemPoint(point);
    for (let index = 0; index < 14; index++) {
      addParticle({
        x: centerX + x * GEM_SCALE,
        y: centerY + y * GEM_SCALE,
        velocityX: getRandom(-90, 90),
        velocityY: getRandom(-90, 60),
        life: getRandom(0.4, 0.8),
        tint: 0xe8f0ff,
        scale: getRandom(0.04, 0.1),
      });
    }
  };

  // 효과는 처음 그릴 때 셰이더를 만드느라 한참 멈춘다. 그 사이 시간표가 흘러 앞 장면이 사라지지 않도록,
  // 나중에 나올 효과까지 모두 켜서 보이지 않게 한 번 그려 둔다.
  const warmUp = () => {
    const hiddenObjects = [toGem, ...shards.map(({ container }) => container)];
    hiddenObjects.forEach((object) => {
      object.visible = true;
    });
    shockwave.enabled = true;
    crackGraphics.lineStyle(1, 0xffffff).moveTo(0, 0).lineTo(1, 1);

    canvas.style.visibility = 'hidden';
    app.render();
    canvas.style.visibility = 'visible';

    crackGraphics.clear();
    shockwave.enabled = false;
    hiddenObjects.forEach((object) => {
      object.visible = false;
    });
  };
  warmUp();

  const textElements = Array.from(textContainer.children);
  gsap.set(textElements, { opacity: 0, y: 26 });
  gsap.set(textContainer, { visibility: 'visible' });

  const timeline = gsap.timeline();
  timeline
    .to(fromGem, { alpha: 1, duration: 0.7, ease: 'power2.out' })
    .to(
      fromGem.scale,
      { x: GEM_SCALE, y: GEM_SCALE, duration: 1.1, ease: 'power3.out' },
      '<',
    )
    .to(halo, { alpha: 0.3, duration: 0.8 }, '<.2')
    .to(crackProgress, { value: 1, duration: 0.9, ease: 'power2.in' }, 1)
    .to(shake, { value: 1, duration: 0.9, ease: 'power2.in' }, '<')
    .to(fromGlow, { outerStrength: 5, duration: 0.9, ease: 'power2.in' }, '<')
    .to(halo, { alpha: 0.8, duration: 0.9 }, '<')
    .addLabel('burst', BURST_AT)
    .call(shatter, undefined, 'burst')
    .to(flash, { alpha: 0.85, duration: 0.06 }, 'burst')
    .to(flash, { alpha: 0, duration: 0.7, ease: 'power2.out' }, 'burst+=.06')
    .to(flare, { alpha: 1, duration: 0.05 }, 'burst')
    .to(
      flare.scale,
      { x: 2.4, y: 1.3, duration: 0.35, ease: 'expo.out' },
      'burst',
    )
    .to(flare, { alpha: 0, duration: 1.1, ease: 'power2.in' }, 'burst+=.25')
    .to(shake, { value: 0, duration: 0.5 }, 'burst')
    .to(halo, { alpha: 0, duration: 0.25 }, 'burst')
    .set(toGem, { visible: true }, 'burst+=.1')
    .to(
      toGem.scale,
      { x: GEM_SCALE, y: GEM_SCALE, duration: 0.55, ease: 'back.out(2.2)' },
      'burst+=.1',
    )
    .to(toGlow, { outerStrength: 3.5, duration: 0.15 }, 'burst+=.1')
    .to(toGlow, { outerStrength: 0.9, duration: 1.4, ease: 'power2.out' }, '>')
    .addLabel('lit', 'burst+=.5')
    .to(table, { alpha: 1, duration: 0.2 }, 'lit')
    .to(table.scale, { x: 1, y: 1, duration: 0.6, ease: 'back.out(3)' }, 'lit')
    .call(burstTable, undefined, 'lit+=.05')
    .to(
      spark.scale,
      { x: 1, y: 1, duration: 0.5, ease: 'back.out(4)' },
      'lit+=.35',
    )
    .to(spark, { rotation: 0, duration: 0.7, ease: 'power3.out' }, 'lit+=.35');
  if (!hasLeagueGemTable(toTier)) {
    timeline.to(
      table,
      { alpha: 0, duration: 0.6, ease: 'power2.out' },
      'lit+=.6',
    );
  }
  const edgePoints = TIER_EDGE_POINTS[toTier] ?? EDGE_POINTS;
  edgePoints.forEach((point, index) => {
    timeline.call(sparkleEdge, [point], `lit+=${0.2 + index * 0.08}`);
  });
  timeline
    .to(frontBeam, { alpha: 0.18, duration: 1.2 }, 'burst+=.2')
    .to(backBeam, { alpha: 0.12, duration: 1.2 }, 'burst+=.2')
    .to(halo, { alpha: 0.42, duration: 1 }, 'burst+=.4')
    .to(shine, { x: 260, duration: 0.9, ease: 'power2.inOut' }, 'lit+=.9')
    .to(
      textElements,
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
      },
      'burst+=1',
    );

  // ── 매 프레임
  const drawCracks = () => {
    crackGraphics.clear();
    crackGraphics.lineStyle(2.2, 0xfff4d0, 1);
    cracks.forEach((points) => {
      const drawnCount = Math.max(
        1,
        Math.round(crackProgress.value * (points.length - 1)),
      );
      points.slice(0, drawnCount + 1).forEach(([x, y], index) => {
        if (index === 0) crackGraphics.moveTo(x, y);
        else crackGraphics.lineTo(x, y);
      });
    });

    if (Math.random() >= crackProgress.value) return;
    const points = cracks[Math.floor(getRandom(0, cracks.length))];
    const point = points?.[Math.floor(getRandom(1, points.length))];
    if (!point) return;
    addParticle({
      x: point[0],
      y: point[1],
      velocityX: getRandom(-80, 80),
      velocityY: getRandom(-90, 30),
      gravity: 200,
      life: 0.5,
      tint: fromLight,
      scale: getRandom(0.04, 0.1),
    });
  };

  const moveShards = (deltaSeconds: number) => {
    shards.forEach((shard) => {
      const { container, angle, speed, spin } = shard;
      if (!container.visible) return;

      shard.elapsed += deltaSeconds;
      const elapsed = shard.elapsed;
      container.position.set(
        centerX + container.pivot.x + Math.cos(angle) * speed * elapsed,
        centerY +
          container.pivot.y +
          Math.sin(angle) * speed * elapsed +
          260 * elapsed * elapsed,
      );
      container.rotation = spin * elapsed;
      container.alpha = clamp(1 - elapsed / 1.1);
      if (elapsed > 1.2) container.visible = false;
    });
    shardBlur.velocity.set(
      Math.min(18, 30 * Math.exp(-(shards[0]?.elapsed ?? 0) * 3)),
      0,
    );
  };

  const floatToGem = () => {
    if (!toGem.visible) return;

    const bob = Math.sin(sceneElapsed * 1.6) * 5;
    toGem.y = centerY + bob;
    shadow.scale.set(3 - bob * 0.02, 0.42);

    if (Math.random() >= 0.3) return;
    const angle = getRandom(0, Math.PI * 2);
    const radius = getRandom(130, 180);
    addParticle({
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius * 0.9,
      life: 1.1,
      tint: 0xe6eeff,
      scale: getRandom(0.035, 0.09),
      onUpdate: ({ sprite, age, life }) => {
        sprite.alpha = Math.sin((age / life) * Math.PI);
      },
    });
  };

  app.ticker.add(() => {
    const deltaSeconds = Math.min(0.05, app.ticker.deltaMS / 1000);
    sceneElapsed += deltaSeconds;
    shockwaveElapsed += deltaSeconds;
    shockwave.time = Math.min(2.4, shockwaveElapsed);
    frontBeam.rotation += deltaSeconds * 0.06;
    backBeam.rotation -= deltaSeconds * 0.04;
    camera.position.set(
      centerX + getRandom(-1, 1) * 6 * shake.value,
      centerY + getRandom(-1, 1) * 6 * shake.value,
    );

    if (crackProgress.value > 0 && fromGem.visible) drawCracks();
    moveShards(deltaSeconds);
    floatToGem();
    updateParticles(deltaSeconds);
  });

  signal.addEventListener(
    'abort',
    () => {
      timeline.kill();
      app.destroy(false, { children: true, texture: true, baseTexture: true });
    },
    { once: true },
  );
};
