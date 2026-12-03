import { REFRESH_EMOJI } from '@/config/emojis';
import type { Botrucho } from '@/mongodb';
import { addDays, bogotaDate } from '@/services/football/date.util';
import { filterByDate } from '@/services/football/football-embed';
import { buildDailyPages } from '@/services/football/football-post';
import { getTeamShields } from '@/services/football/team-shields';
import { getEspnMatches } from '@/services/REST';
import type { FootballKeys, TranslationElement } from '@/types';
import { Info, logger } from '@/utils';

const UNREACHABLE_CHANNEL_CODES = [10003, 50001];

export const postDailyFootball = async (client: Botrucho): Promise<void> => {
  const dateKey = bogotaDate();
  const guilds = await client.guildData.getFootballChannels();
  const pending = guilds.filter(
    ({ serverID, footballChannelID, footballLastPostDate }) =>
      footballChannelID && footballLastPostDate !== dateKey && client.guilds.cache.has(serverID),
  );
  if (!pending.length) return;

  const matches = await getEspnMatches(dateKey, addDays(dateKey, 1));
  const todayMatches = matches ? filterByDate(matches, dateKey) : [];
  if (!todayMatches.length) {
    logger.log('No football matches to post today');
    return;
  }

  const shields = await getTeamShields(client, todayMatches);

  for (const { serverID, footballChannelID } of pending) {
    try {
      const channel = await client.channels.fetch(footballChannelID as string);
      if (!channel?.isSendable()) {
        await client.guildData.setFootballChannel(serverID, null);
        continue;
      }

      const texts = (await client.guilds.cache
        .get(serverID)
        ?.translate('FOOTBALL', client.guildData)) as TranslationElement<FootballKeys>;
      for (const page of buildDailyPages(dateKey, todayMatches, texts, shields)) {
        const message = await channel.send({ embeds: [Info(page)] });
        await message
          .react(REFRESH_EMOJI.markdown)
          .catch((error: unknown) => logger.error('Could not add the refresh reaction', error));
      }
      await client.guildData.setFootballLastPostDate(serverID, dateKey);
    } catch (error: unknown) {
      const code = (error as { code?: number }).code;
      if (code !== undefined && UNREACHABLE_CHANNEL_CODES.includes(code)) {
        await client.guildData.setFootballChannel(serverID, null);
      } else {
        logger.error(`Error posting daily football to guild ${serverID}:`, error);
      }
    }
  }
};
