# Troubleshooting Guide 🔧

Quick solutions to common problems with MyMusic bot.

## 🚫 Bot Won't Start

### Error: "Missing environment variable: DISCORD_TOKEN"

**Problem**: No Discord token configured

**Solution**:
```bash
# 1. Copy the example file
cp .env.example .env

# 2. Edit .env and add your token
# DISCORD_TOKEN=your_token_here

# 3. Get token from https://discord.com/developers/applications
```

### Error: "DISCORD_TOKEN format looks invalid"

**Problem**: Token format is incorrect

**Solution**:
- Discord tokens should be in format: `xxx.xxx.xxx`
- Don't include quotes or extra spaces
- Make sure you copied the entire token
- Regenerate token if needed from Discord Developer Portal

### Error: "Failed to load lavalinks.json"

**Problem**: Lavalink configuration is missing or invalid

**Solution**:
```bash
# Check if file exists
ls lavalinks.json

# Validate JSON syntax
cat lavalinks.json

# Fix format (should be):
{
  "nodes": [
    {
      "host": "lavalink.example.com",
      "port": 2333,
      "password": "yourpassword",
      "secure": false
    }
  ]
}
```

## 🎵 Audio Issues

### "Failed to connect to voice channel"

**Possible Causes & Solutions**:

1. **Not in voice channel**
   - Join a voice channel before using commands

2. **Bot lacks permissions**
   - Give bot these permissions:
     - View Channel
     - Connect
     - Speak

3. **Voice channel full**
   - Make space in the channel
   - Or increase user limit

4. **Bot already in different channel**
   - Use `/stop` to disconnect bot first
   - Or join the same channel as bot

### "No matches found" for all searches

**Problem**: Lavalink nodes are down or search failing

**Solutions**:

1. **Check Lavalink connection**:
```bash
# Look for this in logs:
# [Lavalink] ✓ Node ready: ...
```

2. **Test with direct URL**:
```
/play https://www.youtube.com/watch?v=dQw4w9WgXcQ
```

3. **Try different search platform**:
```env
# In .env file
SEARCH_PLATFORM=ytmsearch  # or scsearch
```

4. **Check public nodes**:
   - Public nodes may be down
   - Try different nodes in `lavalinks.json`

### Tracks fail to play

**Problem**: Content restricted or unavailable

**What happens**:
- Bot automatically tries alternative sources
- Searches YouTube, YouTube Music, SoundCloud

**Solutions**:
1. Wait for fallback to complete
2. Try a different song
3. Use direct URL from different platform
4. Some content is region-locked or age-restricted

### Audio stuttering or lag

**Problem**: Network or server issues

**Solutions**:
1. Check your internet connection
2. Try different Lavalink node
3. Check server load: `pm2 monit`
4. Restart bot: `pm2 restart mymusic`

## 💬 Command Issues

### Commands not showing up

**Problem**: Commands not registered with Discord

**Solutions**:

1. **Wait for registration**:
   - Global commands take ~1 hour
   - Check logs for: `[Commands] ✓ Registered X command(s)`

2. **Use guild commands**:
```env
# In .env - instant registration
GUILD_ID=your_server_id_here
```

3. **Check bot invite**:
   - Bot needs `applications.commands` scope
   - Re-invite with correct permissions

4. **Check permissions**:
   - Bot needs "Use Slash Commands" permission

### "This bot only works in servers"

**Problem**: Trying to use commands in DMs

**Solution**:
- Commands only work in Discord servers
- Invite bot to a server first

### Commands timeout

**Problem**: Bot taking too long to respond

**Solutions**:
1. Check Lavalink node response time
2. Try different node in `lavalinks.json`
3. Check network latency
4. Restart bot if persistent

## 🎤 Voice Channel Problems

### "You must be in a voice channel"

**Solution**:
- Join a voice channel before using music commands

### "You must be in the same voice channel as the bot"

**Solution**:
- Join the voice channel where bot is playing
- Or use `/stop` to reset bot

### "I don't have permission to..."

**Problem**: Bot lacks required permissions

**Solution**:
1. Check bot role permissions in server settings
2. Check voice channel permissions
3. Required permissions:
   - View Channel
   - Connect
   - Speak
4. Re-invite bot with correct permissions:
```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=36768832&scope=bot%20applications.commands
```

## 📝 Lyrics Issues

### "No synced lyrics found"

**Problem**: Lyrics not available for this track

**Solutions**:
- Not all songs have synced lyrics
- Try a different song
- Lyrics sourced from lrclib.net
- Popular songs more likely to have lyrics

### Lyrics not updating

**Problem**: Lyrics overlay stuck

**Solutions**:
1. Toggle lyrics off and on: `/lyrics`
2. Skip to next track
3. Restart playback

### Lyrics show wrong song

**Problem**: Lyrics sync issue

**Solution**:
- Toggle lyrics off and on: `/lyrics`
- Bot will fetch correct lyrics

## 🔧 Technical Issues

### High memory usage

**Check usage**:
```bash
pm2 monit
```

**Solutions**:
1. Restart bot: `pm2 restart mymusic`
2. Check for memory leaks in logs
3. Limit memory: `pm2 start src/index.js --max-memory-restart 500M`

### Bot crashes frequently

**Check logs**:
```bash
pm2 logs mymusic --lines 100
```

**Common causes**:
1. Insufficient memory
2. Network issues
3. Invalid configuration
4. Lavalink connection problems

**Solutions**:
1. Check error logs for specific error
2. Ensure stable internet connection
3. Validate configuration files
4. Update dependencies: `npm update`

### Node.js version error

**Problem**: Using wrong Node.js version

**Solution**:
```bash
# Check version
node --version

# Should be 18.0.0 or higher
# Install correct version:
# - Windows: https://nodejs.org/
# - Linux: nvm or package manager
```

## 🌐 Network Issues

### "Failed to fetch" errors

**Problem**: Network connectivity issues

**Solutions**:
1. Check internet connection
2. Check if services are accessible:
```bash
ping discord.com
curl https://lrclib.net
```
3. Check firewall settings
4. Verify proxy settings if any

### Lavalink connection failed

**Check connection**:
```bash
# Look for in logs:
[Lavalink] ✗ Node error: ...
```

**Solutions**:
1. Verify host, port, and password in `lavalinks.json`
2. Check if Lavalink server is running
3. Test connection:
```bash
curl http://your-lavalink-host:2333
```
4. Try different public node

## 🔑 Permission Errors

### Bot can't send messages

**Problem**: Missing message permissions

**Solution**:
1. Check bot role permissions
2. Check channel permissions
3. Required permissions:
   - Send Messages
   - Embed Links
   - Read Message History

### Bot can't delete messages

**Problem**: Missing manage messages permission

**Solution**:
- Give bot "Manage Messages" permission
- Or ignore deletion errors (non-critical)

## 📊 Debugging

### Enable verbose logging

Check console output for:
```
[MyMusic] Starting bot...
[Config] Environment loaded successfully
[Lavalink] Loaded X node(s)
[MyMusic] ✓ Logged in as YourBot#1234
[Lavalink] ✓ Node ready: ...
[Commands] ✓ Registered X command(s)
```

### Check bot status

```bash
# If using PM2
pm2 status
pm2 logs mymusic

# Check Node.js process
ps aux | grep node

# Check memory
free -h
```

### Validate configuration

```bash
# Check .env file
cat .env

# Check lavalinks.json
cat lavalinks.json

# Test bot startup
npm start
```

## 🆘 Still Having Issues?

### Gather Information

1. **Console logs**:
```bash
pm2 logs mymusic --lines 100 > logs.txt
```

2. **Configuration** (remove sensitive data):
```bash
cat .env.example
cat lavalinks.json
```

3. **System info**:
```bash
node --version
npm --version
uname -a  # Linux
systeminfo  # Windows
```

4. **Error messages**:
   - Full error from console
   - Steps to reproduce
   - Expected vs actual behavior

### Getting Help

1. **Check Documentation**:
   - [README.md](README.md) - Setup and features
   - [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment guides
   - [CONTRIBUTING.md](CONTRIBUTING.md) - Development info

2. **Search Issues**:
   - Check GitHub Issues
   - Search for similar problems

3. **Open New Issue**:
   - Include all information above
   - Describe what you've tried
   - Use issue template if available

4. **Community Support**:
   - Discord.js community
   - Lavalink community
   - Stack Overflow

## 🔍 Common Error Messages

| Error | Meaning | Solution |
|-------|---------|----------|
| `ECONNREFUSED` | Can't connect to Lavalink | Check Lavalink is running |
| `ENOTFOUND` | Can't resolve hostname | Check host in lavalinks.json |
| `ETIMEOUT` | Connection timeout | Check network/firewall |
| `Missing Intents` | Bot needs more intents | Add GuildVoiceStates intent |
| `Missing Access` | Bot can't access channel | Check permissions |
| `Unknown Interaction` | Response took too long | Defer response earlier |

## 💡 Pro Tips

1. **Use guild commands during development**
   - Set `GUILD_ID` for instant updates
   - Remove for production

2. **Monitor logs regularly**
   - Check for errors and warnings
   - Use `pm2 logs mymusic` frequently

3. **Test in private server**
   - Create test server
   - Test all commands thoroughly

4. **Keep backups**
   - Backup `.env` file
   - Backup `lavalinks.json`
   - Note working configurations

5. **Update regularly**
   - Update dependencies: `npm update`
   - Check for bot updates
   - Monitor Discord.js changes

---

If you've tried everything and still need help, open an issue with detailed information!
