import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

const services = [
  { name: 'backend', cwd: path.join(rootDir, 'backend'), args: ['run', 'dev'], color: '\x1b[36m' },
  { name: 'admin', cwd: path.join(rootDir, 'admin'), args: ['run', 'dev'], color: '\x1b[35m' },
  { name: 'frontend', cwd: path.join(rootDir, 'frontend'), args: ['run', 'dev'], color: '\x1b[32m' },
];

const resetColor = '\x1b[0m';
const children = [];
let shuttingDown = false;

function prefixOutput(stream, label, color, target) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.trim()) {
        target.write(`${color}[${label}]${resetColor} ${line}\n`);
      }
    }
  });
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  }

  setTimeout(() => {
    process.exit(exitCode);
  }, 400).unref();
}

console.log('\x1b[1mStarting Atish Renewables Unified Development Environment...\x1b[0m');
console.log('• Main App:    http://localhost:5173');
console.log('• Admin Panel: http://localhost:5173/admin');
console.log('• API Proxy:   http://localhost:5173/api -> http://localhost:5000/api\n');

for (const svc of services) {
  const child = isWindows
    ? spawn('cmd.exe', ['/d', '/s', '/c', `npm ${svc.args.join(' ')}`], {
        cwd: svc.cwd,
        env: { ...process.env, FORCE_COLOR: '1' },
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    : spawn(npmCmd, svc.args, {
        cwd: svc.cwd,
        env: { ...process.env, FORCE_COLOR: '1' },
        stdio: ['ignore', 'pipe', 'pipe'],
      });

  prefixOutput(child.stdout, svc.name, svc.color, process.stdout);
  prefixOutput(child.stderr, svc.name, svc.color, process.stderr);

  child.on('exit', (code) => {
    if (!shuttingDown && code !== 0 && code !== null) {
      console.error(`${svc.color}[${svc.name}]${resetColor} exited with code ${code}. Stopping services.`);
      shutdown(code);
    }
  });

  children.push(child);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
