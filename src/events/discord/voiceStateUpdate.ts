import { VoiceState } from 'discord.js';

import { handleTrainReminder } from '@/events/discord/voiceStateHandlers/train-reminder.handler';
import { logVoiceActivity } from '@/events/discord/voiceStateHandlers/voice-activity-log.handler';
import { Botrucho } from '@/mongodb';
import { logger } from '@/utils';

export const execute = async (client: Botrucho, oldState: VoiceState, newState: VoiceState) => {
  try {
    logVoiceActivity(oldState, newState);
  } catch (error) {
    logger.error('Error logging voice activity: ', error);
  }
  try {
    await handleTrainReminder(client, oldState, newState);
    // await handleClanInvitation(client, oldState, newState);
  } catch (error) {
    logger.error('Error handling train reminder: ', error);
  }
};
