import { join } from 'path';

import { Player, QueueRepeatMode, useMainPlayer } from 'discord-player';
import { AudioResource, createAudioResource } from 'discord-voip';
import { GuildMember, Message, TextChannel, VoiceBasedChannel } from 'discord.js';

import { Botrucho, IGuildData } from '@/mongodb';
import { audioEffectOptions } from '@/runtime/audio-effects';
import { PlayerKeys, TranslationElement, TranslationsType } from '@/types';
import en from '@languages/en.json';
import es from '@languages/es.json';

export const playVoiceClip = async (
  client: Botrucho,
  member: GuildMember | null,
  assetFile: string,
  title: string,
): Promise<void> => {
  const guild = member?.guild;
  const channel: VoiceBasedChannel | null | undefined = member?.voice.channel;
  if (!guild || !channel?.isVoiceBased()) return;
  const guildDB: IGuildData | null = await client.guildData.showGuild(guild.id);
  const defaultChannelId: string | null | undefined = guildDB?.defaultSpamChannelID;
  const textChannel: TextChannel | null | undefined = defaultChannelId
    ? (guild.channels.cache.get(defaultChannelId) as TextChannel)
    : null;
  const player: Player = useMainPlayer();
  const audioFile: string = join(process.cwd(), assetFile);
  try {
    const resource: AudioResource = createAudioResource(audioFile, { metadata: { title } });
    if (!player.nodes.has(channel.guild.id)) {
      const { track } = await player.play(channel, resource, {
        nodeOptions: {
          metadata: {
            channel: textChannel,
            queueMessage: null,
            currentTrack: undefined,
            queueTitles: [],
            message: {
              guild,
              translate: (
                text: keyof TranslationsType,
                guildDBLang = 'en',
              ): TranslationElement<string> => {
                const languages: Record<string, TranslationsType> = { en, es };
                if (!text || !languages[guildDBLang] || !languages[guildDBLang][text]) {
                  return {} as TranslationElement<PlayerKeys>;
                }
                const translation = languages[guildDBLang][text];
                if (typeof translation === 'object') {
                  return translation as TranslationElement<PlayerKeys>;
                }
                return {} as TranslationElement<PlayerKeys>;
              },
            } as unknown as Message,
          },
          volume: 100,
          repeatMode: QueueRepeatMode.OFF,
          noEmitInsert: true,
          leaveOnStop: false,
          leaveOnEmpty: true,
          leaveOnEmptyCooldown: 30000,
          leaveOnEnd: true,
          leaveOnEndCooldown: 30000,
          pauseOnEmpty: true,
          preferBridgedMetadata: true,
          ...audioEffectOptions(guildDB?.audioEffects),
        },
        requestedBy: member?.user,
        connectionOptions: {
          deaf: true,
        },
      });
      if (track.hasResource) {
        track.setResource(null);
      }
    }
  } catch {}
};
