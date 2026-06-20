# Deployment Guide 🚀

This guide covers deploying the MyMusic bot to various platforms.

## 📋 Pre-Deployment Checklist

- [ ] Bot token configured in `.env`
- [ ] Lavalink nodes configured and tested
- [ ] Bot tested locally
- [ ] All commands work correctly
- [ ] Error handling tested
- [ ] Dependencies installed
- [ ] Node.js v18+ available

## 🖥️ VPS Deployment (Recommended)

### Requirements

- Linux VPS (Ubuntu 20.04+ recommended)
- Node.js v18+
- PM2 process manager
- 1GB+ RAM
- Access to Lavalink server(s)

### Step-by-Step

#### 1. Prepare Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Create bot user (optional but recommended)
sudo useradd -m -s /bin/bash musicbot
sudo su - musicbot
```

#### 2. Upload Bot Files

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/mymusic.git
cd mymusic

# Or upload via SCP
# scp -r ./mymusic user@server:/home/musicbot/
```

#### 3. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit with your credentials
nano .env
```

Add your Discord token and configuration.

#### 4. Install Dependencies

```bash
npm install --production
```

#### 5. Start with PM2

```bash
# Start bot
pm2 start src/index.js --name mymusic

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup

# Check status
pm2 status
pm2 logs mymusic
```

#### 6. Configure Firewall (if needed)

```bash
# Allow SSH
sudo ufw allow 22/tcp

# Enable firewall
sudo ufw enable
```

### PM2 Commands

```bash
# View logs
pm2 logs mymusic
pm2 logs mymusic --lines 100

# Restart bot
pm2 restart mymusic

# Stop bot
pm2 stop mymusic

# Delete from PM2
pm2 delete mymusic

# Monitor
pm2 monit
```

## ☁️ Cloud Platform Deployment

### Railway

1. **Create Account**: [railway.app](https://railway.app)

2. **Create New Project**:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Add Environment Variables**:
   - Go to Variables tab
   - Add `DISCORD_TOKEN`
   - Add other variables from `.env.example`

4. **Deploy**:
   - Railway auto-deploys on push
   - Check logs in dashboard

### Heroku

1. **Create Account**: [heroku.com](https://heroku.com)

2. **Install Heroku CLI**:
```bash
npm install -g heroku
heroku login
```

3. **Create App**:
```bash
heroku create mymusic-bot
```

4. **Add Buildpack**:
```bash
heroku buildpacks:set heroku/nodejs
```

5. **Configure Environment**:
```bash
heroku config:set DISCORD_TOKEN=your_token_here
```

6. **Deploy**:
```bash
git push heroku main
```

7. **Scale**:
```bash
heroku ps:scale worker=1
```

8. **Create Procfile**:
```
worker: node src/index.js
```

### DigitalOcean App Platform

1. **Create Account**: [digitalocean.com](https://digitalocean.com)

2. **Create App**:
   - Go to Apps → Create App
   - Connect GitHub repository
   - Select repository and branch

3. **Configure**:
   - Build Command: `npm install`
   - Run Command: `npm start`
   - Add environment variables

4. **Deploy**:
   - Click Deploy
   - Monitor logs in dashboard

## 🐳 Docker Deployment

### Create Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application files
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app

USER nodejs

# Start bot
CMD ["node", "src/index.js"]
```

### Create docker-compose.yml

```yaml
version: '3.8'

services:
  bot:
    build: .
    container_name: mymusic-bot
    restart: unless-stopped
    env_file:
      - .env
    volumes:
      - ./logs:/app/logs
    networks:
      - musicbot

networks:
  musicbot:
    driver: bridge
```

### Deploy

```bash
# Build image
docker-compose build

# Start container
docker-compose up -d

# View logs
docker-compose logs -f bot

# Stop container
docker-compose down

# Restart
docker-compose restart bot
```

## 🔧 Lavalink Server Setup

If you need your own Lavalink server:

### Requirements

- Java 17+
- 1GB+ RAM
- Stable internet

### Setup

1. **Download Lavalink**:
```bash
wget https://github.com/lavalink-devs/Lavalink/releases/latest/download/Lavalink.jar
```

2. **Create application.yml**:
```yaml
server:
  port: 2333
  address: 0.0.0.0

lavalink:
  server:
    password: "youshallnotpass"
    sources:
      youtube: true
      bandcamp: true
      soundcloud: true
      twitch: true
      vimeo: true
      http: true
      local: false

plugins:
  - dependency: "dev.lavalink.youtube:youtube-plugin:1.0.0"
    repository: "https://maven.lavalink.dev/releases"
```

3. **Start Lavalink**:
```bash
java -jar Lavalink.jar
```

4. **Use PM2** (recommended):
```bash
pm2 start "java -jar Lavalink.jar" --name lavalink
pm2 save
```

5. **Update Bot Config**:
```json
{
  "nodes": [
    {
      "host": "your-server-ip",
      "port": 2333,
      "password": "youshallnotpass",
      "secure": false
    }
  ]
}
```

## 🔒 Security Best Practices

### Environment Variables

- ✅ Never commit `.env` file
- ✅ Use strong passwords
- ✅ Rotate tokens regularly
- ✅ Use environment-specific configs

### Server Security

```bash
# Update regularly
sudo apt update && sudo apt upgrade -y

# Configure firewall
sudo ufw enable
sudo ufw allow 22/tcp  # SSH only

# Use SSH keys instead of passwords
ssh-keygen -t rsa -b 4096

# Disable root login
sudo nano /etc/ssh/sshd_config
# Set: PermitRootLogin no
sudo systemctl restart sshd
```

### Bot Security

- ✅ Use minimal Discord permissions
- ✅ Validate all user inputs
- ✅ Log security events
- ✅ Monitor for abuse
- ✅ Rate limit commands

## 📊 Monitoring

### PM2 Monitoring

```bash
# Real-time monitoring
pm2 monit

# Web dashboard
pm2 plus
```

### Health Checks

Create a simple health check:

```javascript
// Add to src/index.js or create separate file
import express from 'express';

const app = express();
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

app.listen(3000);
```

### Logging

Configure PM2 logging:

```bash
# Set log rotation
pm2 install pm2-logrotate

# Configure
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 30
pm2 set pm2-logrotate:compress true
```

## 🔄 Updates & Maintenance

### Update Bot

```bash
# Pull latest changes
git pull origin main

# Install dependencies
npm install

# Restart bot
pm2 restart mymusic
```

### Backup

```bash
# Backup configuration
cp .env .env.backup
cp lavalinks.json lavalinks.json.backup

# Backup entire directory
tar -czf mymusic-backup-$(date +%Y%m%d).tar.gz /path/to/mymusic
```

### Rollback

```bash
# View PM2 history
pm2 list

# Rollback git
git log --oneline
git checkout <commit-hash>
pm2 restart mymusic
```

## 🐛 Troubleshooting

### Bot Won't Start

```bash
# Check logs
pm2 logs mymusic --lines 50

# Check Node version
node --version  # Should be 18+

# Check environment
cat .env

# Test locally
npm start
```

### High Memory Usage

```bash
# Check memory
pm2 monit

# Restart bot
pm2 restart mymusic

# Configure memory limit
pm2 start src/index.js --name mymusic --max-memory-restart 500M
```

### Connection Issues

```bash
# Test Lavalink connection
curl http://your-lavalink-host:2333

# Check firewall
sudo ufw status

# Check network
ping discord.com
```

## 📈 Scaling

### Multiple Instances

```bash
# Start multiple instances
pm2 start src/index.js -i 2 --name mymusic

# Cluster mode (not recommended for Discord bots)
pm2 start src/index.js -i max --name mymusic
```

### Load Balancing

Use multiple Lavalink nodes:

```json
{
  "nodes": [
    {
      "host": "lavalink1.example.com",
      "port": 2333,
      "password": "pass1",
      "secure": false
    },
    {
      "host": "lavalink2.example.com",
      "port": 2333,
      "password": "pass2",
      "secure": false
    }
  ]
}
```

## 📞 Support

### Getting Help

- Check logs: `pm2 logs mymusic`
- Review [README.md](README.md)
- Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
- Open an issue on GitHub

### Useful Commands

```bash
# System info
uname -a
node --version
npm --version
pm2 --version

# Resource usage
top
htop
free -h
df -h

# Network
netstat -tulpn
ss -tulpn
```

---

## 📝 Notes

- **Free Tiers**: Most platforms offer free tiers for testing
- **Always On**: Bot needs to run 24/7, consider cost
- **Lavalink**: Public nodes may be unreliable, host your own for production
- **Updates**: Keep dependencies and Node.js updated
- **Monitoring**: Set up alerts for downtime

For more help, see [README.md](README.md) and [TROUBLESHOOTING.md](TROUBLESHOOTING.md).
