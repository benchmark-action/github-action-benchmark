import { getExecOutput } from '@actions/exec';

// `git log --format=%P` shows no parents at a shallow clone's boundary; the raw commit object still lists them.
// `silent` keeps the commit message out of the step log, where a line starting with `::` would run as a workflow command.
export async function readHeadParents(): Promise<string[]> {
    const { stdout } = await getExecOutput('git', ['cat-file', '-p', 'HEAD'], { silent: true });
    const headers = stdout.slice(0, stdout.indexOf('\n\n'));
    return headers
        .split('\n')
        .filter((line) => line.startsWith('parent '))
        .map((line) => line.slice('parent '.length));
}
