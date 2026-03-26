import { strict as A } from 'assert';
import * as vm from 'vm';
import * as cheerio from 'cheerio';
import { Parser as JsParser } from 'acorn';
import { DEFAULT_INDEX_HTML } from '../src/default_index_html';

describe('DEFAULT_INDEX_HTML', function () {
    it('is valid HTML and its script is valid as JavaScript', function () {
        // Verify HTML syntax
        const q = cheerio.load(DEFAULT_INDEX_HTML);
        const s = q('#main-script');
        A.ok(s);
        const src = s.html();
        A.ok(src);

        // Verify JavaScript syntax. It raises an error if invalid
        JsParser.parse(src as string);
    });

    describe('chart of data with and without a benchmarked commit', function () {
        const triggeringId = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
        const benchmarkedId = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
        const url = `https://github.com/user/repo/commit/${triggeringId}`;

        function renderChart() {
            const entry = {
                commit: {
                    id: triggeringId,
                    url,
                    message: 'add output.json',
                    timestamp: 'dummy',
                    committer: { username: 'user' },
                },
                date: 0,
                tool: 'pytest',
                benches: [{ name: 'bench', value: 1, unit: 'iter/sec' }],
            };
            const element = () => ({ appendChild: jest.fn() });
            const Chart = jest.fn();
            const open = jest.fn();
            vm.runInNewContext(cheerio.load(DEFAULT_INDEX_HTML)('#main-script').html() as string, {
                window: {
                    BENCHMARK_DATA: {
                        lastUpdate: 0,
                        repoUrl: '',
                        entries: { Benchmark: [entry, { ...entry, benchmarkCommit: { id: benchmarkedId } }] },
                    },
                    open,
                },
                document: { getElementById: element, createElement: element },
                Chart,
            });
            return { chart: Chart.mock.calls[0][1], open };
        }

        // Chart.js also uses the label as the title of the tooltip
        it('labels each result with the benchmarked commit and falls back to the triggering one', function () {
            A.deepEqual([...renderChart().chart.data.labels], ['aaaaaaa', 'bbbbbbb']);
        });

        it('links to the triggering commit', function () {
            const { chart, open } = renderChart();
            chart.options.onClick(undefined, [{ _index: 1 }]);
            expect(open).toHaveBeenCalledWith(url, '_blank');
        });
    });

    describe('tooltip', function () {
        function renderTooltipTitle(timestamp?: string) {
            const entry = {
                commit: {
                    id: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
                    url: '',
                    message: 'add output.json',
                    timestamp,
                    committer: { username: 'user' },
                },
                date: 0,
                tool: 'pytest',
                benches: [{ name: 'bench', value: 1, unit: 'iter/sec' }],
            };
            const element = () => ({ appendChild: jest.fn() });
            const Chart = jest.fn();
            vm.runInNewContext(cheerio.load(DEFAULT_INDEX_HTML)('#main-script').html() as string, {
                window: { BENCHMARK_DATA: { lastUpdate: 0, repoUrl: '', entries: { Benchmark: [entry] } } },
                document: { getElementById: element, createElement: element },
                Chart,
            });
            return Chart.mock.calls[0][1].options.tooltips.callbacks.afterTitle([{ index: 0 }]);
        }

        it('shows the commit date before the committer', function () {
            A.equal(
                renderTooltipTitle('2024-01-15T10:30:00Z'),
                '\nadd output.json\n\n2024-01-15T10:30:00Z committed by @user\n',
            );
        });

        it('shows only the committer when the commit has no date', function () {
            A.equal(renderTooltipTitle(undefined), '\nadd output.json\n\ncommitted by @user\n');
        });
    });
});
