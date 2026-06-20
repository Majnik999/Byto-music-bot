# ⚡ Quick Start Guide

Get your MyMusic bot running in 5 minutes!

## Prerequisites

- ✅ Node.js v18+ installed ([download](https://nodejs.org/))
- ✅ A Discord account
- ✅ Basic terminal knowledge

## Step 1: Create Discord Bot (2 minutes)

1. **Go to Discord Developer Portal**
   - Visit: https://discord.com/developers/applications
   - Click "New Application"
   - Name it "MyMusic" (or whatever you want)
   - Click "Create"

2. **Create Bot User**
   - Go to "Bot" tab in left sidebar
   - Click "Add Bot" → "Yes, do it!"
   - **Important**: Uncheck "Public Bot" (optional but recommended)

3. **Get Your Token**
   - Under "Token" section
   - Click "Reset Token" → "Yes, do it!"
   - Click "Copy" to copy your token
   - **⚠️ Keep this secret! Never share it!**

4. **Enable Intents**
   - Scroll down to "Privileged Gateway Intents"
   - Enable these:
     - ✅ Server Members Intent
     - ✅ Message Content Intent (optional)

5. **Invite Bot to Your Server**
   - Go to "OAuth2" → "URL Generator"
   - Select scopes:
     - ✅ `bot`
     - ✅ `applications.commands`
   - Select permissions:
     - ✅ View Channels
     - ✅ Send Messages
     - ✅ Embed Links
     - ✅ Connect
     - ✅ Speak
     - ✅ Use Slash Commands
   - Or use permission value: `36768832`
   - Copy the generated URL
   - Open in browser and add bot to your server

## Step 2: Setup Bot Code (2 minutes)

1. **Download/Clone the Bot**
   ```bash
   # If using Git
   git clone <repository-url>
   cd mymusic
   
   # Or download and extract ZIP, then:
   cd mymusic
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   ```bash
   # Copy the example file
   cp .env.example .env
   
   # Or on Windows
   copy .env.example .env
   ```

4. **Edit .env File**
   
   Open `.env` in any text editor and add your token:
   ```env
   DISCORD_TOKEN=paste_your_token_here
   
   # Optional: For instant command updates (get from server settings)
   GUILD_ID=your_server_id
   
   # Optional: Default search platform
   SEARCH_PLATFORM=ytsearch
   ```

   **To get your Server ID**:
   - Enable Developer Mode: User Settings → Advanced → Developer Mode
   - Right-click your server → Copy Server ID
   - Paste as GUILD_ID value

## Step 3: Start the Bot (1 minute)

```bash
npm start
```

You should see:
```
[MyMusic] Starting bot...
[Config] Environment loaded successfully
[Lavalink] Loaded 2 node(s)
[MyMusic] ✓ Logged in as MyMusic#1234
[Lavalink] ✓ Node ready: lavalink.jirayu.net
[Commands] ✓ Registered 11 command(s)
```

## Step 4: Test It! (30 seconds)

1. Go to your Discord server
2. Join a voice channel
3. Type `/play` and press Tab
4. Type a song name: `/play never gonna give you up`
5. Press Enter
6. 🎵 Enjoy the music!

## Common First-Time Issues

### "Commands not showing up"
- **If using GUILD_ID**: Commands appear instantly
- **If not using GUILD_ID**: Wait ~1 hour for global registration
- **Quick fix**: Add your server ID to `.env` as `GUILD_ID`

### "Bot token is invalid"
- Make sure you copied the entire token
- No spaces before or after the token
- No quotes around the token
- Try resetting the token in Discord Developer Portal

### "Failed to connect to voice channel"
- Make sure you're in a voice channel first
- Check bot has Connect and Speak permissions
- Try `/stop` then join again

### "No matches found"
- Try a direct YouTube URL first
- Check bot logs for Lavalink connection
- Public nodes might be down - wait and retry

## Next Steps

### Learn the Commands
- `/play <song>` - Play music
- `/pause` - Pause playback
- `/resume` - Resume playback
- `/skip` - Skip track
- `/stop` - Stop and disconnect
- `/queue` - View queue
- `/nowplaying` - Current track info
- `/volume <1-100>` - Set volume
- `/loop <mode>` - Loop track/queue/off
- `/shuffle` - Shuffle queue
- `/lyrics` - Toggle synced lyrics

### Read the Docs
- Full guide: [README.md](README.md)
- Deployment: [DEPLOYMENT.md](DEPLOYMENT.md)
- Problems: [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

### Customize
- Edit `lavalinks.json` for custom Lavalink nodes
- Edit `src/config/emojis.json` for custom emojis
- Check `CONTRIBUTING.md` for development

## 🎉 You're Done!

Your bot is now running and ready to play music!

### What to Do If Something Goes Wrong

1. **Check the console output** - Look for red error messages
2. **Read the error** - It usually tells you what's wrong
3. **Check TROUBLESHOOTING.md** - Common problems and solutions
4. **Ask for help** - Open an issue with:
   - Error message
   - What you were doing
   - Console output
   - Your setup (OS, Node version)

---

## Quick Reference

### Start Bot
```bash
npm start
```

### Stop Bot
Press `Ctrl+C`

### Check Logs
```bash
# If using PM2
pm2 logs mymusic

# Or just watch console output
```

### Update Bot
```bash
git pull          # Get latest code
npm install       # Update dependencies
npm start         # Restart bot
```

---

## 🆘 Need Help?

- **Documentation**: Start with [README.md](README.md)
- **Problems**: Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
- **Deployment**: See [DEPLOYMENT.md](DEPLOYMENT.md)
- **Issues**: Open a GitHub issue

---

**Enjoy your music bot! 🎵**
