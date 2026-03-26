import { cmd } from '../git';

export async function readHeadCommitterDate(): Promise<string> {
    return (await cmd([], 'log', '-1', '--format=%cI', 'HEAD')).trim();
}
