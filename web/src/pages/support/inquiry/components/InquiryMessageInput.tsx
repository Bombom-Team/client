import { theme } from '@bombom/shared';
import { Button, toast, isWebView } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useInquiryImagesUploadMutation } from '@/pages/support/inquiry/hooks/useInquiryImagesUploadMutation';
import type { SendInquiryMessageBody } from '@/apis/inquiry/inquiry.api';
import type { ChangeEvent, ClipboardEvent, KeyboardEvent } from 'react';

const PhotoIcon = ({ color }: { color: string }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <rect
      x="2.5"
      y="3.75"
      width="15"
      height="12.5"
      rx="2"
      stroke={color}
      strokeWidth="1.5"
    />
    <circle cx="6.5" cy="7.5" r="1.25" fill={color} />
    <path
      d="M4 15l4.5-5 3 3.5 2-2.5 3.5 4"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface InquiryMessageInputProps {
  disabled?: boolean;
  isSubmitting?: boolean;
  onSubmit: (body: SendInquiryMessageBody) => Promise<unknown>;
}

const MAX_CONTENT_LENGTH = 500;
const MAX_IMAGE_COUNT = 4;

const InquiryMessageInput = ({
  disabled = false,
  isSubmitting = false,
  onSubmit,
}: InquiryMessageInputProps) => {
  const { t } = useTranslation();
  const [content, setContent] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const { mutate: mutateUploadImages, isPending: isUploading } =
    useInquiryImagesUploadMutation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 입력한 줄 수에 맞춰 입력칸 높이를 늘리고 줄인다. 최대 높이는 Textarea의 max-height로 제한한다.
  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [content]);

  const uploadImages = (files: File[]) => {
    if (imageUrls.length + files.length > MAX_IMAGE_COUNT) {
      toast.error(
        t('support.inquiry.message.maxImages', { count: MAX_IMAGE_COUNT }),
      );
      return;
    }

    mutateUploadImages(files, {
      onSuccess: ({ imageUrls: uploadedUrls }) => {
        setImageUrls((prev) => [...prev, ...(uploadedUrls ?? [])]);
      },
    });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    trackPostHogEvent('inquiry_image_attached', {
      count: files.length,
      trigger: 'file',
    });
    uploadImages(files);
  };

  /**
   * 클립보드에 이미지가 있으면 첨부로 업로드한다.
   * Word·엑셀처럼 텍스트를 복사할 때 미리보기 이미지를 함께 담는 프로그램이 있어,
   * 텍스트가 함께 있으면 기본 붙여넣기(텍스트)를 우선한다.
   */
  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    if (e.clipboardData.getData('text/plain')) return;

    const imageFiles = Array.from(e.clipboardData.files).filter((file) =>
      file.type.startsWith('image/'),
    );
    if (imageFiles.length === 0) return;

    e.preventDefault();
    if (isUploading) {
      toast.error(t('support.inquiry.message.uploading'));
      return;
    }

    trackPostHogEvent('inquiry_image_attached', {
      count: imageFiles.length,
      trigger: 'paste',
    });
    uploadImages(imageFiles);
  };

  const handleRemoveImage = (url: string) => {
    trackPostHogEvent('inquiry_image_removed', {});
    setImageUrls((prev) => prev.filter((imageUrl) => imageUrl !== url));
  };

  const handleSubmit = async () => {
    if (!content.trim() && imageUrls.length === 0) return;

    try {
      await onSubmit({
        content: content.trim() || undefined,
        imageUrls: imageUrls.length > 0 ? imageUrls : undefined,
      });
    } catch {
      return;
    }

    setContent('');
    setImageUrls([]);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      isWebView() ||
      e.key !== 'Enter' ||
      e.shiftKey ||
      e.nativeEvent.isComposing ||
      isSubmitting ||
      isUploading
    ) {
      return;
    }

    e.preventDefault();
    handleSubmit();
  };

  return (
    <Container>
      {imageUrls.length > 0 && (
        <PreviewRow>
          {imageUrls.map((url) => (
            <PreviewImageWrapper key={url}>
              <PreviewImage
                src={url}
                alt={t('support.inquiry.message.attachPreview')}
              />
              <RemoveButton
                type="button"
                onClick={() => handleRemoveImage(url)}
              >
                ×
              </RemoveButton>
            </PreviewImageWrapper>
          ))}
        </PreviewRow>
      )}

      <HiddenFileInput
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
      />

      <Textarea
        ref={textareaRef}
        rows={1}
        value={content}
        onChange={(e) =>
          setContent(e.target.value.slice(0, MAX_CONTENT_LENGTH))
        }
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        placeholder={t('support.inquiry.message.placeholder')}
        disabled={disabled}
      />

      <ActionBar>
        <AttachButton
          type="button"
          aria-label={t('support.inquiry.message.attachImage')}
          disabled={
            disabled || isUploading || imageUrls.length >= MAX_IMAGE_COUNT
          }
          onClick={() => fileInputRef.current?.click()}
        >
          <PhotoIcon color={theme.colors.textSecondary} />
        </AttachButton>

        <ActionBarRight>
          <CharCount>
            {content.length} / {MAX_CONTENT_LENGTH}
          </CharCount>

          <Button
            onClick={handleSubmit}
            disabled={
              disabled ||
              isSubmitting ||
              isUploading ||
              (!content.trim() && imageUrls.length === 0)
            }
          >
            {t('support.inquiry.message.send')}
          </Button>
        </ActionBarRight>
      </ActionBar>
    </Container>
  );
};

export default InquiryMessageInput;

const Container = styled.div`
  padding: 12px 16px;

  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const HiddenFileInput = styled.input`
  display: none;
`;

const Textarea = styled.textarea`
  width: 100%;
  min-height: 44px;
  max-height: 120px;
  padding: 12px 16px;
  border: none;
  border-radius: 16px;

  background: ${({ theme }) => theme.colors.dividers};
  font: ${({ theme }) => theme.fonts.t6Regular};

  resize: none;

  &:disabled {
    background-color: ${({ theme }) => theme.colors.disabledBackground};
  }
`;

const ActionBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const ActionBarRight = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const AttachButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const CharCount = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t2Regular};
`;

const PreviewRow = styled.div`
  display: flex;
  gap: 8px;
`;

const PreviewImageWrapper = styled.div`
  position: relative;
`;

const PreviewImage = styled.img`
  width: 56px;
  height: 56px;
  border-radius: 8px;

  object-fit: cover;
`;

const RemoveButton = styled.button`
  position: absolute;
  top: -6px;
  right: -6px;
  width: 20px;
  height: 20px;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background: ${({ theme }) => theme.colors.textPrimary};
  color: ${({ theme }) => theme.colors.white};
  font-size: 12px;
`;
