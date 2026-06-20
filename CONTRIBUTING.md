# Contributing to MyMusic Bot

Thank you for considering contributing to MyMusic! This document provides guidelines and best practices for contributing.

## 🚀 Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/mymusic.git`
3. Install dependencies: `npm install`
4. Copy `.env.example` to `.env` and configure
5. Start development: `npm run dev`

## 📝 Code Style

### General Principles

- **Consistency**: Follow the existing code style
- **Readability**: Write clear, self-documenting code
- **Error Handling**: Always handle errors appropriately
- **Logging**: Use consistent log prefixes and context

### JavaScript/Node.js

```javascript
// ✅ Good: Comprehensive error handling
try {
  const result = await someOperation();
  console.log("[Module] Operation successful");
  return result;
} catch (error) {
  console.error("[Module] Operation failed:", error);
  return null;
}

// ❌ Bad: No error handling
const result = await someOperation();
return result;
```

### Naming Conventions

- **Variables**: `camelCase` - `const playerManager = ...`
- **Functions**: `camelCase` - `async function fetchData() { }`
- **Classes**: `PascalCase` - `class PlayerManager { }`
- **Constants**: `UPPER_SNAKE_CASE` - `const MAX_RETRIES = 3`
- **Files**: `camelCase.js` - `playerManager.js`

### Error Handling

Always include error handling:

```javascript
// For async operations
try {
  await operation();
} catch (error) {
  console.error("[Context] Error description:", error);
  // Handle gracefully
}

// For promises
promise
  .then(result => handleSuccess(result))
  .catch(error => {
    console.error("[Context] Error:", error);
    handleError(error);
  });
```

### Logging

Use consistent prefixes:

```javascript
console.log("[MyMusic] General bot messages");
console.log("[Commands] Command-related logs");
console.log("[Lavalink] Lavalink operations");
console.log("[Lyrics] Lyrics system logs");
console.error("[Module] ✗ Error messages");
console.log("[Module] ✓ Success messages");
```

## 🎯 Adding New Features

### Adding a New Command

1. Create a new file in `src/commands/`:

```javascript
// src/commands/yourcommand.js
import { SlashCommandBuilder } from "discord.js";
import { v2ReplyError, v2PublicMessage } from "../v2/ui/containers.js";

export default {
  data: new SlashCommandBuilder()
    .setName("yourcommand")
    .setDescription("Description of your command"),
  
  async execute(interaction, client, manager) {
    try {
      const player = manager.get(interaction.guildId);
      if (!player) {
        return interaction.reply(v2ReplyError("Nothing is playing."));
      }

      // Your command logic here

      return interaction.reply(v2PublicMessage("Success!"));
    } catch (error) {
      console.error("[YourCommand] Error:", error);
      return interaction.reply(v2ReplyError("Something went wrong."));
    }
  }
};
```

2. Add to `src/commands/index.js`:

```javascript
import yourcommand from './yourcommand.js';

export const commands = [
  // ... existing commands
  yourcommand
];
```

### Adding New UI Components

Add to `src/v2/ui/embeds.js` or `containers.js`:

```javascript
export function createYourEmbed({ data }) {
  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle("Your Title")
    .setDescription("Your description");
  return embed;
}
```

### Adding New Utilities

Create in `src/utils/`:

```javascript
// src/utils/yourutil.js
export function yourUtilityFunction(param) {
  try {
    // Your logic
    return result;
  } catch (error) {
    console.error("[YourUtil] Error:", error);
    return null;
  }
}
```

## 🧪 Testing

### Before Submitting

Test your changes:

1. **Startup**: Bot starts without errors
2. **Commands**: All commands work as expected
3. **Error Cases**: Test with invalid inputs
4. **Edge Cases**: Test boundary conditions
5. **Cleanup**: Resources are properly cleaned up

### Manual Testing Checklist

- [ ] Bot connects successfully
- [ ] Commands register properly
- [ ] New feature works as intended
- [ ] Existing features still work
- [ ] Error messages are clear
- [ ] Logs are informative
- [ ] No memory leaks (intervals cleaned up)
- [ ] Graceful shutdown works
- [ ] Works in multiple guilds

## 📋 Pull Request Process

### Before Submitting

1. **Test thoroughly** - Ensure all features work
2. **Check console** - No errors or warnings
3. **Review changes** - Remove debug code
4. **Update docs** - Update README if needed
5. **Follow style** - Match existing code style

### PR Guidelines

- **Title**: Clear, descriptive title
- **Description**: Explain what and why
- **Changes**: List main changes
- **Testing**: Describe how you tested
- **Issues**: Reference related issues

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Changes Made
- Change 1
- Change 2

## Testing
How was this tested?

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Changes tested thoroughly
- [ ] No console errors
- [ ] Documentation updated
```

## 🐛 Bug Reports

### Creating a Good Bug Report

Include:

1. **Description**: Clear description of the bug
2. **Steps to Reproduce**: Numbered steps
3. **Expected Behavior**: What should happen
4. **Actual Behavior**: What actually happens
5. **Environment**: Node version, OS, etc.
6. **Console Logs**: Relevant error messages
7. **Screenshots**: If applicable

### Bug Report Template

```markdown
**Describe the Bug**
A clear description

**To Reproduce**
1. Go to '...'
2. Click on '....'
3. See error

**Expected Behavior**
What you expected

**Actual Behavior**
What actually happened

**Console Output**
```
Paste console logs here
```

**Environment**
- Node.js version:
- OS:
- Bot version:

**Additional Context**
Any other info
```

## 💡 Feature Requests

### Good Feature Requests Include

- **Use Case**: Why is this needed?
- **Description**: What should it do?
- **Examples**: How would it work?
- **Alternatives**: Other options considered?

## 🔍 Code Review

### What We Look For

- ✅ Proper error handling
- ✅ Consistent code style
- ✅ Clear variable names
- ✅ Helpful comments
- ✅ No hardcoded values
- ✅ Efficient algorithms
- ✅ Security considerations

### Common Issues

- ❌ Missing error handling
- ❌ Inconsistent naming
- ❌ No input validation
- ❌ Hardcoded credentials
- ❌ Memory leaks (intervals)
- ❌ Missing null checks
- ❌ Poor error messages

## 📚 Resources

### Documentation

- [Discord.js Guide](https://discordjs.guide/)
- [Discord.js Docs](https://discord.js.org/)
- [Lavalink Docs](https://lavalink.dev/)
- [Node.js Docs](https://nodejs.org/docs/)

### Tools

- [ESLint](https://eslint.org/) - Linting
- [Prettier](https://prettier.io/) - Formatting
- [nodemon](https://nodemon.io/) - Auto-reload

## ⚖️ License

By contributing, you agree that your contributions will be licensed under the MIT License.

## 🤝 Code of Conduct

### Our Standards

- Be respectful and inclusive
- Accept constructive criticism
- Focus on what's best for the project
- Show empathy towards others

### Unacceptable Behavior

- Harassment or discrimination
- Trolling or insulting comments
- Publishing private information
- Unprofessional conduct

## 💬 Questions?

Feel free to open an issue for:
- Questions about the code
- Clarification on features
- Help with development
- General discussions

---

Thank you for contributing to MyMusic! 🎵
