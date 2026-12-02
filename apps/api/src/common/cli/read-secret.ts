const ENTER_KEYS = new Set(['\r', '\n']);
const CTRL_C = '\u0003';
const BACKSPACE_KEYS = new Set(['\u007f', '\b']);
const LINE_BREAK = /\r?\n/;

export async function readSecret(question: string): Promise<string> {
  return process.stdin.isTTY ? promptHidden(question) : readFirstLineFromPipe();
}

function promptHidden(question: string): Promise<string> {
  const { stdin, stdout } = process;
  stdout.write(question);
  stdin.setRawMode(true);
  stdin.setEncoding('utf8');
  stdin.resume();
  return new Promise((resolve, reject) => {
    let secret = '';
    const finish = (): void => {
      stdin.off('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write('\n');
    };
    const onData = (chunk: string): void => {
      for (const key of chunk) {
        if (ENTER_KEYS.has(key)) {
          finish();
          resolve(secret);
          return;
        }
        if (key === CTRL_C) {
          finish();
          reject(new Error('Operación cancelada'));
          return;
        }
        secret = BACKSPACE_KEYS.has(key) ? secret.slice(0, -1) : secret + key;
      }
    };
    stdin.on('data', onData);
  });
}

async function readFirstLineFromPipe(): Promise<string> {
  let content = '';
  for await (const chunk of process.stdin) {
    content += String(chunk);
  }
  return content.split(LINE_BREAK)[0] ?? '';
}
