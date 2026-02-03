const { SlashCommandBuilder, ChannelType, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const supabase = require('../config/supabase');
const { parseTime } = require('../utils/timeParser');
const { createGiveawayEmbed } = require('../utils/embedBuilder');
const { logAction } = require('../bot');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('çekiliş-başlat')
    .setDescription('Yeni bir çekiliş başlatır')
    .addChannelOption(option =>
      option.setName('kanal')
        .setDescription('Çekilişin yapılacağı kanal')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true))
    .addStringOption(option =>
      option.setName('ödül')
        .setDescription('Çekiliş ödülü')
        .setRequired(true))
    .addIntegerOption(option =>
      option.setName('kazanan-sayısı')
        .setDescription('Kazanan sayısı')
        .setMinValue(1)
        .setRequired(true))
    .addStringOption(option =>
      option.setName('süre')
        .setDescription('Çekiliş süresi (örn: 10 dakika, 2 saat, 3 gün)')
        .setRequired(true))
    .addRoleOption(option =>
      option.setName('rol-şartı')
        .setDescription('Katılmak için gerekli rol (opsiyonel)')
        .setRequired(false))
    .addIntegerOption(option =>
      option.setName('davet-şartı')
        .setDescription('Minimum davet sayısı (opsiyonel)')
        .setMinValue(1)
        .setRequired(false)),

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

    const channel = interaction.options.getChannel('kanal');
    const prize = interaction.options.getString('ödül');
    const winnerCount = interaction.options.getInteger('kazanan-sayısı');
    const timeString = interaction.options.getString('süre');
    const roleRequirement = interaction.options.getRole('rol-şartı');
    const inviteRequirement = interaction.options.getInteger('davet-şartı');

    const duration = parseTime(timeString);
    if (!duration) {
      return interaction.reply({
        content: '❌ Geçersiz süre formatı! Örnek: "10 dakika", "2 saat", "3 gün"',
        ephemeral: true
      });
    }

    const endTime = new Date(Date.now() + duration);

    await interaction.deferReply({ ephemeral: true });

    try {
      const { data: giveaway, error } = await supabase
        .from('giveaways')
        .insert({
          guild_id: interaction.guildId,
          channel_id: channel.id,
          prize: prize,
          winner_count: winnerCount,
          end_time: endTime.toISOString(),
          status: 'aktif',
          role_requirement: roleRequirement?.id || null,
          invite_requirement: inviteRequirement || null,
          created_by: interaction.user.id
        })
        .select()
        .single();

      if (error) throw error;

      const embed = createGiveawayEmbed(giveaway, 0);

      const row = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId(`join_${giveaway.id}`)
            .setLabel('🎉 Katıl')
            .setStyle(ButtonStyle.Success),
          new ButtonBuilder()
            .setCustomId(`cancel_${giveaway.id}`)
            .setLabel('❌ İptal Et')
            .setStyle(ButtonStyle.Danger)
        );

      const message = await channel.send({
        embeds: [embed],
        components: [row]
      });

      await supabase
        .from('giveaways')
        .update({ message_id: message.id })
        .eq('id', giveaway.id);

      await interaction.editReply({
        content: `✅ Çekiliş başarıyla oluşturuldu! ${channel}`,
        ephemeral: true
      });

      await logAction(
        interaction.guild,
        'Yeni Çekiliş Oluşturuldu',
        `Ödül: ${prize}\nKanal: ${channel}\nKazanan Sayısı: ${winnerCount}\nOluşturan: ${interaction.user.tag}`
      );
    } catch (error) {
      console.error('Çekiliş oluşturma hatası:', error);
      await interaction.editReply({
        content: '❌ Çekiliş oluşturulurken bir hata oluştu!',
        ephemeral: true
      });
    }
  }
};
