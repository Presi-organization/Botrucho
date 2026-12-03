import { Message, MessageReaction, User } from 'discord.js';

import { REFRESH_EMOJI } from '@/config/emojis';
import { ReactionHandlerInterface } from '@/events/discord/reactionHandlers/interfaces';
import { Botrucho } from '@/mongodb';
import { refreshFootballPost } from '@/services/football/football-refresh.service';
import { logger } from '@/utils';

export class FootballRefreshHandler implements ReactionHandlerInterface {
  private client: Botrucho;

  constructor(client: Botrucho) {
    this.client = client;
  }

  handle = async (reaction: MessageReaction, user: User): Promise<void> => {
    // Only daily posts carry the bot's own refresh reaction
    if (reaction.emoji.id !== REFRESH_EMOJI.id || !reaction.me) return;
    if (reaction.message.author?.id !== this.client.user?.id) return;

    try {
      await reaction.users.remove(user.id);
    } catch (error) {
      logger.error('Could not remove the football refresh reaction', error);
    }

    try {
      await refreshFootballPost(this.client, reaction.message as Message);
    } catch (error) {
      logger.error('Error refreshing the football post', error);
    }
  };
}
