import { MessageReaction, User } from 'discord.js';

import {
  AiRetryHandler,
  AttendanceReactionHandler,
  EventHandler,
  FootballRefreshHandler,
  ReactionHandlerInterface,
} from '@/events/discord/reactionHandlers';
import { Botrucho } from '@/mongodb';

export const execute = async (client: Botrucho, received: MessageReaction, user: User) => {
  let reaction = received;
  if (reaction.message.partial || reaction.partial) {
    const message = await reaction.message.fetch();
    // The received reaction never learns the bot reacted too, the fetched one does
    reaction =
      message.reactions.cache.get(reaction.emoji.id ?? reaction.emoji.name ?? '') ?? reaction;
  }

  if (user.bot) return;
  if (!reaction.message.guild) return;

  const handlers: ReactionHandlerInterface[] = [
    new EventHandler(client, reaction, user),
    new AttendanceReactionHandler(client),
    new FootballRefreshHandler(client),
    new AiRetryHandler(client),
  ];

  for (const handler of handlers) {
    await handler.handle(reaction, user);
  }
};
