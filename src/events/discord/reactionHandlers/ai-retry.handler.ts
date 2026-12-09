import { Message, MessageReaction, User } from 'discord.js';

import { WAIT_REACTION } from '@/config/emojis';
import { handleAiMention } from '@/events/discord/messageHandlers/ai-mention.handler';
import { ReactionHandlerInterface } from '@/events/discord/reactionHandlers/interfaces';
import { Botrucho } from '@/mongodb';
import { logger } from '@/utils';

export class AiRetryHandler implements ReactionHandlerInterface {
  private client: Botrucho;

  constructor(client: Botrucho) {
    this.client = client;
  }

  handle = async (reaction: MessageReaction, user: User): Promise<void> => {
    // The bot's own hourglass marks a throttled mention; only its author may retry it
    if (reaction.emoji.name !== WAIT_REACTION || !reaction.me) return;
    if (reaction.message.author?.id !== user.id) return;

    try {
      await reaction.users.remove(user.id);
    } catch (error) {
      logger.error('Could not remove the retry reaction', error);
    }

    try {
      // Cleared before retrying: a request that is still throttled gets it again
      await reaction.users.remove(this.client.user?.id);
      await handleAiMention(this.client, reaction.message as Message);
    } catch (error) {
      logger.error('Error retrying the AI mention', error);
    }
  };
}
