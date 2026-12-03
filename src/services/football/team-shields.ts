import { footballCompetitions } from '@/config/football-competitions';
import type { Botrucho } from '@/mongodb';
import type { FootballMatch, TeamShields } from '@/types';
import { logger } from '@/utils';

const WAIT_MS = 8_000;

const pending = new Map<string, Promise<void>>();
let known: Promise<Map<string, string>> | undefined;

const smallLogo = (url: string): string =>
  `https://a.espncdn.com/combiner/i?img=${new URL(url).pathname}&w=64&h=64`;

const loadKnown = async (client: Botrucho): Promise<Map<string, string>> => {
  const emojis = await client.application!.emojis.fetch();
  return new Map(emojis.map((emoji) => [emoji.name as string, emoji.toString()]));
};

const upload = (
  client: Botrucho,
  names: Map<string, string>,
  name: string,
  logo: string,
): Promise<void> => {
  let task = pending.get(name);
  if (!task) {
    task = client
      .application!.emojis.create({ attachment: smallLogo(logo), name })
      .then((emoji) => void names.set(name, emoji.toString()))
      .catch((error: unknown) => logger.error(`Could not upload the team shield ${name}`, error))
      .finally(() => pending.delete(name));
    pending.set(name, task);
  }
  return task;
};

export const getTeamShields = async (
  client: Botrucho,
  matches: FootballMatch[],
): Promise<TeamShields> => {
  const wanted = new Set(
    footballCompetitions.filter((competition) => competition.shields).map(({ key }) => key),
  );
  const teams = new Map<string, string>();
  for (const match of matches.filter(({ competitionKey }) => wanted.has(competitionKey))) {
    if (match.homeId && match.homeLogo) teams.set(match.homeId, match.homeLogo);
    if (match.awayId && match.awayLogo) teams.set(match.awayId, match.awayLogo);
  }
  if (!teams.size) return new Map();

  try {
    known ??= loadKnown(client);
    const names = await known;
    const uploads = [...teams]
      .filter(([id]) => !names.has(`t_${id}`))
      .map(([id, logo]) => upload(client, names, `t_${id}`, logo));
    if (uploads.length) {
      // Discord rate limits uploads, so late ones finish in the background for the next post
      let timer: NodeJS.Timeout | undefined;
      await Promise.race([
        Promise.all(uploads),
        new Promise((resolve) => (timer = setTimeout(resolve, WAIT_MS))),
      ]);
      clearTimeout(timer);
    }
    return new Map(
      [...teams.keys()].flatMap((id) => {
        const shield = names.get(`t_${id}`);
        return shield ? [[id, shield] as const] : [];
      }),
    );
  } catch (error: unknown) {
    known = undefined;
    logger.error('Could not load the team shields', error);
    return new Map();
  }
};
