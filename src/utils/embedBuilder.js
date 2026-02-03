require('dotenv').config();
const { EmbedBuilder } = require('discord.js');

// .env'den renkleri oku
const colors = {
  primary: process.env.EMBED_COLOR_PRIMARY || '#FFFFFF',
  success: process.env.EMBED_COLOR_SUCCESS || '#2ECC71',
  warning: process.env.EMBED_COLOR_WARNING || '#F39C12',
  error: process.env.EMBED_COLOR_ERROR || '#E74C3C',
  info: process.env.EMBED_COLOR_INFO || '#3498DB'
};

function createGiveawayEmbed(giveaway, participantCount = 0) {
  const embed = new EmbedBuilder()
    .setTitle('🎉 ÇEKİLİŞ')
    .setColor(colors.primary)
    .setDescription(`**${giveaway.prize}**`)
    .setThumbnail('https://media.giphy.com/media/xT9IgEx8SbQ0teblQw/giphy.gif')
    .addFields(
      { 
        name: 'Bitiş Zamanı', 
        value: `<t:${Math.floor(new Date(giveaway.end_time).getTime() / 1000)}:R>`, 
        inline: true 
      },
      { 
        name: 'Kazanan Sayısı', 
        value: `**${giveaway.winner_count}**`, 
        inline: true 
      },
      { 
        name: 'Katılımcılar', 
        value: `**${participantCount}**`, 
        inline: true 
      }
    )
    .setTimestamp()
    .setFooter({ text: 'Katılmak için aşağıdaki butona tıkla' });

  if (giveaway.role_requirement) {
    embed.addFields({ 
      name: '📋 Rol Şartı', 
      value: `<@&${giveaway.role_requirement}>`, 
      inline: false 
    });
  }

  if (giveaway.invite_requirement) {
    embed.addFields({ 
      name: '🔗 Davet Şartı', 
      value: `Minimum **${giveaway.invite_requirement}** davet`, 
      inline: false 
    });
  }

  return embed;
}

function createEndedGiveawayEmbed(giveaway, winners) {
  const embed = new EmbedBuilder()
    .setTitle('✅ ÇEKİLİŞ SONA ERDİ')
    .setColor(colors.success)
    .setDescription(`**${giveaway.prize}**`)
    .setThumbnail('https://media.giphy.com/media/l0HlPy9x8FZo0XO1i/giphy.gif')
    .setTimestamp()
    .setFooter({ text: 'Tebrikler kazananlara!' });

  if (winners.length > 0) {
    embed.addFields({
      name: 'Kazananlar',
      value: winners.map(w => `<@${w.user_id}>`).join('\n'),
      inline: false
    });
  } else {
    embed.addFields({
      name: 'Sonuç',
      value: 'Yeterli katılımcı bulunamadı.',
      inline: false
    });
  }

  return embed;
}

function createCancelledGiveawayEmbed(giveaway) {
  const embed = new EmbedBuilder()
    .setTitle('❌ ÇEKİLİŞ İPTAL EDİLDİ')
    .setColor(colors.error)
    .setDescription(`**${giveaway.prize}**`)
    .setThumbnail('https://media.giphy.com/media/l3q2K5jinAlZ9QIYo/giphy.gif')
    .setTimestamp()
    .setFooter({ text: 'Çekiliş yönetici tarafından iptal edildi.' });

  return embed;
}

function createSuccessEmbed(title, description) {
  return new EmbedBuilder()
    .setTitle(`✅ ${title}`)
    .setDescription(description)
    .setColor(colors.success)
    .setTimestamp();
}

function createErrorEmbed(title, description) {
  return new EmbedBuilder()
    .setTitle(`❌ ${title}`)
    .setDescription(description)
    .setColor(colors.error)
    .setTimestamp();
}

function createWarningEmbed(title, description) {
  return new EmbedBuilder()
    .setTitle(`⚠️ ${title}`)
    .setDescription(description)
    .setColor(colors.warning)
    .setTimestamp();
}

function createInfoEmbed(title, description) {
  return new EmbedBuilder()
    .setTitle(`ℹ️ ${title}`)
    .setDescription(description)
    .setColor(colors.info)
    .setTimestamp();
}

function createLogEmbed(title, description, type = 'info') {
  const typeColors = {
    success: colors.success,
    error: colors.error,
    warning: colors.warning,
    info: colors.info
  };

  return new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(typeColors[type] || colors.info)
    .setTimestamp();
}

module.exports = {
  createGiveawayEmbed,
  createEndedGiveawayEmbed,
  createCancelledGiveawayEmbed,
  createSuccessEmbed,
  createErrorEmbed,
  createWarningEmbed,
  createInfoEmbed,
  createLogEmbed,
  colors
};
