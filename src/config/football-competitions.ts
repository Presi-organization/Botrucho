import { COMPETITION_EMOJI } from '@/config/emojis';
import type { FootballCompetition } from '@/types';

// espnId is the numeric league id found in an event uid ("s:600~l:775~e:...").
export const footballCompetitions: FootballCompetition[] = [
  {
    key: 'champions',
    espnId: '775',
    name: 'Champions League',
    emoji: COMPETITION_EMOJI.trophy,
    shields: true,
  },
  { key: 'europaleague', espnId: '776', name: 'Europa League', emoji: COMPETITION_EMOJI.trophy },
  {
    key: 'premier',
    espnId: '700',
    name: 'Premier League',
    emoji: COMPETITION_EMOJI.england,
    shields: true,
  },
  { key: 'laliga', espnId: '740', name: 'La Liga', emoji: COMPETITION_EMOJI.spain, shields: true },
  { key: 'copadelrey', espnId: '3951', name: 'Copa del Rey', emoji: COMPETITION_EMOJI.spain },
  { key: 'seriea', espnId: '730', name: 'Serie A', emoji: COMPETITION_EMOJI.italy },
  { key: 'bundesliga', espnId: '720', name: 'Bundesliga', emoji: COMPETITION_EMOJI.germany },
  { key: 'ligue1', espnId: '710', name: 'Ligue 1', emoji: COMPETITION_EMOJI.france },
  {
    key: 'betplay',
    espnId: '650',
    name: 'Liga BetPlay',
    emoji: COMPETITION_EMOJI.colombia,
    shields: true,
  },
  { key: 'copacolombia', espnId: '8313', name: 'Copa Colombia', emoji: COMPETITION_EMOJI.colombia },
  {
    key: 'libertadores',
    espnId: '783',
    name: 'Copa Libertadores',
    emoji: COMPETITION_EMOJI.trophy,
    shields: true,
  },
  {
    key: 'sudamericana',
    espnId: '5454',
    name: 'Copa Sudamericana',
    emoji: COMPETITION_EMOJI.trophy,
    shields: true,
  },
  {
    key: 'uefanations',
    espnId: '2395',
    name: 'UEFA Nations League',
    emoji: COMPETITION_EMOJI.europe,
    shields: true,
  },
  {
    key: 'copaamerica',
    espnId: '780',
    name: 'Copa América',
    emoji: COMPETITION_EMOJI.americas,
    shields: true,
  },
  { key: 'euro', espnId: '781', name: 'UEFA Euro', emoji: COMPETITION_EMOJI.europe, shields: true },
  {
    key: 'euroq',
    espnId: '3947',
    name: 'UEFA Euro Qualifying',
    emoji: COMPETITION_EMOJI.europe,
    shields: true,
  },
  {
    key: 'conmebolq',
    espnId: '787',
    name: 'CONMEBOL World Cup Qualifying',
    emoji: COMPETITION_EMOJI.americas,
    shields: true,
  },
  {
    key: 'friendly',
    espnId: '3922',
    name: 'International Friendly',
    emoji: COMPETITION_EMOJI.friendly,
    shields: true,
  },
];

export const findCompetitionByEspnId = (espnId: string): FootballCompetition | undefined =>
  footballCompetitions.find((competition) => competition.espnId === espnId);
