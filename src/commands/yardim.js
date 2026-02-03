const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('yardım')
    .setDescription('Bot komutları hakkında yardım menüsünü gösterir'),

  async execute(interaction, client) {
    const embed = new EmbedBuilder()
      .setTitle('🎉 Çekiliş Bot Yardım Menüsü')
      .setColor('#00FF00')
      .setDescription('Discord sunucunuzda profesyonel çekilişler düzenleyin!')
      .addFields(
        {
          name: '📝 Çekiliş Komutları',
          value: [
            '**`/çekiliş-başlat`** - Yeni bir çekiliş başlatır',
            '**`/çekiliş-iptal`** - Aktif çekilişi iptal eder',
            '**`/çekiliş-yeniden-çek`** - Bitmiş çekiliş için yeni kazanan seçer',
            '**`/çekiliş-liste`** - Aktif çekilişleri listeler'
          ].join('\n'),
          inline: false
        },
        {
          name: '⚙️ Ayar Komutları',
          value: [
            '**`/çekiliş-log-ayarla`** - Log kanalını ayarlar',
            '**`/çekiliş-yetki-rol`** - Yetkili rolü ayarlar'
          ].join('\n'),
          inline: false
        },
        {
          name: '🎯 Katılım Şartları',
          value: [
            '**Rol Şartı:** Kullanıcının belirtilen role sahip olması gerekir',
            '**Davet Şartı:** Kullanıcının minimum davet sayısına ulaşması gerekir',
            'Şartlar çekiliş oluşturulurken opsiyonel olarak eklenebilir'
          ].join('\n'),
          inline: false
        },
        {
          name: '🎊 Katılım Nasıl Yapılır?',
          value: [
            '1. Çekiliş mesajının altındaki 🎉 Katıl butonuna tıklayın',
            '2. Gerekli şartları sağladıysanız otomatik olarak katılırsınız',
            '3. Çekiliş süresinin dolmasını bekleyin',
            '4. Kazanırsanız DM ile bildirim alırsınız!'
          ].join('\n'),
          inline: false
        },
        {
          name: '👑 Yetkili Sistemi',
          value: [
            'Varsayılan olarak sadece Yöneticiler çekiliş oluşturabilir',
            '`/çekiliş-yetki-rol` komutu ile özel rol belirleyebilirsiniz',
            'Belirlenen role sahip kullanıcılar çekiliş yönetebilir'
          ].join('\n'),
          inline: false
        },
        {
          name: '📊 Sistem Özellikleri',
          value: [
            '✅ Çoklu sunucu desteği',
            '✅ Otomatik kazanan seçimi',
            '✅ DM bildirimleri',
            '✅ Log sistemi',
            '✅ Güvenli ve adil çekiliş'
          ].join('\n'),
          inline: false
        }
      )
      .setFooter({ text: 'Herhangi bir sorunuz varsa sunucu yöneticilerine başvurun' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
