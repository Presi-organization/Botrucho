import {
  SlashCommandBooleanOption,
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
  SlashCommandStringOption,
} from 'discord.js';

import { footballCompetitions } from '@/config/football-competitions';
import { Botrucho, IGuildData } from '@/mongodb';
import {
  addDays,
  bogotaDate,
  buildFootballPages,
  filterByDate,
  formatLongDate,
  getEspnMatches,
  getTeamShields,
  isDateKey,
} from '@/services';
import {
  CommandInteractionWithClient,
  FootballKeys,
  FootballMatch,
  FootballPage,
  ICommand,
  TranslationElement,
} from '@/types';
import { Error, Info } from '@/utils';

const MAX_PAGES = 5;

export default class FootballCommand extends ICommand {
  name = 'football';
  description = 'Display the matches of a day.';
  data: SlashCommandOptionsOnlyBuilder = new SlashCommandBuilder()
    .setName('football')
    .setDescription('Display the matches of a day (default: today).')
    .addStringOption((option: SlashCommandStringOption) =>
      option
        .setName('competition')
        .setDescription('Only this competition')
        .addChoices(
          ...footballCompetitions.map((competition) => ({
            name: competition.name,
            value: competition.key,
          })),
        ),
    )
    .addStringOption((option: SlashCommandStringOption) =>
      option.setName('date').setDescription('Day to show, as YYYY-MM-DD (Bogota time)'),
    )
    .addBooleanOption((option: SlashCommandBooleanOption) =>
      option.setName('finished').setDescription('Only finished matches (default day: yesterday)'),
    );

  async execute(interaction: CommandInteractionWithClient, guildDB: IGuildData): Promise<void> {
    if (!interaction.isChatInputCommand()) return;

    await interaction.deferReply();

    const texts: TranslationElement<FootballKeys> = interaction.translate('FOOTBALL', guildDB.lang);
    const competitionKey = interaction.options.getString('competition');
    const finished = interaction.options.getBoolean('finished') ?? false;
    const dateKey =
      interaction.options.getString('date') ?? addDays(bogotaDate(), finished ? -1 : 0);

    if (!isDateKey(dateKey)) {
      await interaction.editReply({
        embeds: [Error({ description: texts.INVALID_DATE })],
      });
      return;
    }

    const matches: FootballMatch[] | undefined = await getEspnMatches(dateKey, addDays(dateKey, 1));
    if (!matches) {
      await interaction.editReply({
        embeds: [Error({ description: texts.FETCH_ERROR })],
      });
      return;
    }

    const shown = filterByDate(matches, dateKey).filter(
      (match) =>
        (!competitionKey || match.competitionKey === competitionKey) &&
        (!finished || match.state === 'post'),
    );
    const pages: FootballPage[] = buildFootballPages({
      shields: await getTeamShields(interaction.client as Botrucho, shown),
      title: (finished ? texts.TITLE_RESULTS : texts.TITLE_MATCHES).replace(
        '${date}',
        formatLongDate(dateKey, texts.LOCALE),
      ),
      matches: shown,
      maxPages: MAX_PAGES,
      moreHint: competitionKey ? '' : texts.HINT_FILTER,
      texts,
    });

    if (!pages.length) {
      await interaction.editReply({ embeds: [Info({ description: texts.NO_MATCHES })] });
      return;
    }

    const [first, ...rest] = pages.map((page) => Info(page));
    await interaction.editReply({ embeds: [first] });
    for (const embed of rest) await interaction.followUp({ embeds: [embed] });
  }
}
