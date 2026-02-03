/*
  # Discord Çekiliş Bot Veritabanı

  1. Yeni Tablolar
    - `guild_settings`
      - `guild_id` (text, primary key) - Discord sunucu ID
      - `log_channel_id` (text) - Log kanalı ID
      - `admin_role_id` (text) - Yetkili rol ID
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `giveaways`
      - `id` (uuid, primary key)
      - `guild_id` (text) - Discord sunucu ID
      - `channel_id` (text) - Çekiliş kanalı ID
      - `message_id` (text) - Çekiliş mesaj ID
      - `prize` (text) - Ödül
      - `winner_count` (integer) - Kazanan sayısı
      - `end_time` (timestamptz) - Bitiş zamanı
      - `status` (text) - aktif / bitti / iptal
      - `role_requirement` (text) - Rol şartı ID (opsiyonel)
      - `invite_requirement` (integer) - Minimum davet sayısı (opsiyonel)
      - `created_by` (text) - Oluşturan kullanıcı ID
      - `created_at` (timestamptz)
      - `ended_at` (timestamptz)
    
    - `giveaway_participants`
      - `id` (uuid, primary key)
      - `giveaway_id` (uuid, foreign key)
      - `user_id` (text) - Discord kullanıcı ID
      - `joined_at` (timestamptz)
    
    - `giveaway_winners`
      - `id` (uuid, primary key)
      - `giveaway_id` (uuid, foreign key)
      - `user_id` (text) - Kazanan kullanıcı ID
      - `dm_sent` (boolean) - DM gönderildi mi
      - `selected_at` (timestamptz)

  2. Güvenlik
    - Tüm tablolar için RLS etkinleştirildi
    - Public erişim politikaları eklendi (bot service role kullanacak)

  3. İndeksler
    - Hızlı sorgular için guild_id, status ve end_time indeksleri
*/

-- Guild Settings Tablosu
CREATE TABLE IF NOT EXISTS guild_settings (
  guild_id text PRIMARY KEY,
  log_channel_id text,
  admin_role_id text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Giveaways Tablosu
CREATE TABLE IF NOT EXISTS giveaways (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guild_id text NOT NULL,
  channel_id text NOT NULL,
  message_id text,
  prize text NOT NULL,
  winner_count integer NOT NULL DEFAULT 1,
  end_time timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'aktif',
  role_requirement text,
  invite_requirement integer,
  created_by text NOT NULL,
  created_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  CONSTRAINT valid_status CHECK (status IN ('aktif', 'bitti', 'iptal'))
);

-- Participants Tablosu
CREATE TABLE IF NOT EXISTS giveaway_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  giveaway_id uuid NOT NULL REFERENCES giveaways(id) ON DELETE CASCADE,
  user_id text NOT NULL,
  joined_at timestamptz DEFAULT now(),
  UNIQUE(giveaway_id, user_id)
);

-- Winners Tablosu
CREATE TABLE IF NOT EXISTS giveaway_winners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  giveaway_id uuid NOT NULL REFERENCES giveaways(id) ON DELETE CASCADE,
  user_id text NOT NULL,
  dm_sent boolean DEFAULT false,
  selected_at timestamptz DEFAULT now()
);

-- İndeksler
CREATE INDEX IF NOT EXISTS idx_giveaways_guild_id ON giveaways(guild_id);
CREATE INDEX IF NOT EXISTS idx_giveaways_status ON giveaways(status);
CREATE INDEX IF NOT EXISTS idx_giveaways_end_time ON giveaways(end_time);
CREATE INDEX IF NOT EXISTS idx_participants_giveaway ON giveaway_participants(giveaway_id);
CREATE INDEX IF NOT EXISTS idx_winners_giveaway ON giveaway_winners(giveaway_id);

-- RLS Etkinleştir
ALTER TABLE guild_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE giveaways ENABLE ROW LEVEL SECURITY;
ALTER TABLE giveaway_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE giveaway_winners ENABLE ROW LEVEL SECURITY;

-- Public Erişim Politikaları (Bot service role kullanacak)
CREATE POLICY "Allow all operations on guild_settings"
  ON guild_settings FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on giveaways"
  ON giveaways FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on participants"
  ON giveaway_participants FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on winners"
  ON giveaway_winners FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);