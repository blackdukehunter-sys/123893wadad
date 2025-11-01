const { Telegraf } = require('telegraf');
const express = require('express');
const path = require('path');

const CONFIG = {
    PORT: process.env.PORT || 10000,
    BOT_TOKEN: process.env.BOT_TOKEN || '8567384212:AAElUon-xa3z862TwTrmEtndHiLCJNiJ0Tw',
    WEB_APP_URL: process.env.RENDER_EXTERNAL_URL || 'https://fsociety-1jv4.onrender.com'
};

const app = express();
const bot = new Telegraf(CONFIG.BOT_TOKEN);

// Middleware для больших нагрузок
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(__dirname));

// Кэш для статистики атак
const attackStats = new Map();

// Маршруты
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/stats', (req, res) => {
    res.json({
        activeAttacks: attackStats.size,
        totalRequests: Array.from(attackStats.values()).reduce((sum, stat) => sum + stat.total, 0),
        timestamp: new Date().toISOString()
    });
});

// Мощные команды для атак
bot.command('start', (ctx) => {
    const welcomeMessage = `⚡ *FSOCIETY DDoS ELITE v1.1* ⚡

*Hello, friend. Time to win that medal!* 🏆

🎯 *Advanced Attack Modes:*
• HTTP Flood - Basic requests
• Slowloris - Keep-alive connections  
• POST Spam - Data flooding
• Mixed Attack - Combined methods

⚡ *Features:*
• Unlimited concurrent requests
• Real-time performance metrics
• Connection persistence
• Adaptive timing

*Commands:*
/attack - Launch DDoS panel
/stats - Show current attacks
/help - Attack guide`;

    ctx.reply(welcomeMessage, {
        parse_mode: 'Markdown',
        reply_markup: {
            inline_keyboard: [[
                {
                    text: '💥 LAUNCH DDoS ATTACK',
                    web_app: { url: CONFIG.WEB_APP_URL }
                }
            ]]
        }
    });
});

bot.command('attack', (ctx) => {
    ctx.reply(`🎯 *DDoS Attack Control Panel*`, {
        parse_mode: 'Markdown',
        reply_markup: {
            inline_keyboard: [[
                {
                    text: '🔥 OPEN ATTACK DASHBOARD',
                    web_app: { url: CONFIG.WEB_APP_URL }
                }
            ]]
        }
    });
});

bot.command('stats', (ctx) => {
    const stats = Array.from(attackStats.values());
    const totalRequests = stats.reduce((sum, stat) => sum + stat.total, 0);
    
    ctx.reply(`📊 *Current Attack Stats:*
Active Attacks: ${attackStats.size}
Total Requests: ${totalRequests}
Success Rate: ${stats.length ? Math.round((stats.reduce((sum, stat) => sum + stat.success, 0) / totalRequests) * 100) : 0}%

🏆 *You're crushing it!*`, {
        parse_mode: 'Markdown'
    });
});

// Установка команд
bot.telegram.setMyCommands([
    { command: 'start', description: 'Start DDoS bot' },
    { command: 'attack', description: 'Launch attack panel' },
    { command: 'stats', description: 'Current attack stats' }
]);

// Запуск вебхука
const startServer = async () => {
    try {
        await bot.telegram.deleteWebhook();
        await bot.telegram.setWebhook(`${CONFIG.WEB_APP_URL}/webhook`);
        
        app.use(bot.webhookCallback('/webhook'));
        
        app.listen(CONFIG.PORT, '0.0.0.0', () => {
            console.log('╔══════════════════════════════════════╗');
            console.log('║         💥 DDoS ELITE v1.1          ║');
            console.log('╚══════════════════════════════════════╝');
            console.log(`🌐 Server: http://0.0.0.0:${CONFIG.PORT}`);
            console.log(`🤖 Bot: ${CONFIG.BOT_TOKEN.substring(0, 10)}...`);
            console.log(`🎯 Webhook: ${CONFIG.WEB_APP_URL}/webhook`);
            console.log('💪 Ready for maximum destruction!');
        });
    } catch (error) {
        console.error('❌ Failed:', error);
        process.exit(1);
    }
};

startServer();

// Graceful shutdown
process.once('SIGINT', () => {
    console.log('\n🛑 Shutting down...');
    bot.stop('SIGINT');
    process.exit(0);
});