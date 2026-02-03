require('dotenv').config();
const { client } = require('./src/bot');
const { loadCommands } = require('./src/utils/commandLoader');

loadCommands(client);

client.login(process.env.DISCORD_TOKEN);
