# MyMusic Bot v2 🎵

A feature-rich Discord music bot built with Discord.js v14 and Lavalink, supporting multiple music sources with advanced features like synced lyrics, queue management, and fallback search.

## ✨ Features

- 🎵 **Multi-Source Playback**: YouTube, YouTube Music, SoundCloud, Spotify (via search)
- 📝 **Synced Lyrics**: Real-time lyrics display with auto-scroll
- 🔄 **Smart Fallback**: Automatically finds alternative sources when tracks fail
- 🎚️ **Full Queue Control**: Play, pause, skip, shuffle, loop, volume control
- 🎨 **Rich Embeds**: Beautiful now playing cards with artwork
- 🔒 **Permission Checks**: Validates bot permissions before joining channels
- ⚡ **Fast Search**: Multi-platform parallel search with timeout handling
- 🛡️ **Error Recovery**: Comprehensive error handling and graceful degradation

## 📋 Prerequisites

- **Node.js** v18 or higher
- **Discord Bot Token** ([Create one here](https://discord.com/developers/applications))
- **Lavalink Server** (public nodes included in `lavalinks.json`)

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd mymusic
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and fill in your Discord bot token:

```bash
cp .env.example .env
```

Edit `.env`:
```env
DISCORD_TOKEN=your_discord_bot_token_here

# Optional: For faster command updates during development
GUILD_ID=your_server_id

# Optional: Default search platform (ytsearch, ytmsearch, scsearch)
SEARCH_PLATFORM=ytsearch
```

### 3. Configure Lavalink Nodes

The bot includes public Lavalink nodes in `lavalinks.json`. You can use these or add your own:

```json
{
  "nodes": [
    {
      "host": "lavalink.jirayu.net",
      "port": 13592,
      "password": "youshallnotpass",
      "secure": false
    }
  ]
}
```

### 4. Start the Bot

```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## 🎮 Commands

| Command | Description |
|---------|-------------|
| `/play <query>` | Play a song or playlist by name or URL |
| `/pause` | Pause the current track |
| `/resume` | Resume playback |
| `/skip` | Skip to the next track |
| `/stop` | Stop playback and disconnect |
| `/nowplaying` | Show the currently playing track |
| `/queue` | Display the queue |
| `/volume <1-100>` | Set the player volume |
| `/loop <mode>` | Set loop mode (off/track/queue) |
| `/shuffle` | Shuffle the queue |
| `/lyrics` | Toggle synced lyrics overlay |

## 🎵 Supported Sources

### Direct URLs
- YouTube (youtube.com, youtu.be)
- SoundCloud
- Spotify (converts to search query)
- Direct audio streams

### Search Platforms
- `ytsearch:` - YouTube
- `ytmsearch:` - YouTube Music
- `scsearch:` - SoundCloud
- `spsearch:` - Spotify (if supported by Lavalink node)

## 🔧 Configuration

### Guild vs Global Commands

**Guild Commands** (recommended for development):
- Set `GUILD_ID` in `.env`
- Commands update instantly
- Only available in that server

**Global Commands** (production):
- Leave `GUILD_ID` empty
- Commands take ~1 hour to propagate
- Available in all servers

### Custom Lavalink Nodes

Add your own Lavalink nodes to `lavalinks.json`:

```json
{
  "nodes": [
    {
      "host": "your-lavalink-host.com",
      "port": 2333,
      "password": "your-password",
      "secure": false
    }
  ]
}
```

Or use environment variables:
```env
LAVALINK_HOST=your-host.com
LAVALINK_PORT=2333
LAVALINK_PASSWORD=your-password
LAVALINK_SECURE=false
```

## 🐛 Troubleshooting

### Bot doesn't respond to commands
1. Check that the bot has been invited with `applications.commands` scope
2. Wait ~1 hour for global commands to register, or use `GUILD_ID` for instant updates
3. Check console for "✓ Registered X command(s)" message

### "Failed to connect to voice channel"
1. Ensure you're in a voice channel
2. Check bot has these permissions:
   - View Channel
   - Connect
   - Speak

### "No matches found" for all searches
1. Check Lavalink nodes are online (see console logs)
2. Try a different search platform in `.env`
3. Test with direct YouTube URL

### Tracks fail to play
- The bot automatically tries alternative sources
- Check console for detailed error messages
- Some content may be region-restricted or age-gated

### Lyrics not working
- Lyrics are sourced from lrclib.net
- Not all tracks have synced lyrics available
- Works best with popular tracks

## 📊 Architecture

```
src/
├── index.js                 # Entry point
├── commands/               # Slash commands
│   ├── play.js            # Smart search with Spotify support
│   ├── pause.js
│   ├── resume.js
│   ├── skip.js
│   ├── stop.js
│   ├── nowplaying.js
│   ├── queue.js
│   ├── volume.js
│   ├── loop.js
│   ├── shuffle.js
│   └── lyrics.js
├── utils/
│   ├── lavalink.js        # Lavalink manager with fallback
│   ├── voice.js           # Voice channel validation
│   ├── store.js           # In-memory state
│   └── emoji.js           # Emoji configuration
├── v2/
│   ├── start.js           # Bot initialization
│   ├── client.js          # Discord client setup
│   ├── env.js             # Environment validation
│   ├── commands.js        # Command registry
│   ├── handlers.js        # Event handlers
│   ├── registerCommands.js
│   └── ui/
│       ├── embeds.js      # Rich embed builders
│       ├── containers.js  # UI components
│       ├── lyrics.js      # Lyrics fetching
│       ├── lyricsOverlay.js # Live lyrics display
│       └── artwork.js     # Thumbnail extraction
└── config/
    └── emojis.json        # Emoji mappings
```

## 🔐 Permissions Required

### Bot Permissions (OAuth2 URL)
```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=36768832&scope=bot%20applications.commands
```

**Permission Breakdown:**
- View Channels
- Send Messages
- Embed Links
- Connect to Voice
- Speak in Voice
- Use Slash Commands

## 🛠️ Advanced Features

### Smart Spotify Handling
When you `/play` a Spotify URL:
1. Fetches track metadata from Spotify oEmbed API
2. Constructs search query: "title artist"
3. Searches across multiple platforms
4. Finds the best match automatically

### Intelligent Fallback System
When a track fails:
1. Detects failure type (age-restricted, unavailable, etc.)
2. Extracts track title and artist
3. Searches alternative platforms in order:
   - YouTube Search
   - YouTube Music
   - SoundCloud
   - Spotify
4. Notifies users of source switch

### Lyrics Synchronization
- Fetches synced `.lrc` lyrics from lrclib.net
- Updates display every 2 seconds
- Shows 4 lines before and after current line
- Automatically switches on track change
- Cleans up on queue end

## 📝 Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DISCORD_TOKEN` | ✅ | - | Your Discord bot token |
| `GUILD_ID` | ❌ | - | Server ID for instant command updates |
| `SEARCH_PLATFORM` | ❌ | `ytsearch` | Default search platform |
| `LAVALINK_HOST` | ❌ | - | Override lavalinks.json |
| `LAVALINK_PORT` | ❌ | - | Override lavalinks.json |
| `LAVALINK_PASSWORD` | ❌ | - | Override lavalinks.json |
| `LAVALINK_SECURE` | ❌ | `false` | Use wss:// instead of ws:// |

## 🔄 Graceful Shutdown

The bot handles shutdown signals properly:
- `CTRL+C` (SIGINT)
- `SIGTERM`
- Uncaught exceptions

On shutdown:
1. Destroys all active players
2. Disconnects from Discord
3. Cleans up intervals and timers

## 📦 Dependencies

- **discord.js** v14.19.3 - Discord API wrapper
- **devcodes-lavalink** v1.0.11 - Lavalink client
- **dotenv** v16.4.5 - Environment configuration

## 🤝 Contributing

Issues and pull requests are welcome! Please ensure:
1. Code follows existing style
2. All commands are tested
3. Error handling is comprehensive
4. Console logging is informative

## 📄 License

MIT License - Feel free to use this bot for personal or commercial projects.

## 🆘 Support

- Check console logs for detailed error messages
- All errors are logged with context
- Test with direct YouTube URLs first
- Verify Lavalink nodes are responsive

## 🎉 Credits

- **Lavalink** - Audio player library
- **lrclib.net** - Synced lyrics database
- **Discord.js** - Discord API wrapper
- Public Lavalink node providers

---

**Note**: This bot requires a running Lavalink server. Public nodes are provided but may have rate limits or availability issues. For production use, consider hosting your own Lavalink instance.
