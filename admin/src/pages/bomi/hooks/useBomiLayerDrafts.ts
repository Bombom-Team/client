import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { prepareBomiLayerImage } from '../utils/bomiLayerImage';
import { createBomiLayerDrafts } from '../utils/bomiLayers';
import type { BomiCreatableSlot } from '../constants/bomiLayers';
import type { BomiLayerDraft } from '../types/bomiLayerDraft';

export const useBomiLayerDrafts = (initialSlot: BomiCreatableSlot) => {
  const [layers, setLayers] = useState(() =>
    createBomiLayerDrafts(initialSlot),
  );
  const objectUrlsRef = useRef(new Set<string>());
  // 변환 중에 슬롯을 바꾸거나 다른 파일을 고르면 늦게 끝난 결과를 버린다
  const requestIdsRef = useRef(new Map<string, number>());
  const nextRequestIdRef = useRef(0);

  const revokeObjectUrl = useCallback((objectUrl: string | null) => {
    if (!objectUrl) return;
    URL.revokeObjectURL(objectUrl);
    objectUrlsRef.current.delete(objectUrl);
  }, []);

  useEffect(() => {
    const objectUrls = objectUrlsRef.current;
    const requestIds = requestIdsRef.current;
    return () => {
      requestIds.clear();
      objectUrls.forEach((objectUrl) => URL.revokeObjectURL(objectUrl));
      objectUrls.clear();
    };
  }, []);

  const updateLayer = useCallback(
    (key: string, getNext: (layer: BomiLayerDraft) => BomiLayerDraft) => {
      setLayers((prev) =>
        prev.map((layer) => (layer.key === key ? getNext(layer) : layer)),
      );
    },
    [],
  );

  const clearImage = useCallback(
    (layer: BomiLayerDraft): BomiLayerDraft => {
      revokeObjectUrl(layer.objectUrl);
      return {
        ...layer,
        status: 'empty',
        file: null,
        objectUrl: null,
        errorMessage: null,
      };
    },
    [revokeObjectUrl],
  );

  const resetLayers = useCallback(
    (slot: BomiCreatableSlot) => {
      requestIdsRef.current.clear();
      setLayers((prev) => {
        prev.forEach(({ objectUrl }) => revokeObjectUrl(objectUrl));
        return createBomiLayerDrafts(slot);
      });
    },
    [revokeObjectUrl],
  );

  const selectFile = useCallback(
    async (key: string, file: File) => {
      const requestId = ++nextRequestIdRef.current;
      requestIdsRef.current.set(key, requestId);
      updateLayer(key, (layer) => ({
        ...clearImage(layer),
        status: 'processing',
      }));

      const isLatest = () => requestIdsRef.current.get(key) === requestId;
      try {
        const avifFile = await prepareBomiLayerImage(file);
        if (!isLatest()) return;
        const objectUrl = URL.createObjectURL(avifFile);
        objectUrlsRef.current.add(objectUrl);
        updateLayer(key, (layer) => ({
          ...layer,
          status: 'ready',
          file: avifFile,
          objectUrl,
        }));
      } catch (error) {
        if (!isLatest()) return;
        updateLayer(key, (layer) => ({
          ...layer,
          status: 'error',
          errorMessage:
            error instanceof Error
              ? error.message
              : '이미지를 처리하지 못했습니다.',
        }));
      }
    },
    [clearImage, updateLayer],
  );

  const setNotice = useCallback(
    (key: string, notice: string | null) => {
      updateLayer(key, (layer) => ({ ...layer, notice }));
    },
    [updateLayer],
  );

  const changeZIndex = useCallback(
    (key: string, zIndexInput: string) => {
      updateLayer(key, (layer) => ({ ...layer, zIndexInput }));
    },
    [updateLayer],
  );

  const toggleLayer = useCallback(
    (key: string, isEnabled: boolean) => {
      if (!isEnabled) requestIdsRef.current.delete(key);
      updateLayer(key, (layer) => ({
        ...(isEnabled ? layer : clearImage(layer)),
        isEnabled,
      }));
    },
    [clearImage, updateLayer],
  );

  return useMemo(
    () => ({
      layers,
      resetLayers,
      selectFile,
      setNotice,
      changeZIndex,
      toggleLayer,
    }),
    [layers, resetLayers, selectFile, setNotice, changeZIndex, toggleLayer],
  );
};
