# Node.js 20 sürümünü kullanıyoruz
FROM node:20-slim

# Tarayıcıyı çalıştırmak için gerekli kütüphaneleri sisteme yüklüyoruz
RUN apt-get update && apt-get install -y \
    libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 \
    libxcomposite1 libxdamage1 libxrandr2 libgbm1 libasound2 libpangocairo-1.0-0 \
    libxshmfence1 libxcursor1 libxss1 libxtst6 libgtk-3-0

# Çalışma dizinini ayarla
WORKDIR /app

# Önce paketleri kopyala
COPY package*.json ./
RUN npm install

# Tüm dosyaları kopyala
COPY . .

# Botu başlat
CMD ["node", "bot.js"]