import { readdirSync } from 'fs';
import { join } from 'path';

import { GuildMember, VoiceState } from 'discord.js';

import { playVoiceClip } from '@/events/discord/voiceStateHandlers/voice-clip';
import { Botrucho } from '@/mongodb';
import { deleteMessagesFromChannel, Info, logger } from '@/utils';

const TARGET_USER_ID = '219637158162464768';
const CLIPS_DIR = 'assets/voice/train-reminder';
const COOLDOWN_MS = 30 * 60_000;
const DM_CLEANUP_MS = 180_000;

let lastPlayedAt = 0;
let lastClip: string | undefined;

const listClips = (): string[] => {
  try {
    return readdirSync(join(process.cwd(), CLIPS_DIR)).filter((f) => f.endsWith('.mp3'));
  } catch {
    return [];
  }
};

export const pickClip = (
  clips: string[],
  last?: string,
  random = Math.random,
): string | undefined => {
  const pool = clips.length > 1 ? clips.filter((clip) => clip !== last) : clips;
  return pool[Math.floor(random() * pool.length)];
};

const sendTrainReminderDM = async (client: Botrucho, member: GuildMember): Promise<void> => {
  try {
    const { TITLE, MESSAGE, FOOTER } = await member.guild.translate(
      'TRAIN_REMINDER',
      client.guildData,
    );
    const embed = Info({
      title: TITLE,
      description: MESSAGE,
      footer: { text: `${client.user?.username ?? 'Botrucho'} · ${FOOTER}` },
      timestamp: new Date().toISOString(),
    });
    const message = await member.send({ embeds: [embed] });
    setTimeout(() => {
      deleteMessagesFromChannel(client, message.channelId).catch((error) =>
        logger.error('Could not clean up train reminder DM', error),
      );
    }, DM_CLEANUP_MS);
  } catch (error) {
    logger.error(`Could not send DM to user ${member.displayName}`, error);
  }
};

export async function handleTrainReminder(
  client: Botrucho,
  oldState: VoiceState,
  newState: VoiceState,
): Promise<void> {
  const member = newState.member;
  if (oldState.channel?.id || !newState.channel?.id || member?.id !== TARGET_USER_ID) return;

  const now = Date.now();
  if (now - lastPlayedAt < COOLDOWN_MS) return;
  lastPlayedAt = now;

  const clip = pickClip(listClips(), lastClip);
  if (clip) {
    lastClip = clip;
    await playVoiceClip(client, member, `${CLIPS_DIR}/${clip}`, 'Train reminder');
  }
  await sendTrainReminderDM(client, member);
}
