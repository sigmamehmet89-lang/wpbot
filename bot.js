const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const axios = require('axios');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

let cocSettings = { apiKey: '', clanTag: '' };

// Bulut ortamı için optimize edilmiş Puppeteer ayarları
const client = new Client({
    authStrategy: new LocalAuth({ clientId: "nasty-hub-bot" }),
    puppeteer: {
        headless: true, // Sunucuda mutlaka true olmalı
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu'
        ]
    }
});

app.post('/api/save-settings', (req, res) => {
    const { apiKey, clanTag } = req.body;
    cocSettings = { apiKey, clanTag: clanTag.replace('#', '%23') };
    res.json({ success: true, message: 'Ayarlar kaydedildi!' });
});

client.on('qr', (qr) => {
    qrcode.toDataURL(qr, (err, url) => {
        if (!err) io.emit('qr', url);
    });
});

client.on('ready', () => {
    console.log('Bot bağlandı!');
    io.emit('authenticated', true);
});

client.on('message', async (msg) => {
    if (msg.body.toLowerCase() === '!klan') {
        if (!cocSettings.apiKey) return msg.reply('API Key girilmemiş.');
        try {
            const res = await axios.get(`https://api.clashofclans.com/v1/clans/${cocSettings.clanTag}`, {
                headers: { 'Authorization': `Bearer ${cocSettings.apiKey}` }
            });
            msg.reply(`🏰 ${res.data.name}\n🏆 Kupa: ${res.data.clanPoints}\n👥 Üye: ${res.data.members}/50`);
        } catch (e) { msg.reply('Hata: API bilgilerini kontrol et!'); }
    }
});

client.initialize();
server.listen(PORT, () => console.log(`Panel http://localhost:${PORT} adresinde!`));