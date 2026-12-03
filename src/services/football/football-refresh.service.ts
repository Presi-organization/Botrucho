import type { Message } from 'discord.js';

import type { Botrucho } from '@/mongodb';
import { addDays, bogotaDate } from '@/services/football/date.util';
import { filterByDate } from '@/services/football/football-embed';
import { buildDailyPages } from '@/services/football/football-post';
import { getTeamShields } from '@/services/football/team-shields';
import { getEspnMatches } from '@/services/REST';
import type { FootballKeys, TranslationElement } from '@/types';
import { Info } from '@/utils';

const MAX_CACHE_AGE_MS = 60_000;

const inFlight = new Set<string>();

export const refreshFootballPost = async (client: Botrucho, message: Message): Promise<void> => {
  if (!message.guild || inFlight.has(message.id)) return;
  inFlight.add(message.id);
  try {
    const dateKey = bogotaDate(message.createdAt);
    const matches = await getEspnMatches(dateKey, addDays(dateKey, 1), MAX_CACHE_AGE_MS);
    if (!matches) return;

    const texts = (await message.guild.translate(
      'FOOTBALL',
      client.guildData,
    )) as TranslationElement<FootballKeys>;
    const dayMatches = filterByDate(matches, dateKey);
    const shields = await getTeamShields(client, dayMatches);
    const [page] = buildDailyPages(dateKey, dayMatches, texts, shields);
    const shown = message.embeds[0];
    if (!page || (shown?.title === page.title && shown?.description === page.description)) return;

    await message.edit({ embeds: [Info(page)] });
  } finally {
    inFlight.delete(message.id);
  }
};
