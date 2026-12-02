import { TextBasedChannel } from 'discord.js';

import { Botrucho } from '@/mongodb';

export const deleteMessagesFromChannel = async (client: Botrucho, channelId: string) => {
  const channel = (await client.channels.fetch(channelId)) as TextBasedChannel | null;
  if (!channel) return;
  const messages = await channel.messages.fetch({ limit: 100 });
  // In a DM the bot can only delete its own messages
  const own = messages.filter((message) => message.author.id === client.user?.id);
  await Promise.allSettled(own.map((message) => message.delete()));
};
