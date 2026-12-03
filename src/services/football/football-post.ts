import { formatLongDate } from '@/services/football/date.util';
import { buildFootballPages } from '@/services/football/football-embed';
import type {
  FootballKeys,
  FootballMatch,
  FootballPage,
  TeamShields,
  TranslationElement,
} from '@/types';

export const buildDailyPages = (
  dateKey: string,
  matches: FootballMatch[],
  texts: TranslationElement<FootballKeys>,
  shields?: TeamShields,
): FootballPage[] =>
  buildFootballPages({
    title: texts.TITLE_TODAY.replace('${date}', formatLongDate(dateKey, texts.LOCALE)),
    matches,
    maxPages: 1,
    moreHint: texts.HINT_COMMAND,
    texts,
    shields,
  });
