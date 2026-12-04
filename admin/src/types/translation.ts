export type Translation<K extends string> = { language: string } & Partial<
  Record<K, string | null>
>;

export type NewsletterTranslation = Translation<'name' | 'description'>;
export type NoticeTranslation = Translation<'title' | 'content'>;

export const newsletterFields = ['name', 'description'] as const;
export const noticeFields = ['title', 'content'] as const;

export function translationChanges<K extends string>(
  before: Translation<K>[],
  after: Translation<K>[],
  fields: readonly K[],
): Translation<K>[] {
  const languages = new Set([...before, ...after].map((row) => row.language));
  const changes: Translation<K>[] = [];
  for (const language of languages) {
    const original = before.find((row) => row.language === language);
    const edited = after.find((row) => row.language === language);
    const values: Partial<Record<K, string | null>> = {};
    for (const field of fields) {
      const previous = original?.[field] ?? '';
      const value = edited?.[field] ?? '';
      if (previous !== value && (previous.trim() || value.trim())) {
        values[field] = value.trim() ? value : null;
      }
    }
    if (Object.keys(values).length) changes.push({ language, ...values });
  }
  return changes;
}
