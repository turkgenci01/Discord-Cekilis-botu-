# 🎉 Discord Çekiliş Botu

Profesyonel, güvenli ve çoklu sunucu destekli Discord çekiliş botu.

## ✨ Özellikler

- 🏢 **Çoklu Sunucu Desteği** - Her sunucu tamamen bağımsız çalışır
- 🗄️ **Supabase Veritabanı** - Güvenli ve ölçeklenebilir veri yönetimi
- ⚡ **Otomatik Çekiliş Yönetimi** - Çekilişler otomatik olarak sonlandırılır
- 🎯 **Şart Sistemi** - Rol ve davet şartları belirleme
- 🔔 **DM Bildirimleri** - Kazananlara otomatik bildirim
- 📊 **Log Sistemi** - Tüm işlemler kaydedilir
- 🔄 **Dönen Bot Durumu** - Modern ve dinamik durum mesajları
- 🛡️ **Güvenli ve Adil** - Rastgele kazanan seçimi algoritması

## 📋 Gereksinimler

- Node.js 16.9.0 veya üzeri
- Discord Bot Token
- Supabase hesabı ve proje

## 🚀 Kurulum

### 1. Repoyu klonlayın

```bash
git clone <repo-url>
cd discord-giveaway-bot
```

### 2. Bağımlılıkları yükleyin

```bash
npm install
```

### 3. Discord Bot Oluşturun

1. [Discord Developer Portal](https://discord.com/developers/applications)'a gidin
2. "New Application" butonuna tıklayın
3. Bot'a bir isim verin ve oluşturun
4. Sol menüden "Bot" sekmesine gidin
5. "Reset Token" butonuna tıklayarak token'ınızı alın
6. "Privileged Gateway Intents" bölümünden şu intents'leri aktif edin:
   - Server Members Intent
   - Message Content Intent

### 4. Bot'u Sunucuya Ekleyin

1. Sol menüden "OAuth2" > "URL Generator" sekmesine gidin
2. "Scopes" bölümünden:
   - `bot`
   - `applications.commands`
3. "Bot Permissions" bölümünden:
   - Send Messages
   - Embed Links
   - Read Message History
   - Use Slash Commands
   - Manage Messages
4. Oluşan URL'yi kopyalayın ve tarayıcıda açın
5. Bot'u sunucunuza ekleyin

### 5. Supabase Kurulumu

Veritabanı şeması otomatik olarak oluşturulmuştur. Supabase projenizden:

1. Project URL'i alın
2. Anon/Public Key'i alın

### 6. .env Dosyası Oluşturun

`.env.example` dosyasını `.env` olarak kopyalayın ve bilgilerinizi girin:

```env
DISCORD_TOKEN=your_discord_bot_token_here
DISCORD_CLIENT_ID=your_discord_client_id_here

SUPABASE_URL=your_supabase_url_here
SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 7. Komutları Discord'a Kaydedin

```bash
npm run deploy
```

### 8. Bot'u Başlatın

```bash
npm start
```

## 🎮 Kullanım

### Çekiliş Komutları

#### `/çekiliş-başlat`
Yeni bir çekiliş başlatır.

**Parametreler:**
- `kanal` - Çekilişin yapılacağı kanal
- `ödül` - Çekiliş ödülü
- `kazanan-sayısı` - Kazanan sayısı
- `süre` - Çekiliş süresi (örn: "10 dakika", "2 saat", "3 gün")
- `rol-şartı` (opsiyonel) - Katılmak için gerekli rol
- `davet-şartı` (opsiyonel) - Minimum davet sayısı

**Örnek:**
```
/çekiliş-başlat kanal:#çekilişler ödül:Nitro kazanan-sayısı:1 süre:1 gün
```

#### `/çekiliş-iptal`
Aktif bir çekilişi iptal eder.

**Parametreler:**
- `mesaj-id` - İptal edilecek çekiliş mesaj ID

#### `/çekiliş-yeniden-çek`
Bitmiş bir çekiliş için yeniden kazanan seçer.

**Parametreler:**
- `mesaj-id` - Çekiliş mesaj ID

#### `/çekiliş-liste`
Sunucudaki aktif çekilişleri listeler.

### Ayar Komutları

#### `/çekiliş-log-ayarla`
Çekiliş log kanalını ayarlar.

**Parametreler:**
- `kanal` - Log kanalı

#### `/çekiliş-yetki-rol`
Çekiliş komutlarını kullanabilecek yetkili rolü ayarlar.

**Parametreler:**
- `rol` - Yetkili rol

### Yardım Komutu

#### `/yardım`
Bot komutları hakkında detaylı yardım menüsünü gösterir.

## 🎯 Katılım Şartları

### Rol Şartı
Çekiliş oluştururken `rol-şartı` parametresi ile belirli bir rol şartı ekleyebilirsiniz. Bu role sahip olmayan kullanıcılar çekilişe katılamaz.

### Davet Şartı
Çekiliş oluştururken `davet-şartı` parametresi ile minimum davet sayısı belirleyebilirsiniz. Yeterli davete sahip olmayan kullanıcılar çekilişe katılamaz.

## 🏗️ Proje Yapısı

```
discord-giveaway-bot/
├── src/
│   ├── bot.js                    # Ana bot dosyası
│   ├── deploy-commands.js        # Komut deployment script
│   ├── commands/                 # Slash komutlar
│   │   ├── cekilis-baslat.js
│   │   ├── cekilis-iptal.js
│   │   ├── cekilis-yeniden-cek.js
│   │   ├── cekilis-liste.js
│   │   ├── cekilis-log-ayarla.js
│   │   ├── cekilis-yetki-rol.js
│   │   └── yardim.js
│   ├── config/
│   │   └── supabase.js          # Supabase client
│   └── utils/
│       ├── commandLoader.js      # Komut yükleyici
│       ├── embedBuilder.js       # Embed oluşturucu
│       └── timeParser.js         # Zaman parser
├── index.js                      # Bot başlatma
├── package.json
├── .env.example
└── README.md
```

## 🗄️ Veritabanı Yapısı

### guild_settings
Sunucu ayarlarını tutar.

| Alan | Tür | Açıklama |
|------|-----|----------|
| guild_id | text | Discord sunucu ID (PK) |
| log_channel_id | text | Log kanalı ID |
| admin_role_id | text | Yetkili rol ID |
| created_at | timestamptz | Oluşturulma zamanı |
| updated_at | timestamptz | Güncellenme zamanı |

### giveaways
Çekiliş bilgilerini tutar.

| Alan | Tür | Açıklama |
|------|-----|----------|
| id | uuid | Çekiliş ID (PK) |
| guild_id | text | Discord sunucu ID |
| channel_id | text | Kanal ID |
| message_id | text | Mesaj ID |
| prize | text | Ödül |
| winner_count | integer | Kazanan sayısı |
| end_time | timestamptz | Bitiş zamanı |
| status | text | Durum (aktif/bitti/iptal) |
| role_requirement | text | Rol şartı ID |
| invite_requirement | integer | Davet şartı |
| created_by | text | Oluşturan kullanıcı ID |
| created_at | timestamptz | Oluşturulma zamanı |
| ended_at | timestamptz | Bitiş zamanı |

### giveaway_participants
Çekiliş katılımcılarını tutar.

| Alan | Tür | Açıklama |
|------|-----|----------|
| id | uuid | Katılım ID (PK) |
| giveaway_id | uuid | Çekiliş ID (FK) |
| user_id | text | Discord kullanıcı ID |
| joined_at | timestamptz | Katılım zamanı |

### giveaway_winners
Çekiliş kazananlarını tutar.

| Alan | Tür | Açıklama |
|------|-----|----------|
| id | uuid | Kazanan ID (PK) |
| giveaway_id | uuid | Çekiliş ID (FK) |
| user_id | text | Kazanan kullanıcı ID |
| dm_sent | boolean | DM gönderildi mi |
| selected_at | timestamptz | Seçilme zamanı |

## 🔧 Teknik Detaylar

### Otomatik Çekiliş Kontrolü
Bot her 10 saniyede bir aktif çekilişleri kontrol eder ve süresi dolanları otomatik olarak sonlandırır.

### Kazanan Seçimi
Kazananlar rastgele seçilir. Algoritma:
1. Tüm katılımcılar alınır
2. Karıştırılır (Fisher-Yates shuffle)
3. İlk N katılımcı kazanan olarak seçilir

### Hata Yönetimi
Tüm işlemler try/catch blokları ile korunur. Hatalar console'a loglanır ve log kanalına gönderilir.

## 🛡️ Güvenlik

- Tüm veritabanı işlemleri RLS (Row Level Security) ile korunur
- Yetkisiz erişim denemeleri engellenir
- DM gönderme hataları yakalanır ve loglanır
- Sunucular arası veri karışması önlenir

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 🤝 Katkıda Bulunma

Katkılarınızı bekliyoruz! Pull request göndermekten çekinmeyin.

## 📞 Destek

Herhangi bir sorun yaşarsanız GitHub Issues bölümünden bildirebilirsiniz.
