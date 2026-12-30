import { cmd } from '../git';

export async function readHeadCommitterDate(): Promise<string> {
    return (await cmd([], 'log', '-1', '--no-show-signature', '--format=%cI', 'HEAD')).trim();
}
