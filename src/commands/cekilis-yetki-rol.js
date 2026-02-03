const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const supabase = require('../config/supabase');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('çekiliş-yetki-rol')
    .setDescription('Çekiliş komutlarını kullanabilecek yetkili rolü ayarlar')
    .addRoleOption(option =>
      option.setName('rol')
        .setDescription('Yetkili rol')
        .setRequired(true)),

  async execute(interaction, client) {
    if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: '❌ Bu komutu kullanmak için yönetici yetkisine sahip olmalısınız!',
        ephemeral: true
      });
    }

    const role = interaction.options.getRole('rol');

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
            admin_role_id: role.id,
            updated_at: new Date().toISOString()
          })
          .eq('guild_id', interaction.guildId);
      } else {
        await supabase
          .from('guild_settings')
          .insert({
            guild_id: interaction.guildId,
            admin_role_id: role.id
          });
      }

      await interaction.editReply({
        content: `✅ Yetkili rol ${role} olarak ayarlandı!`,
        ephemeral: true
      });
    } catch (error) {
      console.error('Yetki rolü ayarlama hatası:', error);
      await interaction.editReply({
        content: '❌ Yetkili rol ayarlanırken bir hata oluştu!',
        ephemeral: true
      });
    }
  }
};
