import { runStandalone } from '../../common/cli/run-standalone';
import { readSecret } from '../../common/cli/read-secret';
import { UsersService } from '../users.service';
import { UsersCliModule } from './users-cli.module';

const USAGE = 'Uso: npm run user:reset-password -w apps/api -- <usuario>';

void runStandalone(UsersCliModule, 'Restablecer contraseña', async (context) => {
  const username = process.argv[2];
  if (!username) {
    throw new Error(USAGE);
  }
  const password = await readNewPassword();
  await context.get(UsersService).resetPassword(username, password);
  process.stdout.write(`Contraseña actualizada para ${username}\n`);
});

async function readNewPassword(): Promise<string> {
  const password = await readSecret('Nueva contraseña: ');
  if (process.stdin.isTTY && (await readSecret('Repita la contraseña: ')) !== password) {
    throw new Error('Las contraseñas no coinciden');
  }
  return password;
}
