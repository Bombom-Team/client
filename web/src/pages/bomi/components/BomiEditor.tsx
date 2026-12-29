import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Ban, Check, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import BomiOptionButton from './BomiOptionButton';
import BomiStage from './BomiStage';
import {
  STICKY_PREVIEW_HEIGHT,
  STICKY_PREVIEW_MEDIA_QUERY,
} from '../constants/bomiLayout';
import {
  BOMI_CATEGORIES,
  BOMI_CATEGORY_ICONS,
  BOMI_FACE_THUMBNAIL_SLOTS,
  BOMI_PART_THUMBNAIL_SLOTS,
  BOMI_OPTIONAL_SLOTS,
  BOMI_SLOT_KEYS,
} from '../constants/bomiOptions';
import { useCategoryScroll } from '../hooks/useCategoryScroll';
import { useSaveBomiMutation } from '../hooks/useSaveBomiMutation';
import {
  clearUnavailableItems,
  isSameBomiLook,
  pickBomiLook,
} from '../utils/bomiLook';
import BomiAvatar from '@/components/BomiAvatar/BomiAvatar';
import { MOBILE_HORIZONTAL_PADDING } from '@/components/PageLayout/PageLayout.constants';
import type { BomiCategory } from '../types/bomiCategory';
import type {
  BomiItem,
  BomiLook,
  BomiWornSlot,
  GetMyBomiResponse,
} from '@/apis/bomi/bomi.api';

const THUMBNAIL_SIZE = 64;
const FULL_THUMBNAIL_SIZE = 72;
// 탭 줄 양끝에서 더 넘길 탭이 있다고 알려 주는 페이드 폭
const CATEGORY_EDGE_WIDTH = 40;
// 저장 바 높이를 재기 전의 기본값(PC 기준: 버튼 48px + 위아래 여백 12px). 실제 높이는 ResizeObserver로 잰다.
const DEFAULT_SAVE_BAR_HEIGHT = 72;
// 저장 바 위아래 여백(SaveBar padding)
const SAVE_BAR_PADDING = 12;
// 모바일에서 목록을 끝까지 내렸을 때 마지막 아이템과 떠 있는 저장 버튼 사이 간격
const SAVE_BUTTON_GAP = 8;
// 저장 직후 버튼에 저장 완료를 보여 주는 시간
const SAVED_FEEDBACK_MS = 2000;

interface BomiEditorProps {
  bomi: GetMyBomiResponse;
  catalogItems: BomiItem[];
}

const BomiEditor = ({ bomi, catalogItems }: BomiEditorProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';
  // 모바일·태블릿은 저장 바를 꽉 찬 흰 띠 대신 버튼이 떠 보이게 한다. iOS의 떠 있는 하단 탭(_main.tsx)과도 어울린다.
  const isFloatingSaveBar = !isPC;
  const getInitialDraft = (look: GetMyBomiResponse) =>
    clearUnavailableItems(pickBomiLook(look), catalogItems, look.ownedItemIds);
  const [draft, setDraft] = useState<BomiLook>(() => getInitialDraft(bomi));
  // 편집을 시작한 기준이 되는 서버 값
  const [baseBomi, setBaseBomi] = useState(bomi);
  // 저장 요청으로 보낸 모습. 저장이 끝나 다시 조회한 값이 이 모습이면 내가 저장한 것이다.
  const [sentLook, setSentLook] = useState<BomiLook | null>(null);

  // 서버 값이 바뀌면(저장 후 다시 조회, 다른 기기에서 저장 등) 렌더 중에 기준을 맞춘다.
  // 내가 보낸 모습이 돌아온 것이면 저장하는 사이 바꾼 편집을 지키려고 그대로 두고,
  // 다른 곳에서 바뀐 값이면 그 값으로 편집을 새로 시작한다.
  if (baseBomi !== bomi) {
    setBaseBomi(bomi);
    const isMySave = sentLook !== null && isSameBomiLook(sentLook, bomi);
    if (isMySave) {
      setSentLook(null);
    } else if (!isSameBomiLook(draft, bomi)) {
      setDraft(getInitialDraft(bomi));
    }
  }

  const [category, setCategory] = useState<BomiCategory>('HAIR');
  const {
    scrollRef,
    canScrollLeft,
    canScrollRight,
    scrollCategories,
    revealCategory,
  } = useCategoryScroll({ edgeInset: CATEGORY_EDGE_WIDTH });

  const handleCategoryClick = (item: BomiCategory) => {
    setCategory(item);
    revealCategory(item);
    // 모바일은 미리보기와 탭이 위에 붙어 있어, 목록을 내린 채 탭을 바꾸면 새 목록이 중간부터 보인다. 목록 처음으로 올린다.
    if (!isPC && window.matchMedia(STICKY_PREVIEW_MEDIA_QUERY).matches) {
      window.scrollTo({ top: 0 });
    }
  };
  // 기기 폭이 PC와 모바일 사이로 바뀌면 탭 줄이 새로 그려져 가로 스크롤이 처음으로 돌아간다. 고른 탭을 다시 보이게 한다.
  // revealCategory는 새 탭 줄이 연결되면 바뀐다(useCategoryScroll).
  // 탭을 누를 때는 handleCategoryClick이 이미 보이게 하므로, 고른 탭은 ref로 읽어 탭 줄이 바뀔 때만 실행한다
  const categoryRef = useRef(category);
  categoryRef.current = category;
  useEffect(() => {
    revealCategory(categoryRef.current);
  }, [revealCategory]);

  // 저장 불가 안내가 붙으면 저장 바가 높아지므로, 실제 높이를 재서 아이템 칸의 스크롤 여백에 쓴다
  const saveBarRef = useRef<HTMLDivElement>(null);
  const [saveBarHeight, setSaveBarHeight] = useState(DEFAULT_SAVE_BAR_HEIGHT);

  useEffect(() => {
    const saveBar = saveBarRef.current;
    if (!saveBar) return;

    const resizeObserver = new ResizeObserver(() => {
      setSaveBarHeight(saveBar.offsetHeight);
    });
    resizeObserver.observe(saveBar);
    return () => resizeObserver.disconnect();
  }, []);

  const { mutate: saveBomi, isPending } = useSaveBomiMutation();
  // 저장 결과는 토스트 대신 저장 버튼에서 보여 준다. 모바일에서 토스트가 저장 바와 하단 탭 위를 덮기 때문이다.
  const [isJustSaved, setIsJustSaved] = useState(false);

  useEffect(() => {
    if (!isJustSaved) return;

    const timerId = window.setTimeout(
      () => setIsJustSaved(false),
      SAVED_FEEDBACK_MS,
    );
    return () => window.clearTimeout(timerId);
  }, [isJustSaved]);

  // 마지막 동작이 저장이었는지. 저장 완료 뒤 내려가며 사라지는 버튼의 모습을 정한다.
  const [isLastActionSave, setIsLastActionSave] = useState(false);
  const isDirty = !isSameBomiLook(draft, bomi);
  // 저장 뒤 다시 바꾸면 바로 저장하기 버튼으로 돌아간다
  const isShowingSaved = isJustSaved && !isDirty;

  const isLocked = (item: BomiItem) =>
    !item.isBasic && !bomi.ownedItemIds.includes(item.id);
  // 잠긴 아이템도 미리 입어 볼 수 있다. 입고 있으면 서버가 저장을 거절하므로 저장만 막는다.
  // 착용 ID를 기준으로 본다. 미리보기 중에 카탈로그가 갱신돼 입은 아이템이 빠지면, 화면에 없는 ID가 저장되지 않게 그것도 막는다.
  const wornItemIds = Object.values(draft.items).filter(
    (itemId): itemId is number => itemId !== null,
  );
  const isUnavailable = (itemId: number) => {
    const item = catalogItems.find(({ id }) => id === itemId);
    return !item || isLocked(item);
  };
  const isWearingUnavailableItem = wornItemIds.some(isUnavailable);
  const isSaveDisabled = !isDirty || isPending || isWearingUnavailableItem;
  // 떠 있는 저장 버튼은 바꾼 것이 있거나, 저장 완료나 저장 불가 안내를 보여 줄 때만 올라온다
  const isSaveButtonHidden =
    isFloatingSaveBar &&
    !isDirty &&
    !isShowingSaved &&
    !isWearingUnavailableItem;
  // 떠 있는 저장 버튼이 보일 때만, 목록 끝이 버튼에 가리지 않을 만큼 아래를 비운다. 숨어 있으면 비우지 않는다.
  // 저장 바 아래 여백과 페이지 아래 여백은 이미 버튼 밑에 있어 빼고, 버튼 위에 SAVE_BUTTON_GAP만 남긴다.
  const optionsBottomSpace =
    isFloatingSaveBar && !isSaveButtonHidden
      ? Math.max(
          saveBarHeight -
            SAVE_BAR_PADDING -
            MOBILE_HORIZONTAL_PADDING +
            SAVE_BUTTON_GAP,
          0,
        )
      : 0;
  // 저장 완료 뒤 내려가며 사라지는 동안에도 "저장했어요" 모습을 유지한다
  const isSaveButtonSaved =
    isShowingSaved || (isSaveButtonHidden && isLastActionSave);

  // 선택 슬롯만 null(미착용)이 들어온다
  const getLookWith = (
    slot: BomiWornSlot,
    itemId: number | null,
  ): BomiLook => ({
    ...draft,
    items: { ...draft.items, [BOMI_SLOT_KEYS[slot]]: itemId },
  });

  const handleItemSelect = (slot: BomiWornSlot, itemId: number | null) => {
    // 저장 완료 표시 중에 바꿨다가 되돌려도 "저장했어요"로 돌아가지 않게 완료 표시를 끝낸다
    setIsJustSaved(false);
    setIsLastActionSave(false);
    setDraft(getLookWith(slot, itemId));
  };

  const handleSaveClick = () => {
    setSentLook(draft);
    // 앞선 저장의 완료 표시가 남아 있어도 끄고 시작해, 이번 성공에서 2초를 새로 센다
    setIsJustSaved(false);
    saveBomi(draft, {
      onSuccess: () => {
        setIsJustSaved(true);
        setIsLastActionSave(true);
      },
      onError: () => setSentLook(null),
    });
  };

  const renderThumbnail = (slot: BomiWornSlot, look: BomiLook) => {
    if (BOMI_FACE_THUMBNAIL_SLOTS.includes(slot)) {
      return <BomiAvatar {...look} size={THUMBNAIL_SIZE} variant="face" />;
    }

    const partSlot = BOMI_PART_THUMBNAIL_SLOTS.find((part) => part === slot);
    return partSlot ? (
      <BomiAvatar
        {...look}
        size={THUMBNAIL_SIZE}
        variant="part"
        partSlot={partSlot}
      />
    ) : (
      <BomiAvatar {...look} size={FULL_THUMBNAIL_SIZE} />
    );
  };

  const renderOptions = () => {
    const slot = category;
    const slotItems = catalogItems.filter((item) => item.slot === slot);
    const hasLockedItem = slotItems.some(isLocked);
    const isOptional = BOMI_OPTIONAL_SLOTS.includes(slot);

    return (
      <>
        {hasLockedItem && (
          <LockNotice>
            <Lock size={12} strokeWidth={2.4} aria-hidden />
            {t('bomi.lockReason')}
          </LockNotice>
        )}
        <OptionGrid isPC={isPC} saveBarHeight={saveBarHeight}>
          {isOptional && (
            <BomiOptionButton
              thumbnail={
                <NoneIcon>
                  <Ban size={32} strokeWidth={1.6} />
                </NoneIcon>
              }
              label={t('bomi.none')}
              isSelected={draft.items[BOMI_SLOT_KEYS[slot]] === null}
              onSelect={() => handleItemSelect(slot, null)}
            />
          )}
          {slotItems.map((item) => (
            <BomiOptionButton
              key={item.id}
              thumbnail={renderThumbnail(slot, getLookWith(slot, item.id))}
              label={item.name}
              isSelected={draft.items[BOMI_SLOT_KEYS[slot]] === item.id}
              isLocked={isLocked(item)}
              isUnlocked={!item.isBasic && bomi.ownedItemIds.includes(item.id)}
              onSelect={() => handleItemSelect(slot, item.id)}
            />
          ))}
        </OptionGrid>
      </>
    );
  };

  const categoryBar = (
    <CategoryBar>
      <CategoryList ref={scrollRef} role="group" aria-label={t('bomi.title')}>
        {BOMI_CATEGORIES.map((item) => {
          const CategoryIcon = BOMI_CATEGORY_ICONS[item];

          return (
            <CategoryButton
              key={item}
              type="button"
              data-category={item}
              aria-pressed={category === item}
              isSelected={category === item}
              onClick={() => handleCategoryClick(item)}
            >
              <CategoryIcon width={16} height={16} aria-hidden />
              {t(`bomi.categories.${item}`)}
            </CategoryButton>
          );
        })}
      </CategoryList>

      {canScrollLeft && (
        <EdgeHint side="left">
          <ScrollButton
            type="button"
            aria-label={t('bomi.scrollCategoriesLeft')}
            onClick={() => scrollCategories('left')}
          >
            <ChevronLeft size={20} strokeWidth={2.4} aria-hidden />
          </ScrollButton>
        </EdgeHint>
      )}
      {canScrollRight && (
        <EdgeHint side="right">
          <ScrollButton
            type="button"
            aria-label={t('bomi.scrollCategoriesRight')}
            onClick={() => scrollCategories('right')}
          >
            <ChevronRight size={20} strokeWidth={2.4} aria-hidden />
          </ScrollButton>
        </EdgeHint>
      )}
    </CategoryBar>
  );

  return (
    <Container isPC={isPC}>
      {/* 모바일은 미리보기와 카테고리 탭을 화면 위에 붙여, 아이템 목록을 내려도 입힌 모습을 보며 고를 수 있게 한다 */}
      <PreviewArea isPC={isPC}>
        <BomiStage look={draft} />
        {!isPC && <SheetTop>{categoryBar}</SheetTop>}
      </PreviewArea>

      <Panel isPC={isPC}>
        {isPC && categoryBar}

        <OptionsWrapper bottomSpace={optionsBottomSpace}>
          {renderOptions()}
        </OptionsWrapper>

        <SaveBar ref={saveBarRef} isPC={isPC} isFloating={isFloatingSaveBar}>
          {isWearingUnavailableItem && (
            // 떠 있는 버튼은 버튼 글자로 대신 알리고, 자세한 안내는 스크린리더에만 읽힌다
            <SaveBlockedNotice role="status" isFloating={isFloatingSaveBar}>
              <Lock size={12} strokeWidth={2.4} aria-hidden />
              {t('bomi.unavailableSaveBlocked')}
            </SaveBlockedNotice>
          )}
          <SaveButton
            onClick={handleSaveClick}
            disabled={isSaveDisabled}
            isSaved={isSaveButtonSaved}
            isFloating={isFloatingSaveBar}
            isHidden={isSaveButtonHidden}
            aria-hidden={isSaveButtonHidden || undefined}
          >
            {isFloatingSaveBar && isWearingUnavailableItem ? (
              <>
                <Lock size={16} strokeWidth={2.4} aria-hidden />
                {t('bomi.lockedItemWorn')}
              </>
            ) : (
              <>
                {(isFloatingSaveBar || isSaveButtonSaved) && (
                  <Check size={18} strokeWidth={2.4} aria-hidden />
                )}
                {t(isSaveButtonSaved ? 'bomi.saved' : 'bomi.save')}
              </>
            )}
          </SaveButton>
          {/* 버튼 문구 변화는 스크린리더가 놓치므로, 저장 성공만 따로 읽어 준다 */}
          <SaveStatus role="status">
            {isShowingSaved && t('bomi.saved')}
          </SaveStatus>
        </SaveBar>
      </Panel>
    </Container>
  );
};

export default BomiEditor;

const Container = styled.div<{ isPC: boolean }>`
  width: 100%;

  display: flex;
  gap: ${({ isPC }) => (isPC ? '32px' : '0')};
  flex-direction: ${({ isPC }) => (isPC ? 'row' : 'column')};
  align-items: ${({ isPC }) => (isPC ? 'flex-start' : 'stretch')};
`;

// 모바일은 화면 높이가 충분할 때만 고정 헤더 아래에 붙는다. 아이템 목록이 이 아래로 지나가도록 배경을 채운다.
// 미리보기가 페이지 위 여백만큼 위로 올라가 있어(BomiStage), 그만큼 내려 붙여야 헤더에 가려지지 않는다.
// 화면 높이는 useDevice로 알 수 없어 @media로 나눈다.
const PreviewArea = styled.div<{ isPC: boolean }>`
  top: ${({ theme }) =>
    `calc(${theme.heights.headerMobile} + ${theme.safeArea.top} + ${MOBILE_HORIZONTAL_PADDING}px)`};
  z-index: ${({ isPC, theme }) => (isPC ? 'auto' : theme.zIndex.content)};

  display: flex;
  flex: ${({ isPC }) => (isPC ? '1' : 'none')};
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.white};

  @media (height >= 640px) {
    position: ${({ isPC }) => (isPC ? 'static' : 'sticky')};
  }
`;

// 모바일은 탭이 담긴 둥근 시트 윗부분이 미리보기 위로 살짝 올라온다
const SheetTop = styled.div`
  position: relative;
  margin: -24px -${MOBILE_HORIZONTAL_PADDING}px 0;
  padding: 8px ${MOBILE_HORIZONTAL_PADDING}px 0;
  border-radius: 24px 24px 0 0;
  box-shadow: 0 -4px 12px rgb(0 0 0 / 6%);

  background-color: ${({ theme }) => theme.colors.white};
`;

const Panel = styled.div<{ isPC: boolean }>`
  position: relative;
  width: ${({ isPC }) => (isPC ? '400px' : 'auto')};
  padding-top: ${({ isPC }) => (isPC ? '0' : '16px')};

  display: flex;
  gap: 16px;
  flex-direction: column;
  flex-shrink: 0;

  background-color: ${({ theme }) => theme.colors.white};
`;

const CategoryBar = styled.div`
  position: relative;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};
`;

// 탭이 화면 폭보다 많아지면 가로로 넘긴다
const CategoryList = styled.div`
  display: flex;
  gap: 20px;

  overflow-x: auto;

  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const CategoryButton = styled.button<{ isSelected: boolean }>`
  height: 44px;
  border-bottom: 2px solid
    ${({ isSelected, theme }) =>
      isSelected ? theme.colors.textPrimary : 'transparent'};

  display: flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;

  color: ${({ isSelected, theme }) =>
    isSelected ? theme.colors.textPrimary : theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

// 넘길 탭이 남은 쪽 끝을 흐리게 덮어, 탭이 더 있다는 것을 보여 준다
const EdgeHint = styled.div<{ side: 'left' | 'right' }>`
  position: absolute;
  width: ${CATEGORY_EDGE_WIDTH}px;

  display: flex;
  align-items: center;
  justify-content: ${({ side }) =>
    side === 'left' ? 'flex-start' : 'flex-end'};

  background: linear-gradient(
    to ${({ side }) => (side === 'left' ? 'right' : 'left')},
    ${({ theme }) => theme.colors.white} 40%,
    ${({ theme }) => `${theme.colors.white}00`}
  );

  /* 탭 아래 2px은 선택 밑줄 자리라, 그 위 영역의 가운데에 화살표를 맞춘다 */
  inset: ${({ side }) => (side === 'left' ? '0 auto 2px 0' : '0 0 2px auto')};

  pointer-events: none;
`;

const ScrollButton = styled.button`
  width: 24px;
  height: 24px;

  display: flex;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textSecondary};

  pointer-events: auto;
`;

// 모바일·태블릿은 저장 버튼이 화면에 고정돼 떠 있어, 목록 끝이 버튼에 가리지 않게 아래를 비운다(optionsBottomSpace)
const OptionsWrapper = styled.div<{ bottomSpace: number }>`
  padding-bottom: ${({ bottomSpace }) => bottomSpace}px;

  display: flex;
  gap: 12px;
  flex-direction: column;
`;

const LockNotice = styled.p`
  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

// 옷이 늘어나도 한눈에 보이도록 옷장처럼 한 줄에 3칸씩 둔다
const OptionGrid = styled.div<{ isPC: boolean; saveBarHeight: number }>`
  display: grid;
  gap: 8px;

  grid-template-columns: repeat(3, 1fr);

  /* 미리보기·탭이 위에, 저장 바·하단 탭이 아래에 붙어 있어 키보드로 옮긴 칸이 그 밑에 가리지 않게 한다 */
  @media (height >= 640px) {
    > * {
      scroll-margin-bottom: ${({ isPC, saveBarHeight, theme }) =>
        isPC
          ? '0'
          : `calc(${theme.heights.bottomNav} + ${theme.safeArea.bottom} + ${saveBarHeight}px)`};
      scroll-margin-top: ${({ isPC, theme }) =>
        isPC
          ? '0'
          : `calc(${theme.heights.headerMobile} + ${theme.safeArea.top} + ${MOBILE_HORIZONTAL_PADDING + STICKY_PREVIEW_HEIGHT}px)`};
    }
  }
`;

const NoneIcon = styled.span`
  display: flex;
  color: ${({ theme }) => theme.colors.stroke};
`;

// 옵션 목록이 길어져도 저장 버튼이 보이도록 화면 아래(모바일은 하단 탭 위)에 붙인다
// 모바일·태블릿은 페이지 길이와 상관없이 하단 탭 바로 위 오른쪽에 고정한다. 목록이 짧아도 위로 올라가지 않는다.
// PC는 목록 아래에 붙어 있다가 화면 아래에 닿으면 붙는다(sticky).
const SaveBar = styled.div<{ isPC: boolean; isFloating: boolean }>`
  position: ${({ isFloating }) => (isFloating ? 'fixed' : 'sticky')};
  right: ${({ isFloating }) =>
    isFloating ? `${MOBILE_HORIZONTAL_PADDING}px` : 'auto'};
  bottom: ${({ isPC, theme }) =>
    isPC ? '0' : `calc(${theme.heights.bottomNav} + ${theme.safeArea.bottom})`};
  z-index: ${({ isFloating, theme }) =>
    isFloating ? theme.zIndex.content : 'auto'};
  padding: ${SAVE_BAR_PADDING}px 0;

  display: flex;
  flex-direction: column;
  align-items: ${({ isFloating }) => (isFloating ? 'flex-end' : 'stretch')};

  background: ${({ isFloating, theme }) =>
    isFloating ? 'transparent' : theme.colors.white};

  /* 버튼만 터치를 받는다(SaveButton). */
  pointer-events: ${({ isFloating }) => (isFloating ? 'none' : 'auto')};
`;

// PC는 버튼 위에 안내를 보여 주고, 떠 있는 버튼(모바일·태블릿)은 화면에서 감추고 스크린리더에만 읽힌다
const SaveBlockedNotice = styled.p<{ isFloating: boolean }>`
  margin-bottom: 8px;

  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};

  ${({ isFloating }) =>
    isFloating &&
    `
      overflow: hidden;
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      white-space: nowrap;
      clip-path: inset(50%);
    `}
`;

// 모바일·태블릿은 오른쪽 아래에 작게 떠 있다가, 바꾼 것이 없으면 아래로 천천히 내려가며 사라진다.
// 하단 탭(z-index header) 위에 붙어 있고, 내려갈 때는 하단 탭 뒤로 들어가 탭을 가리지 않는다.
// 모바일·태블릿은 오른쪽 아래에 작게 떠 있다가, 바꾼 것이 없으면 아래로 천천히 내려가며 사라진다.
// 하단 탭(z-index header) 바로 위에 붙어 있고, 내려갈 때는 하단 탭 뒤로 들어가 탭을 가리지 않는다.
const SaveButton = styled(Button)<{
  isSaved: boolean;
  isFloating: boolean;
  isHidden: boolean;
}>`
  width: ${({ isFloating }) => (isFloating ? 'auto' : '100%')};
  height: ${({ isFloating }) => (isFloating ? '44px' : '48px')};
  padding: ${({ isFloating }) => (isFloating ? '0 20px' : '0')};
  border-radius: 24px;
  box-shadow: ${({ isFloating }) =>
    isFloating ? '0 8px 20px rgb(254 94 4 / 28%)' : 'none'};

  gap: 4px;

  font: ${({ theme }) => theme.fonts.t6Bold};

  opacity: ${({ isHidden }) => (isHidden ? 0 : 1)};

  pointer-events: ${({ isHidden }) => (isHidden ? 'none' : 'auto')};
  transform: ${({ isHidden }) => (isHidden ? 'translateY(24px)' : 'none')};

  transition:
    opacity 0.3s ease,
    transform 0.3s ease;

  &:disabled {
    ${({ isFloating, isHidden, isSaved, theme }) => {
      // 저장 직후에는 바꾼 것이 없어 비활성이지만, 흐리게 두지 않고 저장 완료를 또렷하게 보여 준다
      if (isSaved) {
        return `
          box-shadow: none;
          background-color: ${theme.colors.primaryInfo};
          color: ${theme.colors.primaryBomBom};
          cursor: default;
          opacity: ${isHidden ? 0 : 1};
        `;
      }
      // 바꾼 것을 되돌려 내려가며 사라질 때는 직전의 주황 모습을 그대로 둔다
      if (isHidden) {
        return `
          background-color: ${theme.colors.primaryBomBom};
          color: ${theme.colors.white};
          opacity: 0;
        `;
      }
      // 떠 있는 버튼은 목록 위에 있어, 공용 버튼의 반투명 비활성 대신 불투명한 회색으로 둔다
      if (isFloating) {
        return `
          box-shadow: none;
          background-color: ${theme.colors.disabledBackground};
          color: ${theme.colors.disabledText};
          opacity: 1;
        `;
      }
      return '';
    }}
  }
`;

const SaveStatus = styled.p`
  overflow: hidden;
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;

  white-space: nowrap;

  clip-path: inset(50%);
`;
