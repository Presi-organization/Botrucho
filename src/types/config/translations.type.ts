export interface TranslationsType {
  LANGUAGES: TranslationElement<LanguagesKeys>;
  MISC: TranslationElement<MiscKeys>;
  VC: TranslationElement<VCKeys>;
  MUSIC: TranslationElement<MusicKeys>;
  _COMMANDS: string;
  COIN: TranslationElement<CoinKeys>;
  DICE: TranslationElement<DiceKeys>;
  AVATAR: TranslationElement<AvatarKeys>;
  CRONS: TranslationElement<CronsKeys>;
  EVENT: TranslationElement<EventKeys>;
  LANGUAGE: TranslationElement<LanguageKeys>;
  MOVE: TranslationElement<MoveKeys>;
  HELP: TranslationElement<HelpKeys>;
  PING: TranslationElement<PingKeys>;
  PRUNE: TranslationElement<PruneKeys>;
  SERVER_INFO: TranslationElement<ServerInfoKeys>;
  TOGGLE_COMMAND: TranslationElement<ToggleCommandKeys>;
  USER_INFO: TranslationElement<UserInfoKeys>;
  LEAVE: TranslationElement<LeaveKeys>;
  LOOP: TranslationElement<LoopKeys>;
  LYRICS: TranslationElement<LyricsKeys>;
  PAUSE: TranslationElement<PauseKeys>;
  PLAY: TranslationElement<PlayKeys>;
  RESUME: TranslationElement<ResumeKeys>;
  SHUFFLE: TranslationElement<ShuffleKeys>;
  SKIP: TranslationElement<SkipKeys>;
  SONG_INFO: TranslationElement<SongInfoKeys>;
  VOLUME: TranslationElement<VolumeKeys>;
  SAY: TranslationElement<SayKeys>;
  FINES: TranslationElement<FinesKeys>;
  RADAR: TranslationElement<RadarKeys>;
  TFT_ELO: TranslationElement<TftEloKeys>;
  FOOTBALL: TranslationElement<FootballKeys>;
  AI: TranslationElement<AiKeys>;
  _EVENTS: string;
  DELETE: TranslationElement<DeleteKeys>;
  TRAIN_REMINDER: TranslationElement<TrainReminderKeys>;
  PLAYER: TranslationElement<PlayerKeys>;
}

export type TranslationElement<T extends string> = Record<T, string>;

export type LanguagesKeys = 'ES' | 'EN';
export type MiscKeys =
  | 'YES'
  | 'NO'
  | 'ERROR'
  | 'NOT_POSSIBLE'
  | 'COMMAND_ENABLED'
  | 'COMMAND_DISABLED'
  | 'UNDER_CONSTRUCTION'
  | 'ALREADY_EXISTS';
export type VCKeys = 'CONNECT_VC' | 'USER_NOT_IN';
export type MusicKeys = 'NOT_PLAYING_TITLE' | 'NOT_PLAYING_DESC';
export type CoinKeys = 'COIN_FLIP' | 'HEADS' | 'TAILS';
export type DiceKeys =
  'ROLL' | 'RESULT' | 'INITIAL_TITLE' | 'INITIAL_FOOTER' | 'RESULT_TITLE' | 'RESULT_FOOTER';
export type AvatarKeys = 'USER' | 'SELF';
export type CronsKeys =
  | 'CRON_JOBS'
  | 'NOT_FOUND'
  | 'ENABLED'
  | 'DISABLED'
  | 'SELECT_PLACEHOLDER'
  | 'ACTION_EDIT'
  | 'LAST_RUN'
  | 'NEVER'
  | 'JOB_NOT_FOUND'
  | 'INVALID_METADATA'
  | 'INVALID_CRON'
  | 'INVALID_RUN_ON_INIT'
  | 'INVALID_EMOJI'
  | 'TRY_AGAIN'
  | 'UPDATED_TITLE'
  | 'UPDATED_DESCRIPTION'
  | 'MODAL_TITLE'
  | 'LABEL_NAME'
  | 'LABEL_CRON'
  | 'LABEL_RUN_ON_INIT'
  | 'LABEL_METADATA';
export type EventKeys =
  | 'MODAL_TITLE'
  | 'NAME'
  | 'DATE'
  | 'TIME'
  | 'DESCRIPTION'
  | 'LOCATION'
  | 'EVENT_CREATED'
  | 'ASSISTANCE_CONFIRMED'
  | 'ASSISTANCE_CONFIRMATION'
  | 'INVITATION_LINK'
  | 'EVENT_GENERATED';
export type LanguageKeys = 'CURRENT_LANG' | 'LANG_CHANGED';
export type MoveKeys = 'USER_MOVED';
export type HelpKeys = 'TITLE' | 'MUSIC' | 'FUN' | 'INFO' | 'SERVER';
export type PingKeys = 'PINGING' | 'PONG';
export type PruneKeys = 'AMOUNT_ERR' | 'ERR' | 'SUCCESS';
export type ServerInfoKeys = 'TITLE' | 'ONLY_SERVER' | 'a' | 'b' | 'c' | 'd' | 'e' | 'f';
export type ToggleCommandKeys = 'ENABLED' | 'DISABLED' | 'NOT_FOUND' | 'NOT_ALLOWED';
export type UserInfoKeys = 'USERNAME' | 'ID';
export type LeaveKeys = 'DISCONNECTED' | 'SUCCESS';
export type LoopKeys = 'LOOP_TITLE' | 'LOOP_OFF' | 'LOOP_TRACK' | 'LOOP_QUEUE';
export type LyricsKeys = 'NO_QUEUE' | 'NOT_FOUND' | 'SYNCED_LYRICS';
export type PauseKeys = 'PAUSED_TITLE' | 'PAUSED_DESC' | 'ALREADY_PAUSED';
export type PlayKeys =
  'NO_RESULTS_TITLE' | 'NO_RESULTS_DESC' | 'ADDED_2_QUEUE_TITLE' | 'ADDED_2_QUEUE_DESC';
export type ResumeKeys = 'RESUMED_TITLE' | 'RESUMED_DESC' | 'NOT_PAUSED';
export type ShuffleKeys = 'SHUFFLED';
export type SkipKeys = 'SKIPPED_TITLE' | 'SKIPPED_DESC';
export type SongInfoKeys =
  | 'ARTIST'
  | 'DURATION'
  | 'PROGRESS'
  | 'SOURCE'
  | 'VIEWS'
  | 'REQUESTED_BY'
  | 'STATUS'
  | 'PLAYING'
  | 'PAUSED'
  | 'LOOP'
  | 'LOOP_OFF'
  | 'LOOP_TRACK'
  | 'LOOP_QUEUE'
  | 'LOOP_AUTOPLAY'
  | 'TRACKS_LEFT';
export type VolumeKeys =
  'VOLUME_CHANGED_TITLE' | 'VOLUME_CHANGED_DESC' | 'CURRENT_VOLUME_TITLE' | 'CURRENT_VOLUME_DESC';
export type SayKeys = 'SYNTHESIZING';
export type FinesKeys = 'TITLE' | 'DESC';
export type RadarKeys =
  | 'ZOOM'
  | 'ERR'
  | 'NOT_ENOUGH_FRAMES'
  | 'TIMELAPSE'
  | 'FRAMES'
  | 'SATELLITE_NOTE'
  | 'UNSUPPORTED_MAP';
export type TftEloKeys =
  | 'ELO'
  | 'SUMMONER_NOT_FOUND'
  | 'UNRANKED'
  | 'GAME_MODE'
  | 'RANK'
  | 'WINS_LOSSES'
  | 'STREAK'
  | 'FRESH_BLOOD'
  | 'INACTIVE';
export type DeleteKeys = 'LEAVE' | 'UNAUTHORIZED';
export type TrainReminderKeys = 'TITLE' | 'MESSAGE' | 'FOOTER';
export type PlayerKeys = 'NOW_PLAYING' | 'SONG' | 'REQUESTED_BY' | 'TRACKS_LEFT';
export type FootballKeys =
  | 'LOCALE'
  | 'TITLE_MATCHES'
  | 'TITLE_RESULTS'
  | 'TITLE_TODAY'
  | 'LIVE'
  | 'FINISHED'
  | 'CONT'
  | 'MORE_ONE'
  | 'MORE_MANY'
  | 'HINT_FILTER'
  | 'HINT_COMMAND'
  | 'INVALID_DATE'
  | 'FETCH_ERROR'
  | 'NO_MATCHES'
  | 'DAILY_OFF'
  | 'DAILY_SET'
  | 'DAILY_NO_PERMS';
export type AiKeys =
  'EMPTY_PROMPT' | 'USER_LIMIT' | 'GUILD_LIMIT' | 'GLOBAL_LIMIT' | 'ERROR' | 'SOURCES';
