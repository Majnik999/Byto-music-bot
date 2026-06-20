# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 2.0.x   | :white_check_mark: |
| < 2.0   | :x:                |

## Known Vulnerabilities

### Dependency Vulnerabilities (Not in our code)

As of June 20, 2026, there are 5 known vulnerabilities in dependencies:

#### undici (HTTP client used by discord.js)
- **4 Moderate vulnerabilities**
- **1 High vulnerability**

These vulnerabilities are in the `undici` package which is a dependency of `discord.js`. They are not in our code and require upstream fixes.

**Details**:
1. HTTP header injection via Set-Cookie percent-decoding
2. WebSocket client vulnerable to DoS via fragment count bypass  
3. HTTP response queue poisoning via keep-alive socket reuse
4. Set-Cookie SameSite attribute downgrade

**Mitigation**:
- These vulnerabilities primarily affect HTTP client usage
- Discord.js and our bot use undici in specific ways
- Most vulnerabilities require specific attack scenarios
- Monitor Discord.js updates for fixes
- No known exploits affecting Discord bots

**Status**: Waiting for upstream fix from undici and discord.js teams

**Tracking**:
- undici issues: https://github.com/nodejs/undici/issues
- discord.js updates: https://github.com/discordjs/discord.js

## Security in Our Code

### What We Do

✅ **Input Validation**
- All user inputs are validated
- Permission checks before operations
- Safe string operations
- No code injection vulnerabilities

✅ **Error Handling**
- Comprehensive error handling
- No sensitive data in error messages
- Graceful degradation
- Secure error logging

✅ **Resource Management**
- Proper cleanup of resources
- No memory leaks
- Rate limiting awareness
- Timeout handling

✅ **Configuration Security**
- Environment variables for secrets
- No hardcoded credentials
- .env file in .gitignore
- Token format validation

✅ **Permission Model**
- Principle of least privilege
- Permission checks before actions
- Graceful permission errors
- Clear permission requirements

### What You Should Do

#### Protect Your Bot Token

🔒 **Never share your bot token**
- Don't commit `.env` file
- Don't share screenshots with tokens
- Rotate tokens if exposed
- Use environment variables

```bash
# ❌ WRONG - Never do this
DISCORD_TOKEN=MTk5N...  # visible in code

# ✅ CORRECT - Use .env file
# In .env file (not committed)
DISCORD_TOKEN=your_token_here
```

#### Use Strong Passwords

🔒 **Lavalink passwords**
- Use strong, unique passwords
- Don't use default passwords in production
- Change passwords from examples

```json
{
  "nodes": [
    {
      "password": "use-a-strong-unique-password-here"
    }
  ]
}
```

#### Minimal Permissions

🔒 **Discord bot permissions**
- Only request needed permissions
- Don't use Administrator permission
- Use specific permission bits

**Required Permissions** (36768832):
- View Channels
- Send Messages  
- Embed Links
- Connect
- Speak
- Use Slash Commands

```
https://discord.com/api/oauth2/authorize?client_id=YOUR_ID&permissions=36768832&scope=bot%20applications.commands
```

#### Keep Dependencies Updated

🔒 **Regular updates**
```bash
# Check for updates
npm outdated

# Update dependencies
npm update

# Check security advisories
npm audit
```

#### Secure Server Configuration

🔒 **If self-hosting**:
- Use firewall
- Keep OS updated
- Use SSH keys
- Disable root login
- Monitor logs
- Use HTTPS for web interfaces

```bash
# Example firewall setup
sudo ufw enable
sudo ufw allow 22/tcp  # SSH only
```

## Reporting a Vulnerability

### What to Report

Please report:
- Security vulnerabilities in our code
- Configuration issues that could leak secrets
- Permission bypass opportunities
- Injection vulnerabilities
- Authentication/authorization issues

### What Not to Report

Don't report:
- Vulnerabilities in dependencies (report to upstream)
- Feature requests
- General bugs (use GitHub Issues)
- Documentation errors

### How to Report

**For security issues in our code**:

1. **DO NOT** open a public GitHub issue
2. Email: [your-email@example.com] (replace with your email)
3. Include:
   - Description of vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

**Response Time**:
- Acknowledgment: 48 hours
- Initial assessment: 1 week
- Fix timeline: Depends on severity

### Disclosure Policy

- Vulnerabilities fixed in next release
- Security advisories published after fix
- Credit given to reporter (unless anonymous)
- Coordinated disclosure preferred

## Security Best Practices

### For Bot Developers

```javascript
// ✅ GOOD: Validate input
if (!interaction.guild) {
  return interaction.reply("This command only works in servers");
}

// ✅ GOOD: Check permissions
const permissions = channel.permissionsFor(member);
if (!permissions.has("Connect")) {
  return interaction.reply("You need Connect permission");
}

// ✅ GOOD: Handle errors
try {
  await riskyOperation();
} catch (error) {
  console.error("Error:", error.message); // Don't log sensitive data
  return interaction.reply("Operation failed");
}

// ❌ BAD: No validation
await someOperation(interaction.options.getString("input")); // Unsafe!

// ❌ BAD: Exposing errors
} catch (error) {
  return interaction.reply(`Error: ${error.stack}`); // Leaks info!
}
```

### For Bot Hosters

#### Environment Security

```bash
# Set proper file permissions
chmod 600 .env
chmod 600 lavalinks.json

# Don't run as root
sudo useradd -m botuser
sudo -u botuser npm start
```

#### Network Security

```bash
# Only allow necessary ports
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp  # SSH
sudo ufw enable
```

#### Monitoring

```bash
# Watch for suspicious activity
pm2 logs mymusic
tail -f /var/log/auth.log

# Monitor resource usage
pm2 monit
htop
```

### For Bot Users

#### Invite Safely

✅ **Verify bot permissions**
- Check what permissions bot asks for
- Only add trusted bots
- Review bot before adding

#### Protect Your Server

✅ **Role hierarchy**
- Bot role below admin roles
- Separate role for bot
- Limit sensitive permissions

✅ **Channel permissions**
- Restrict bot to specific channels
- Don't give access to private channels
- Use permission overwrites

## Security Checklist

### Before Deployment

- [ ] `.env` file not committed
- [ ] Strong Lavalink password set
- [ ] Bot token is valid and secret
- [ ] Minimal permissions configured
- [ ] Firewall rules configured
- [ ] Non-root user for bot
- [ ] Dependencies updated
- [ ] Logs monitored

### Regular Maintenance

- [ ] Check `npm audit` monthly
- [ ] Update dependencies quarterly
- [ ] Review logs weekly
- [ ] Rotate tokens annually
- [ ] Review permissions quarterly
- [ ] Check for updates monthly

## Compliance

### Data Handling

- Bot stores minimal data (in-memory only)
- No personal data persisted to disk
- No message content stored
- Guild IDs stored temporarily in memory
- All data cleared on restart

### GDPR Considerations

- No personal data collected
- No data retention
- No third-party sharing (except Discord API)
- Users can request data deletion (nothing to delete)

### Privacy

- No tracking or analytics
- No user profiling
- Minimal logging (technical only)
- No data mining

## Updates

This security policy is reviewed and updated regularly.

**Last Updated**: June 20, 2026
**Version**: 2.0.0

---

## Additional Resources

- [Discord.js Security](https://discord.js.org/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [npm Security](https://docs.npmjs.com/about-security-audits)

## Contact

For security concerns: [your-email@example.com]
For general issues: GitHub Issues
For urgent security issues: [emergency-contact] (if applicable)
