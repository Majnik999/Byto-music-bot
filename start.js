import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Starting Discord Music Bot...\n');

const bot = spawn('node', [join(__dirname, 'src', 'index.js')], {
  stdio: 'inherit',
  shell: true
});

bot.on('error', (error) => {
  console.error('❌ Failed to start bot:', error);
  process.exit(1);
});

bot.on('exit', (code) => {
  if (code !== 0) {
    console.log(`\n⚠️ Bot exited with code ${code}`);
  }
  process.exit(code);
});

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down bot...');
  bot.kill('SIGINT');
});
