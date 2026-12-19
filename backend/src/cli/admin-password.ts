import { hashPassword } from '../platform/auth/password.js';

/**
 * Owner password hash generator.
 *
 * Run from the backend directory:  npm run admin:password
 * The generated scrypt hash is the ONLY thing written to stdout, so it can be
 * captured safely. Prompts and errors go to stderr. This command never edits
 * .env or any credential store.
 */
const MIN_LENGTH = 15;

function writePrompt(text: string): void {
  process.stderr.write(text);
}

/** Hidden terminal input (raw mode). Works in PowerShell/cmd and Git Bash ttys. */
function readHidden(label: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    writePrompt(label);
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.setEncoding('utf8');

    let value = '';
    let inEscapeSequence = false;

    const cleanup = () => {
      stdin.off('data', onData);
      if (stdin.isTTY) stdin.setRawMode(false);
      stdin.pause();
    };

    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === '\r' || char === '\n') {
          cleanup();
          process.stderr.write('\n');
          resolve(value);
          return;
        }
        if (char === '\u0003' || char === '\u0004') {
          cleanup();
          process.stderr.write('\n');
          reject(new Error('Cancelled.'));
          return;
        }
        if (char === '\u007f' || char === '\b') {
          value = value.slice(0, -1);
          continue;
        }
        if (inEscapeSequence) {
          if (/[A-Za-z~]/.test(char)) inEscapeSequence = false;
          continue;
        }
        if (char === '\u001b') {
          inEscapeSequence = true;
          continue;
        }
        if (char >= ' ') value += char;
      }
    };

    stdin.on('data', onData);
  });
}

/** Non-interactive fallback: two lines from piped stdin (for automation). */
async function readPipedLines(): Promise<string[]> {
  let data = '';
  for await (const chunk of process.stdin) {
    data += chunk.toString();
  }
  return data.split(/\r?\n/);
}

async function main(): Promise<void> {
  let password: string;
  let confirmation: string;

  if (process.stdin.isTTY) {
    password = await readHidden('Password: ');
    confirmation = await readHidden('Confirm password: ');
  } else {
    const lines = await readPipedLines();
    password = lines[0] ?? '';
    confirmation = lines[1] ?? '';
  }

  if (password.length < MIN_LENGTH) {
    process.stderr.write(
      `Password must be at least ${MIN_LENGTH} characters.\n`
    );
    process.exitCode = 1;
    return;
  }

  if (password !== confirmation) {
    process.stderr.write('Passwords do not match.\n');
    process.exitCode = 1;
    return;
  }

  const hash = await hashPassword(password);
  process.stdout.write(`${hash}\n`);
}

main().catch((error: unknown) => {
  process.stderr.write(
    `${error instanceof Error ? error.message : 'Failed to hash password.'}\n`
  );
  process.exitCode = 1;
});
