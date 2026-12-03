const custom = (name: string, id: string, animated = false) => ({
  id,
  markdown: `<${animated ? 'a' : ''}:${name}:${id}>`,
});

export const REFRESH_EMOJI = custom('f5', '1578101682863349791', true);
export const WEEWOO_EMOJI = custom('WEEWOO', '1329263115530928208', true);
export const FRISBEE_EMOJI = custom('frisbeeT', '1309633549967556619', true);
export const ATTENDANCE_YES_EMOJI = custom('pepe_si', '1332572265677586572');
export const ATTENDANCE_NO_EMOJI = custom('pepe_no', '1332572291317502014');
export const HOG_BUTT_EMOJI = custom('HogButt', '1411016698131124357', true);
export const CLAN_EMOJI_URL = 'https://cdn.discordapp.com/emojis/1411006816695095366';

export const EVENT_ACCEPT_REACTION = '👽';
export const EVENT_DECLINE_REACTION = '🙅🏻';
export const WAIT_REACTION = '⏳';

export const STATUS_EMOJI = { on: '🟢', off: '🔴', warning: '⚠️' };

export const COMPETITION_EMOJI = {
  trophy: '🏆',
  england: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  spain: '🇪🇸',
  italy: '🇮🇹',
  germany: '🇩🇪',
  france: '🇫🇷',
  colombia: '🇨🇴',
  europe: '🌍',
  americas: '🌎',
  friendly: '🤝',
};

export const WEATHER_EMOJI = {
  clearDay: '☀️',
  clearNight: '🌙',
  partlyCloudy: '🌤️',
  cloudy: '☁️',
  fog: '🌫️',
  drizzle: '🌦️',
  rain: '🌧️',
  storm: '⛈️',
};

export const PRESENCE_EMOJI = { servers: '🏠', music: '🎵', ai: '🤖' };

export const CLAN_INVITE_EMOJI = { mouse: '🐭', point: '👉🏻' };
