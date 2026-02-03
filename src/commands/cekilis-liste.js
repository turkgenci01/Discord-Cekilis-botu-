const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const supabase = require('../config/supabase');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('çekiliş-liste')
    .setDescription('Sunucudaki aktif çekilişleri listeler'),

  async execute(interaction, client) {
    await interaction.deferReply({ ephemeral: true });

    try {
      const { data: giveaways, error } = await supabase
        .from('giveaways')
        .select('*')
        .eq('guild_id', interaction.guildId)
        .eq('status', 'aktif')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (!giveaways || giveaways.length === 0) {
        return interaction.editReply({
          content: '📋 Bu sunucuda aktif çekiliş bulunmuyor.',
          ephemeral: true
        });
      }

      const embed = new EmbedBuilder()
        .setTitle('📋 Aktif Çekilişler')
        .setColor('#00FF00')
        .setTimestamp();

      for (const giveaway of giveaways) {
        const { count } = await supabase
          .from('giveaway_participants')
          .select('*', { count: 'exact', head: true })
          .eq('giveaway_id', giveaway.id);

        const endTimeTimestamp = Math.floor(new Date(giveaway.end_time).getTime() / 1000);

        embed.addFields({
          name: `🎁 ${giveaway.prize}`,
          value: [
            `**Kanal:** <#${giveaway.channel_id}>`,
            `**Mesaj ID:** ${giveaway.message_id}`,
            `**Kazanan Sayısı:** ${giveaway.winner_count}`,
            `**Katılımcılar:** ${count}`,
            `**Bitiş:** <t:${endTimeTimestamp}:R>`,
            `**Oluşturan:** <@${giveaway.created_by}>`
          ].join('\n'),
          inline: false
        });
      }

      await interaction.editReply({ embeds: [embed], ephemeral: true });
    } catch (error) {
      console.error('Liste hatası:', error);
      await interaction.editReply({
        content: '❌ Liste alınırken bir hata oluştu!',
        ephemeral: true
      });
    }
  }
};
