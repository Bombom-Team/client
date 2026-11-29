import { fetcher } from '@bombom/shared/apis';
import { useQuery } from '@tanstack/react-query';
import styled from '@emotion/styled';
import { useId, useState } from 'react';
import { Button } from './Button';
import {
  Section,
  SectionTitle,
  Label,
  FormGroup,
  Input,
  TextArea,
  Select,
} from '@/routes/_admin/newsletters/NewsletterFormStyles';
import type { Translation } from '@/types/translation';
import type { ReactNode } from 'react';

type LanguageOption = { code: string; label: string };

interface TranslationEditorProps<K extends string> {
  rows: Translation<K>[];
  fields: readonly [K, K];
  labels: readonly [string, string];
  onChange: (rows: Translation<K>[]) => void;
  renderBody?: (
    language: string,
    value: string,
    update: (v: string) => void,
  ) => ReactNode;
}

const TranslationEditor = <K extends string>({
  rows,
  fields,
  labels,
  onChange,
  renderBody,
}: TranslationEditorProps<K>) => {
  const id = useId();
  const [language, select] = useState('');
  const {
    data: languages = [],
    isError,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ['translation-languages'],
    queryFn: () =>
      fetcher.get<LanguageOption[]>({ path: '/translation-languages' }),
    staleTime: 5 * 60_000,
  });
  const available = languages.filter(
    ({ code }) => !rows.some((row) => row.language === code),
  );
  const selected = available.find(({ code }) => code === language);

  return (
    <Section as="section">
      <SectionTitle>번역</SectionTitle>
      {rows.map((row) => {
        const update = (key: K, value: string) =>
          onChange(
            rows.map((item) =>
              item.language === row.language ? { ...item, [key]: value } : item,
            ),
          );
        return (
          <Section
            key={row.language}
            role="group"
            aria-labelledby={id + row.language}
          >
            <Label as="strong" id={id + row.language}>
              {languages.find(({ code }) => code === row.language)?.label ??
                row.language}
            </Label>
            <FormGroup>
              <Label htmlFor={id + row.language + fields[0]}>{labels[0]}</Label>
              <Input
                id={id + row.language + fields[0]}
                maxLength={255}
                value={row[fields[0]] ?? ''}
                onChange={(e) => update(fields[0], e.target.value)}
              />
            </FormGroup>
            {renderBody ? (
              renderBody(row.language, row[fields[1]] ?? '', (value) =>
                update(fields[1], value),
              )
            ) : (
              <FormGroup>
                <Label htmlFor={id + row.language + fields[1]}>
                  {labels[1]}
                </Label>
                <TextArea
                  id={id + row.language + fields[1]}
                  maxLength={255}
                  value={row[fields[1]] ?? ''}
                  onChange={(e) => update(fields[1], e.target.value)}
                />
              </FormGroup>
            )}
            <div>
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() =>
                  onChange(
                    rows.filter((item) => item.language !== row.language),
                  )
                }
              >
                이 언어 삭제
              </Button>
            </div>
          </Section>
        );
      })}
      {isPending && <span role="status">번역 언어를 불러오는 중입니다.</span>}
      {isError && (
        <div role="alert">
          번역 언어를 불러오지 못했습니다.{' '}
          <Button
            variant="secondary"
            size="sm"
            type="button"
            onClick={() => void refetch()}
          >
            다시 시도
          </Button>
        </div>
      )}
      {!isPending && !isError && (
        <LanguageActions>
          <Select
            disabled={!available.length}
            aria-label="추가할 번역 언어"
            value={selected?.code ?? ''}
            onChange={(e) => select(e.target.value)}
          >
            <option value="">
              {available.length ? '언어 선택' : '추가할 언어 없음'}
            </option>
            {available.map(({ code, label }) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </Select>
          <Button
            type="button"
            disabled={!selected}
            onClick={() => {
              if (!selected) return;
              onChange([
                ...rows,
                { language: selected.code } as Translation<K>,
              ]);
              select('');
            }}
          >
            언어 추가
          </Button>
        </LanguageActions>
      )}
    </Section>
  );
};

export default TranslationEditor;

const LanguageActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: ${({ theme }) => theme.spacing.sm};
`;
