export interface FootballCompetition {
  key: string;
  espnId: string;
  name: string;
  emoji: string;
  shields?: boolean;
}

export type FootballMatchState = 'pre' | 'in' | 'post';

export interface FootballMatch {
  competitionKey: string;
  home: string;
  away: string;
  kickoff: Date;
  state: FootballMatchState;
  homeScore?: number;
  awayScore?: number;
  homeId?: string;
  awayId?: string;
  homeLogo?: string;
  awayLogo?: string;
}

export type TeamShields = Map<string, string>;

export interface FootballPage {
  title: string;
  description: string;
}
