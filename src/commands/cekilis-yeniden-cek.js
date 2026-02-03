const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const supabase = require('../config/supabase');
const { createEndedGiveawayEmbed } = require('../utils/embedBuilder');
const { logAction } = require('../bot');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('çekiliş-yeniden-çek')
    .setDescription('Bitmiş bir çekiliş için yeniden kazanan seçer')
    .addStringOption(option =>
      option.setName('mesaj-id')
        .setDescription('Çekiliş mesaj ID')
        .setRequired(true)),

  async execute(interaction, client) {
    const { data: settings } = await supabase
      .from('guild_settings')
      .select('admin_role_id')
      .eq('guild_id', interaction.guildId)
      .maybeSingle();

    const member = await interaction.guild.members.fetch(interaction.user.id);
    const hasPermission = member.permissions.has(PermissionFlagsBits.Administrator) ||
      (settings?.admin_role_id && member.roles.cache.has(settings.admin_role_id));

    if (!hasPermission) {
      return interaction.reply({
        content: '❌ Bu komutu kullanmak için yetkiniz yok!',
        ephemeral: true
      });
    }

    const messageId = interaction.options.getString('mesaj-id');

    await interaction.deferReply({ ephemeral: true });

    try {
      const { data: giveaway, error } = await supabase
        .from('giveaways')
        .select('*')
        .eq('guild_id', interaction.guildId)
        .eq('message_id', messageId)
        .eq('status', 'bitti')
        .maybeSingle();

      if (error) throw error;

      if (!giveaway) {
        return interaction.editReply({
          content: '❌ Bitmiş çekiliş bulunamadı! Mesaj ID\'sini kontrol edin.',
          ephemeral: true
        });
      }

      const { data: participants, error: participantsError } = await supabase
        .from('giveaway_participants')
        .select('user_id')
        .eq('giveaway_id', giveaway.id);

      if (participantsError) throw participantsError;

      if (!participants || participants.length < giveaway.winner_count) {
        return interaction.editReply({
          content: '❌ Yeterli katılımcı yok!',
          ephemeral: true
        });
      }

      await supabase
        .from('giveaway_winners')
        .delete()
        .eq('giveaway_id', giveaway.id);

      const shuffled = [...participants].sort(() => Math.random() - 0.5);
      const winners = shuffled.slice(0, giveaway.winner_count);

      for (const winner of winners) {
        await supabase.from('giveaway_winners').insert({
          giveaway_id: giveaway.id,
          user_id: winner.user_id,
          dm_sent: false
        });
      }

      const channel = await interaction.guild.channels.fetch(giveaway.channel_id);
      const message = await channel.messages.fetch(giveaway.message_id);

      const embed = createEndedGiveawayEmbed(giveaway, winners);
      await message.edit({ embeds: [embed] });

      const winnerMentions = winners.map(w => `<@${w.user_id}>`).join(' ');
      await channel.send(`🎊 Yeniden çekiliş! Tebrikler ${winnerMentions}! **${giveaway.prize}** kazandınız!`);

      for (const winner of winners) {
        try {
          const user = await client.users.fetch(winner.user_id);
          await user.send({
            embeds: [{
              title: '🎉 Tebrikler!',
              description: `**${interaction.guild.name}** sunucusundaki çekilişte **${giveaway.prize}** kazandınız! (Yeniden Çekiliş)`,
              color: 0x00FF00,
              timestamp: new Date()
            }]
          });

          await supabase
            .from('giveaway_winners')
            .update({ dm_sent: true })
            .eq('giveaway_id', giveaway.id)
            .eq('user_id', winner.user_id);
        } catch (error) {
          console.log(`DM gönderilemedi: ${winner.user_id}`);
        }
      }

      await interaction.editReply({
        content: '✅ Yeniden çekiliş yapıldı!',
        ephemeral: true
      });

      await logAction(
        interaction.guild,
        'Yeniden Çekiliş',
        `Ödül: ${giveaway.prize}\nYapan: ${interaction.user.tag}`
      );
    } catch (error) {
      console.error('Yeniden çekiliş hatası:', error);
      await interaction.editReply({
        content: '❌ Yeniden çekiliş yapılırken bir hata oluştu!',
        ephemeral: true
      });
    }
  }
};
