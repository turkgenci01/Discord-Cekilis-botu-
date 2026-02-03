require('dotenv').config();
const { Client, GatewayIntentBits, Collection, ActivityType } = require('discord.js');
const supabase = require('./config/supabase');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildInvites
  ]
});

client.commands = new Collection();

const statusMessages = [
  { name: '🎉 Çekilişler aktif', type: ActivityType.Watching },
  { name: '🎁 Ödüller dağıtılıyor', type: ActivityType.Playing },
  { name: '⏳ Aktif çekilişler', type: ActivityType.Watching },
  { name: '/yardım', type: ActivityType.Listening }
];

let currentStatusIndex = 0;

function rotateStatus() {
  const status = statusMessages[currentStatusIndex];
  client.user.setActivity(status.name, { type: status.type });
  currentStatusIndex = (currentStatusIndex + 1) % statusMessages.length;
}

client.once('ready', async () => {
  console.log(`✅ Bot giriş yaptı: ${client.user.tag}`);

  rotateStatus();
  setInterval(rotateStatus, 30000);

  await checkActiveGiveaways();
  setInterval(checkActiveGiveaways, 10000);
});

async function checkActiveGiveaways() {
  try {
    const { data: giveaways, error } = await supabase
      .from('giveaways')
      .select('*')
      .eq('status', 'aktif')
      .lt('end_time', new Date().toISOString());

    if (error) throw error;

    for (const giveaway of giveaways || []) {
      await endGiveaway(giveaway);
    }
  } catch (error) {
    console.error('Çekiliş kontrolü hatası:', error);
  }
}

async function endGiveaway(giveaway) {
  try {
    const { data: participants, error: participantsError } = await supabase
      .from('giveaway_participants')
      .select('user_id')
      .eq('giveaway_id', giveaway.id);

    if (participantsError) throw participantsError;

    const { error: updateError } = await supabase
      .from('giveaways')
      .update({ status: 'bitti', ended_at: new Date().toISOString() })
      .eq('id', giveaway.id);

    if (updateError) throw updateError;

    const guild = await client.guilds.fetch(giveaway.guild_id).catch(() => null);
    if (!guild) return;

    const channel = await guild.channels.fetch(giveaway.channel_id).catch(() => null);
    if (!channel) return;

    const message = await channel.messages.fetch(giveaway.message_id).catch(() => null);
    if (!message) return;

    let winners = [];

    if (participants && participants.length >= giveaway.winner_count) {
      const shuffled = [...participants].sort(() => Math.random() - 0.5);
      winners = shuffled.slice(0, giveaway.winner_count);

      for (const winner of winners) {
        await supabase.from('giveaway_winners').insert({
          giveaway_id: giveaway.id,
          user_id: winner.user_id,
          dm_sent: false
        });
      }
    }

    const { createEndedGiveawayEmbed } = require('./utils/embedBuilder');
    const embed = createEndedGiveawayEmbed(giveaway, winners);

    await message.edit({ embeds: [embed], components: [] });

    if (winners.length > 0) {
      const winnerMentions = winners.map(w => `<@${w.user_id}>`).join(' ');
      await channel.send(`🎊 Tebrikler ${winnerMentions}! **${giveaway.prize}** kazandınız!`);

      for (const winner of winners) {
        try {
          const user = await client.users.fetch(winner.user_id);
          await user.send({
            embeds: [{
              title: '🎉 Tebrikler!',
              description: `**${guild.name}** sunucusundaki çekilişte **${giveaway.prize}** kazandınız!`,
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
    }

    await logAction(guild, 'Çekiliş Sonuçlandı', `Ödül: ${giveaway.prize}\nKazanan Sayısı: ${winners.length}`);
  } catch (error) {
    console.error('Çekiliş sonlandırma hatası:', error);
  }
}

async function logAction(guild, title, description) {
  try {
    const { data: settings } = await supabase
      .from('guild_settings')
      .select('log_channel_id')
      .eq('guild_id', guild.id)
      .maybeSingle();

    if (settings?.log_channel_id) {
      const logChannel = await guild.channels.fetch(settings.log_channel_id).catch(() => null);
      if (logChannel) {
        const { createLogEmbed } = require('./utils/embedBuilder');
        const embed = createLogEmbed(title, description);
        await logChannel.send({ embeds: [embed] });
      }
    }
  } catch (error) {
    console.error('Log hatası:', error);
  }
}

client.on('interactionCreate', async (interaction) => {
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction, client);
    } catch (error) {
      console.error(error);
      const reply = { content: '❌ Komut çalıştırılırken bir hata oluştu!', ephemeral: true };
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(reply);
      } else {
        await interaction.reply(reply);
      }
    }
  }

  if (interaction.isButton()) {
    const [action, giveawayId] = interaction.customId.split('_');

    if (action === 'join') {
      await handleJoinButton(interaction, giveawayId);
    } else if (action === 'cancel') {
      await handleCancelButton(interaction, giveawayId);
    }
  }
});

async function handleJoinButton(interaction, giveawayId) {
  try {
    const { data: giveaway } = await supabase
      .from('giveaways')
      .select('*')
      .eq('id', giveawayId)
      .maybeSingle();

    if (!giveaway || giveaway.status !== 'aktif') {
      return interaction.reply({ content: '❌ Bu çekiliş artık aktif değil!', ephemeral: true });
    }

    if (giveaway.role_requirement) {
      const member = await interaction.guild.members.fetch(interaction.user.id);
      if (!member.roles.cache.has(giveaway.role_requirement)) {
        return interaction.reply({
          content: `❌ Bu çekilişe katılmak için <@&${giveaway.role_requirement}> rolüne sahip olmalısınız!`,
          ephemeral: true
        });
      }
    }

    if (giveaway.invite_requirement) {
      const invites = await interaction.guild.invites.fetch();
      const userInvites = invites.filter(inv => inv.inviter?.id === interaction.user.id);
      const totalUses = userInvites.reduce((acc, inv) => acc + inv.uses, 0);

      if (totalUses < giveaway.invite_requirement) {
        return interaction.reply({
          content: `❌ Bu çekilişe katılmak için en az ${giveaway.invite_requirement} davet yapmalısınız! (Mevcut: ${totalUses})`,
          ephemeral: true
        });
      }
    }

    const { data: existing } = await supabase
      .from('giveaway_participants')
      .select('id')
      .eq('giveaway_id', giveawayId)
      .eq('user_id', interaction.user.id)
      .maybeSingle();

    if (existing) {
      return interaction.reply({ content: '❌ Bu çekilişe zaten katıldınız!', ephemeral: true });
    }

    const { error } = await supabase
      .from('giveaway_participants')
      .insert({
        giveaway_id: giveawayId,
        user_id: interaction.user.id
      });

    if (error) throw error;

    const { count } = await supabase
      .from('giveaway_participants')
      .select('*', { count: 'exact', head: true })
      .eq('giveaway_id', giveawayId);

    const { createGiveawayEmbed } = require('./utils/embedBuilder');
    const updatedEmbed = createGiveawayEmbed(giveaway, count);

    await interaction.message.edit({ embeds: [updatedEmbed] });
    await interaction.reply({ content: '✅ Çekilişe başarıyla katıldınız!', ephemeral: true });
  } catch (error) {
    console.error('Katılım hatası:', error);
    await interaction.reply({ content: '❌ Bir hata oluştu!', ephemeral: true });
  }
}

async function handleCancelButton(interaction, giveawayId) {
  try {
    const { data: settings } = await supabase
      .from('guild_settings')
      .select('admin_role_id')
      .eq('guild_id', interaction.guildId)
      .maybeSingle();

    const member = await interaction.guild.members.fetch(interaction.user.id);
    const hasPermission = member.permissions.has('Administrator') ||
      (settings?.admin_role_id && member.roles.cache.has(settings.admin_role_id));

    if (!hasPermission) {
      return interaction.reply({ content: '❌ Bu işlem için yetkiniz yok!', ephemeral: true });
    }

    const { data: giveaway } = await supabase
      .from('giveaways')
      .select('*')
      .eq('id', giveawayId)
      .maybeSingle();

    if (!giveaway) {
      return interaction.reply({ content: '❌ Çekiliş bulunamadı!', ephemeral: true });
    }

    await supabase
      .from('giveaways')
      .update({ status: 'iptal' })
      .eq('id', giveawayId);

    const { createCancelledGiveawayEmbed } = require('./utils/embedBuilder');
    const embed = createCancelledGiveawayEmbed(giveaway);

    await interaction.message.edit({ embeds: [embed], components: [] });
    await interaction.reply({ content: '✅ Çekiliş iptal edildi!', ephemeral: true });

    await logAction(interaction.guild, 'Çekiliş İptal Edildi', `Ödül: ${giveaway.prize}\nİptal Eden: ${interaction.user.tag}`);
  } catch (error) {
    console.error('İptal hatası:', error);
    await interaction.reply({ content: '❌ Bir hata oluştu!', ephemeral: true });
  }
}

module.exports = { client, logAction };
