import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Container,
  Divider,
  Footer,
  Form,
  FormGroup,
  Input,
  Label,
  Section,
  SectionTitle,
  Select,
  TextArea,
} from './NewsletterFormStyles';
import { categoriesQueries } from '@/apis/categories/categories.query';
import { useCreateNewsletter } from '@/apis/newsletters/newsletters.query';
import { Button } from '@/components/Button';
import { Layout } from '@/components/Layout';
import TranslationEditor from '@/components/TranslationEditor';
import PublicationCountryField from '@/pages/newsletters/PublicationCountryField';
import {
  type NewsletterCategoryType,
  PREVIOUS_STRATEGY_LABELS,
} from '@/types/newsletter';
import {
  newsletterFields,
  translationChanges,
  type NewsletterTranslation,
} from '@/types/translation';

export const Route = createFileRoute('/_admin/newsletters/new')({
  component: NewsletterCreatePage,
});

const DEFAULT_SEARCH = {
  sort: 'POPULAR',
  page: 0,
  size: 10,
  keyword: '',
  category: '',
  previousStrategy: '',
  status: '',
};

function NewsletterCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: categories = [] } = useQuery(categoriesQueries.list());
  const { mutate: createNewsletter, isPending } = useCreateNewsletter();

  const [rows, setRows] = useState<NewsletterTranslation[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    imageUrl: '',
    email: '',
    verificationEmails: '',
    category: '' as NewsletterCategoryType | '',
    mainPageUrl: '',
    subscribeUrl: '',
    publicationCountry: 'KR',
    issueCycle: '',
    sender: '',
    previousNewsletterUrl: '',
    subscribeMethod: '',
    previousStrategy: 'INACTIVE',
    previousFixedCount: 0,
    previousRecentCount: 0,
    previousExposureRatio: 0,
  });

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formData.category) {
      alert('카테고리를 선택해주세요.');
      return;
    }

    createNewsletter(
      {
        ...formData,
        translations: translationChanges([], rows, newsletterFields),
        verificationEmails: formData.verificationEmails
          .split(',')
          .map((email) => email.trim())
          .filter(Boolean),
        category: formData.category as string,
      },
      {
        onSuccess: () => {
          alert('뉴스레터가 성공적으로 등록되었습니다.');
          void queryClient.invalidateQueries({ queryKey: ['newsletters'] });
          void navigate({
            to: '/newsletters',
            search: DEFAULT_SEARCH,
          });
        },
        onError: (error) => {
          alert(`등록 실패: ${error.message}`);
        },
      },
    );
  };

  return (
    <Layout title="뉴스레터 등록">
      <Container>
        <Form onSubmit={handleSubmit}>
          <Section>
            <SectionTitle>기본 정보</SectionTitle>
            <FormGroup>
              <Label required>이름</Label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="뉴스레터 이름을 입력세요"
                required
              />
            </FormGroup>
            <FormGroup>
              <Label required>설명</Label>
              <TextArea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="뉴스레터에 대한 설명을 입력하세요"
                required
              />
            </FormGroup>
            <FormGroup>
              <Label required>카테고리</Label>
              <Select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">카테고리 선택</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </Select>
            </FormGroup>
            <PublicationCountryField
              value={formData.publicationCountry}
              onChange={handleChange}
            />
            <FormGroup>
              <Label required>썸네일 이미지 URL</Label>
              <Input
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/image.png"
                required
              />
            </FormGroup>
          </Section>

          <Divider />

          <Section>
            <SectionTitle>발행 정보</SectionTitle>
            <FormGroup>
              <Label required>발송자 이름</Label>
              <Input
                name="sender"
                value={formData.sender}
                onChange={handleChange}
                placeholder="발송자 이름"
                required
              />
            </FormGroup>
            <FormGroup>
              <Label required>발송자 이메일</Label>
              <Input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="sender@example.com"
                required
              />
            </FormGroup>
            <FormGroup>
              <Label htmlFor="verificationEmails">인증 메일 발신 주소</Label>
              <Input
                id="verificationEmails"
                name="verificationEmails"
                type="email"
                multiple
                value={formData.verificationEmails}
                onChange={handleChange}
                placeholder="주소가 여러 개면 쉼표로 구분하세요"
              />
            </FormGroup>
            <FormGroup>
              <Label required>발행 주기</Label>
              <Input
                name="issueCycle"
                value={formData.issueCycle}
                onChange={handleChange}
                placeholder="예: 매주 월요일, 수 2회"
                required
              />
            </FormGroup>
          </Section>

          <Divider />

          <Section>
            <SectionTitle>연결 및 구독</SectionTitle>
            <FormGroup>
              <Label required>홈페이지 URL</Label>
              <Input
                name="mainPageUrl"
                value={formData.mainPageUrl}
                onChange={handleChange}
                placeholder="https://example.com"
                required
              />
            </FormGroup>
            <FormGroup>
              <Label required>구독 페이지 URL</Label>
              <Input
                name="subscribeUrl"
                value={formData.subscribeUrl}
                onChange={handleChange}
                placeholder="https://example.com/subscribe"
                required
              />
            </FormGroup>
            <FormGroup>
              <Label>구독 방식 (선택)</Label>
              <Input
                name="subscribeMethod"
                value={formData.subscribeMethod}
                onChange={handleChange}
                placeholder="예: 이메일 입력, 홈페이지 가입"
              />
            </FormGroup>
            <FormGroup>
              <Label>지난 뉴스레터 아카이브 URL (선택)</Label>
              <Input
                name="previousNewsletterUrl"
                value={formData.previousNewsletterUrl}
                onChange={handleChange}
                placeholder="https://example.com/archive"
              />
            </FormGroup>
          </Section>

          <Divider />

          <Section>
            <SectionTitle>지난 뉴스레터 정책</SectionTitle>
            <FormGroup>
              <Label required>공개 전략</Label>
              <Select
                name="previousStrategy"
                value={formData.previousStrategy}
                onChange={handleChange}
                required
              >
                {Object.entries(PREVIOUS_STRATEGY_LABELS).map(
                  ([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ),
                )}
              </Select>
            </FormGroup>

            {formData.previousStrategy !== 'INACTIVE' && (
              <>
                <FormGroup>
                  <Label required>고정 수집 개수</Label>
                  <Input
                    name="previousFixedCount"
                    type="number"
                    value={formData.previousFixedCount}
                    onChange={handleChange}
                    min="0"
                    required
                  />
                </FormGroup>
                <FormGroup>
                  <Label required>최신 수집 개수</Label>
                  <Input
                    name="previousRecentCount"
                    type="number"
                    value={formData.previousRecentCount}
                    onChange={handleChange}
                    min="0"
                    required
                  />
                </FormGroup>
                <FormGroup>
                  <Label required>노출 비율 (%)</Label>
                  <Input
                    name="previousExposureRatio"
                    type="number"
                    value={formData.previousExposureRatio}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    required
                  />
                </FormGroup>
              </>
            )}
          </Section>

          <TranslationEditor
            rows={rows}
            fields={newsletterFields}
            labels={['이름', '설명']}
            onChange={setRows}
          />
          <Footer>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                void navigate({
                  to: '/newsletters',
                  search: DEFAULT_SEARCH,
                });
              }}
            >
              취소
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? '등록 중...' : '등록하기'}
            </Button>
          </Footer>
        </Form>
      </Container>
    </Layout>
  );
}
