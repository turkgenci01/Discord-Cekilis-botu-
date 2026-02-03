const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const supabase = require('../config/supabase');
const { createCancelledGiveawayEmbed } = require('../utils/embedBuilder');
const { logAction } = require('../bot');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('çekiliş-iptal')
    .setDescription('Aktif bir çekilişi iptal eder')
    .addStringOption(option =>
      option.setName('mesaj-id')
        .setDescription('İptal edilecek çekiliş mesaj ID')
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
        .eq('status', 'aktif')
        .maybeSingle();

      if (error) throw error;

      if (!giveaway) {
        return interaction.editReply({
          content: '❌ Aktif çekiliş bulunamadı! Mesaj ID\'sini kontrol edin.',
          ephemeral: true
        });
      }

      await supabase
        .from('giveaways')
        .update({ status: 'iptal' })
        .eq('id', giveaway.id);

      const channel = await interaction.guild.channels.fetch(giveaway.channel_id);
      const message = await channel.messages.fetch(giveaway.message_id);

      const embed = createCancelledGiveawayEmbed(giveaway);
      await message.edit({ embeds: [embed], components: [] });

      await interaction.editReply({
        content: '✅ Çekiliş başarıyla iptal edildi!',
        ephemeral: true
      });

      await logAction(
        interaction.guild,
        'Çekiliş İptal Edildi',
        `Ödül: ${giveaway.prize}\nİptal Eden: ${interaction.user.tag}`
      );
    } catch (error) {
      console.error('Çekiliş iptal hatası:', error);
      await interaction.editReply({
        content: '❌ Çekiliş iptal edilirken bir hata oluştu!',
        ephemeral: true
      });
    }
  }
};
