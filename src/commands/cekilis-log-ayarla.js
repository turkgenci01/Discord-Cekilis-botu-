const { SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');
const supabase = require('../config/supabase');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('çekiliş-log-ayarla')
    .setDescription('Çekiliş log kanalını ayarlar')
    .addChannelOption(option =>
      option.setName('kanal')
        .setDescription('Log kanalı')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true)),

  async execute(interaction, client) {
    if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: '❌ Bu komutu kullanmak için yönetici yetkisine sahip olmalısınız!',
        ephemeral: true
      });
    }

    const channel = interaction.options.getChannel('kanal');

    await interaction.deferReply({ ephemeral: true });

    try {
      const { data: existing } = await supabase
        .from('guild_settings')
        .select('guild_id')
        .eq('guild_id', interaction.guildId)
        .maybeSingle();

      if (existing) {
        await supabase
          .from('guild_settings')
          .update({
            log_channel_id: channel.id,
            updated_at: new Date().toISOString()
          })
          .eq('guild_id', interaction.guildId);
      } else {
        await supabase
          .from('guild_settings')
          .insert({
            guild_id: interaction.guildId,
            log_channel_id: channel.id
          });
      }

      await interaction.editReply({
        content: `✅ Log kanalı ${channel} olarak ayarlandı!`,
        ephemeral: true
      });
    } catch (error) {
      console.error('Log ayarlama hatası:', error);
      await interaction.editReply({
        content: '❌ Log kanalı ayarlanırken bir hata oluştu!',
        ephemeral: true
      });
    }
  }
};
