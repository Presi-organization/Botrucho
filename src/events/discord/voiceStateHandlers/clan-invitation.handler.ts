import {
  bold,
  EmbedBuilder,
  GuildMember,
  hyperlink,
  italic,
  Message,
  underline,
  VoiceState,
} from 'discord.js';

import { CLAN_EMOJI_URL, CLAN_INVITE_EMOJI, HOG_BUTT_EMOJI } from '@/config/emojis';
import { playVoiceClip } from '@/events/discord/voiceStateHandlers/voice-clip';
import { Botrucho } from '@/mongodb';
import { deleteMessagesFromChannel, Info, logger } from '@/utils';

const CLAN_URL =
  'https://link.clashroyale.com/invite/clan/es?tag=G8RUCYP2&token=pnpn4nxp&platform=android';

const targetUserIds: string[] = ['429375441267195924', '373921126142967820']; // Yo, Sht

const sendClanInvitationDM = async (
  client: Botrucho,
  member: GuildMember | null,
): Promise<void> => {
  const isTargetUser = Boolean(member?.id && targetUserIds.includes(member?.id));
  const canSendDM = Boolean(member?.user?.dmChannel || member?.user?.createDM);
  if (isTargetUser && canSendDM) {
    try {
      const embed: EmbedBuilder = Info({
        author: {
          name: 'M-19 Clan',
          iconURL: CLAN_EMOJI_URL,
          url: CLAN_URL,
        },
        title: `${italic(member?.displayName ?? 'Oe')} ${bold('¡Te necesitamos en el clan!')}`,
        description: `No es una amenaza, es una invitación ${CLAN_INVITE_EMOJI.mouse}\n\n${hyperlink(`${CLAN_INVITE_EMOJI.point} ${bold(underline('¡Click aquí!'))}`, `${CLAN_URL} 'M-19 Clan'`)}`,
        fields: [
          {
            name: '¿Por qué unirme?',
            value: `• Participa en guerras de clanes y torneos\n• Comparte estrategias y tu existencia miserable\n• Te damos razones para vivir un día más\n• Aquí tu adicción es vista como dedicación ${HOG_BUTT_EMOJI.markdown}`,
          },
        ],
        thumbnail: {
          url: CLAN_EMOJI_URL,
        },
        footer: {
          text: client.user?.username ?? 'Bot',
          iconURL: client.user?.displayAvatarURL({ size: 512 }) ?? undefined,
        },
        timestamp: new Date().toISOString(),
      });
      const message: Message<false> | undefined = await member?.send({ embeds: [embed] });
      const dmChannelId = message?.channelId;
      if (dmChannelId)
        setTimeout(async () => await deleteMessagesFromChannel(client, dmChannelId), 180_000);
    } catch (error) {
      logger.error(`Could not send DM to user ${member?.displayName}`, error);
    }
  }
};

const sendClanInvitationAudioChannel = async (
  client: Botrucho,
  member: GuildMember | null,
): Promise<void> => {
  const isTargetUser = Boolean(member?.id && targetUserIds.includes(member?.id));
  if (isTargetUser) {
    await playVoiceClip(
      client,
      member,
      'assets/voice/clan-invitation/audio_fcV1.mp3',
      'M-19 Clan Invitation',
    );
  }
};

export async function handleClanInvitation(
  client: Botrucho,
  oldState: VoiceState,
  newState: VoiceState,
): Promise<void> {
  if (oldState.channel?.id || !newState.channel?.id) return;
  await sendClanInvitationAudioChannel(client, newState.member);
  setTimeout(async () => await sendClanInvitationDM(client, newState.member), 20_000);
}
