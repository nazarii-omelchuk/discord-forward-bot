const { Client, GatewayIntentBits } = require('discord.js');
const fetch = require('node-fetch');

const TOKEN = process.env.DISCORD_BOT_TOKEN; // Твій токен бота
const WEBHOOK_URL = 'https://twitch-live-auction.onrender.com/webhooks/donatello';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.on('ready', () => {
  console.log(`Discord bot logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) {
    console.log('[Discord Bot] Received bot message:', message.content);

    const hasLink = /https?:\/\/\S+/.test(message.content);
    const hasLot = /(?:Лот|Lot)\s+\d+/i.test(message.content);

    if (!hasLink && !hasLot) {
      console.log('[Discord Bot] No link and no Лот X, skipping');
      return;
    }

    try {
      // Витягуємо ім'я та суму з повідомлення Donatello
      const usernameMatch = message.content.match(/:\w+:\s+([A-Za-z0-9_]+)\s*-/);
      const amountMatch = message.content.match(/(\d+)\s*[₴₽$€]/);

      const payload = {
        username: usernameMatch ? usernameMatch[1] : 'anon',
        amount: amountMatch ? parseInt(amountMatch[1]) : 0,
        message: message.content   // надсилаємо повний текст
      };

      await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      console.log('[Discord Bot] Forwarded donation:', payload);
    } catch (e) {
      console.error('[Discord Bot] Error:', e);
    }
  }
});

if (!TOKEN) {
  console.error('DISCORD_BOT_TOKEN missing');
  process.exit(1);
}

client.login(TOKEN);
