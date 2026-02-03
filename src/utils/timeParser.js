const ms = require('ms');

function parseTime(timeString) {
  const regex = /^(\d+)\s*(dakika|saat|gün|dk|sa|gn)$/i;
  const match = timeString.match(regex);

  if (!match) {
    return null;
  }

  const value = parseInt(match[1]);
  const unit = match[2].toLowerCase();

  const unitMap = {
    'dakika': 'm',
    'dk': 'm',
    'saat': 'h',
    'sa': 'h',
    'gün': 'd',
    'gn': 'd'
  };

  const normalizedUnit = unitMap[unit];
  if (!normalizedUnit) {
    return null;
  }

  return ms(`${value}${normalizedUnit}`);
}

function formatTime(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days} gün ${hours % 24} saat`;
  } else if (hours > 0) {
    return `${hours} saat ${minutes % 60} dakika`;
  } else if (minutes > 0) {
    return `${minutes} dakika`;
  } else {
    return `${seconds} saniye`;
  }
}

module.exports = { parseTime, formatTime };
