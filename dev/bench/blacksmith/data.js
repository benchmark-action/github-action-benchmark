window.BENCHMARK_DATA = {
  "lastUpdate": 1798664409622,
  "repoUrl": "https://github.com/benchmark-action/github-action-benchmark",
  "entries": {
    "Rust Benchmark (Blacksmith)": [
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b",
          "message": "ci: add a Blacksmith series to the benchmark example workflows (#392)\n\nRuns the benchmark example workflows on Blacksmith as well, stored as a\nseparate series, so run-to-run stability can be compared with the\nGitHub-hosted runners.\n\n**What runs where**\n\n- The existing jobs stay on `ubuntu-latest` with the same check names,\nseries names, data paths and alert settings.\n- Each example workflow gets a second job on\n`blacksmith-2vcpu-ubuntu-2404`, a fixed size. Unit tests, lint and the\nrest of CI are unchanged.\n- The Blacksmith jobs run on pushes to master only, never on pull\nrequests.\n\n**Separate series**\n\n- Series names get a ` (Blacksmith)` suffix, and the data goes to\n`dev/bench/blacksmith` on the same `gh-pages` branches, including the\nseparate results repository.\n- The examples that use a cache instead of `gh-pages` get their own\ncache key and path.\n- Alerts stay on the GitHub series only.\n\n**Trade-offs and risks**\n\n- **Prerequisite:** the Blacksmith GitHub app must be installed on the\n`benchmark-action` org with access to this repository. Otherwise these\njobs queue forever.\n- The Blacksmith job waits for the GitHub job, so the two do not race to\npush `gh-pages`. It still runs if the GitHub job fails, because skipping\nit after a noisy GitHub run would bias the comparison. Different\nworkflows can still collide, as they do today, and rely on the action's\npush retry.\n- Both series grow only when master moves, so it takes a number of\nmerges before the variation numbers mean much.\n- The cache-based examples use a fixed cache key, so their stored data\ndoes not grow after the first save. The stability comparison comes from\nthe `gh-pages` series.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136793&installation_model_id=459970&pr_number=392&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F392&variant=prove_it_works&signature=463e8b3a958ea0971bda236938b735819c72ba04ee40298374c18dafb9b5fc80\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/392?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T13:42:58+01:00",
          "tree_id": "1c81c6e1cb1726716c23c256c9b5cbd131ecf020",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b"
        },
        "date": 1798548238382,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 109.2,
            "range": "± 17.54",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 12937.08,
            "range": "± 705.68",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "08bae515c70f59db6213a534f030c63964540d6b",
          "message": "feat(config): add benchmark-commit input (#391)\n\n### Description\n\n**What changes for users**\n\n- New optional input `benchmark-commit`: the id of the commit that was\nbenchmarked, for when that is not the commit that triggered the\nworkflow. It works with every tool. Without it, nothing changes.\n- The id is stored in the benchmark data as `benchmarkCommit: { id }`,\nnext to `commit`.\n- The chart shows this id on the x-axis and as the tooltip title.\n- The previous result to compare with is the last one with a different\nbenchmarked commit. Results without `benchmarkCommit`, including all\nexisting data, use `commit`.\n- A value that is not 7 to 40 hexadecimal characters fails the run with\na clear error.\n\n```yaml\n- name: Read the benchmarked commit\n  id: benchmarked\n  run: echo \"commit=$(jq -r .commit_info.id output.json)\" >> \"$GITHUB_OUTPUT\"\n- name: Store benchmark result\n  uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    benchmark-commit: ${{ steps.benchmarked.outputs.commit }}\n```\n\n**Why**\n\nIn #227 the benchmarks run in a closed repository, which pushes\n`output.json` to a public one where this action runs. The action stored\nthe commit that added the file. `ref` cannot fix that: a push event\nignores it, and on `workflow_dispatch` it is looked up in the public\nrepository, where the benchmarked commit does not exist.\n\n**Decisions and trade-offs**\n\n- `commit` keeps its meaning, the triggering commit. Commit comments and\nchart links need a commit that exists in this repository.\n- An explicit input instead of reading the id from the pytest output: it\nworks for every tool, and stored ids do not change for existing pytest\nusers.\n- Comments and the job summary are unchanged, so their tables still show\nthe triggering commits. Two benchmarked commits stored from the same\ntriggering commit therefore show the same id in both columns.\n- The chart tooltip still shows the message, time and committer of the\ntriggering commit, because only the id of the benchmarked commit is\nknown.\n- Ids are compared exactly, apart from upper and lower case. A short and\na full id of the same commit count as different commits; the README says\nto always use the same length.\n\n**Worth checking**\n\n- The action never overwrites an existing `index.html`, so current users\nsee the new chart label only after deleting that file or changing their\nown version. The README explains this.\n- The condition in `addBenchmarkEntry.ts`, which decides which result\nalerts and comments compare with.\n\nPart of #227\nRelated: #93\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136488&installation_model_id=459970&pr_number=391&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F391&variant=show_it_working&signature=c73ca99637883be93c341a3a89c518ac1fa718fbbf199e56d77f4d82323706ff\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/391?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T14:01:59+01:00",
          "tree_id": "e2538bd4899a030d5b9159629d4d10a8af4f9f58",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/08bae515c70f59db6213a534f030c63964540d6b"
        },
        "date": 1798549380421,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 91.16,
            "range": "± 9.87",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 12289.31,
            "range": "± 2660.13",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9188647ed74a2eb38233039b1b0191ddab0ba58d",
          "message": "chore(deps-dev): bump @babel/core from 7.23.9 to 7.29.7 (#369)\n\nBumps\n[@babel/core](https://github.com/babel/babel/tree/HEAD/packages/babel-core)\nfrom 7.23.9 to 7.29.7.\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/babel/babel/releases\">@​babel/core's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v7.29.7 (2026-05-25)</h2>\n<p>Re-release all packages with npm provenance attestations</p>\n<h2>v7.29.6 (2026-05-25)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18014\">#18014</a>\nCatchup source map position in preserveFormat (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18001\">#18001</a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>, <code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17998\">#17998</a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a href=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 3</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n<li>Mateusz Burzyński (<a\nhref=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n<li>Nicolò Ribaudo (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n<h2>v7.29.5 (2026-05-05)</h2>\n<h4>:house:  Internal</h4>\n<ul>\n<li><code>babel-preset-env</code>\n<ul>\n<li>Update <code>@babel/*</code> dependencies</li>\n</ul>\n</li>\n</ul>\n<h2>v7.29.4 (2026-05-05)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-plugin-transform-modules-systemjs</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17974\">#17974</a>\n[7.x backport]fix(systemjs): improve module string name support (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 1</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n<h2>v7.29.3 (2026-04-30)</h2>\n<h4>:eyeglasses: Spec Compliance</h4>\n<ul>\n<li><code>babel-parser</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17923\">#17923</a>\nSupport flow extends bound (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-helper-create-class-features-plugin</code>,\n<code>babel-plugin-proposal-decorators</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17931\">#17931</a>\nfix(decorators): replace super within all removed static elements (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-register</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17915\">#17915</a> Fix\nthread synchronization issues in <code>@babel/register</code> (<a\nhref=\"https://github.com/liuxingbaoyu\"><code>@​liuxingbaoyu</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-compat-data</code>,\n<code>babel-plugin-bugfix-safari-rest-destructuring-rhs-array</code>,\n<code>babel-preset-env</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17788\">#17788</a> Add\nbugfix plugin for Safari array rest destructuring bug (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:nail_care: Polish</h4>\n<ul>\n<li><code>babel-parser</code></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/babel/babel/commit/4fba7541180bf5f58256d8e358b544e3831ad090\"><code>4fba754</code></a>\nv7.29.7</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/04ea6b27fdac8f40c3481aec2080ac9678779509\"><code>04ea6b2</code></a>\nv7.29.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99f498a9b9fa0b900d603fbe8f6601bb3b9e42bb\"><code>99f498a</code></a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/18001\">#18001</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/feba0a3654c596bd369d1ef1231f5d56666d56dc\"><code>feba0a3</code></a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17998\">#17998</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/aa8394e454337d118ac3d40bfa3ee1a3cb3f3ed2\"><code>aa8394e</code></a>\nv7.29.0</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/ad0d03f0c92404a60ec6b1c12f15febd38e2397a\"><code>ad0d03f</code></a>\n[7.x backport] feat: Allow specifying startLine in code frame (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17739\">#17739</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/d7f400889567ae18ef9ac41b024b5120f6060e17\"><code>d7f4008</code></a>\nv7.28.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/e130225028e93e106135586f344cfa44c4aac847\"><code>e130225</code></a>\nPolish(standalone): improve message on invalid preset/plugin (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17606\">#17606</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99dcba5e71de3bd81ce14077cfa5b6df58e9b177\"><code>99dcba5</code></a>\nchore: enable some ts-eslint rules (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17592\">#17592</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/c92c4919771105140015167f25f7bacac77c90d9\"><code>c92c491</code></a>\nImprove Unicode handling in code-frame tokenizer (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17589\">#17589</a>)</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/babel/babel/commits/v7.29.7/packages/babel-core\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for <code>@​babel/core</code> since your current version.</p>\n</details>\n<br />\n\n\n[![Dependabot compatibility\nscore](https://dependabot-badges.githubapp.com/badges/compatibility_score?dependency-name=@babel/core&package-manager=npm_and_yarn&previous-version=7.23.9&new-version=7.29.7)](https://docs.github.com/en/github/managing-security-vulnerabilities/about-dependabot-security-updates#about-compatibility-scores)\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:41:35+01:00",
          "tree_id": "7d9b3beb4b7efa8b785dfdfaf77a13c5ebafb567",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/9188647ed74a2eb38233039b1b0191ddab0ba58d"
        },
        "date": 1798551791806,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 95.69,
            "range": "± 16.59",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 13176.24,
            "range": "± 4040.9",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c679a8149489e87a4a23303529a90c8548c4efcb",
          "message": "chore(deps): bump esbuild and tsx (#356)\n\nBumps [esbuild](https://github.com/evanw/esbuild) to 0.28.1 and updates\nancestor dependency [tsx](https://github.com/privatenumber/tsx). These\ndependencies need to be updated together.\n\nUpdates `esbuild` from 0.27.7 to 0.28.1\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/releases\">esbuild's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();</p>\n<p></code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Changelog</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/blob/main/CHANGELOG.md\">esbuild's\nchangelog</a>.</em></p>\n<blockquote>\n<h2>0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();<br />\n</code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/bb9db84c02433fbe37b3509f53f9f3e3cc48725e\"><code>bb9db84</code></a>\npublish 0.28.1 to npm</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/9ff053e53b8eeb990f59355dbea365277ac45ee2\"><code>9ff053e</code></a>\nsecurity: add integrity checks to the Deno API</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/0a9bf2135b67c7e28989a5ba19f0f000805a5ab5\"><code>0a9bf21</code></a>\nenforce non-negative size in gzip parser</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/e2a1a7132058ee067fe736eac15f695861b8654e\"><code>e2a1a71</code></a>\nsecurity: forbid <code>\\\\</code> in local dev server requests</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/83a2cbfc35809f4fd5152da59572d7bed7739d78\"><code>83a2cbf</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>:\ndon't inline <code>using</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/308ad745d824c77bc607603451b257d0f2fd9a38\"><code>308ad74</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4471\">#4471</a>:\nrenaming of nested <code>var</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/f013f5f99a015bce92ec48d49181d4ad3177b29b\"><code>f013f5f</code></a>\nfix some typos</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/aafd6e48b1088336a5f5a17e930be7e840d43d8c\"><code>aafd6e4</code></a>\nchore: fix some minor issues in comments (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4462\">#4462</a>)</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/15300c30b5e22f7cfcbed850c246d35095658386\"><code>15300c3</code></a>\nfollow up: cjs evaluation fixes</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/1bda0c31d7697c0af44b3ab39b81e599e559a395\"><code>1bda0c3</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4467\">#4467</a>:\nesm evaluation fixes</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/evanw/esbuild/compare/v0.27.7...v0.28.1\">compare\nview</a></li>\n</ul>\n</details>\n<br />\n\nUpdates `tsx` from 4.21.0 to 4.22.4\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/privatenumber/tsx/releases\">tsx's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v4.22.4</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.3...v4.22.4\">4.22.4</a>\n(2026-05-31)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\">1ce8463</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.4\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.3</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.2...v4.22.3\">4.22.3</a>\n(2026-05-19)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>decode typed loader source (<a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\">dce02fc</a>)</li>\n<li>preserve entrypoint with TypeScript preload hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\">68f72f3</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.3\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.2</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.1...v4.22.2\">4.22.2</a>\n(2026-05-18)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>preserve CJS JSON require in ESM hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\">35b700b</a>)</li>\n<li>preserve named exports from CommonJS TypeScript (<a\nhref=\"https://github.com/privatenumber/tsx/commit/11de737dae1fb9dae28db3716df5b1a7e1a6a089\">11de737</a>)</li>\n<li>support module.exports require(esm) interop (<a\nhref=\"https://github.com/privatenumber/tsx/commit/cf8f19918e4e0a0dc5ee5c52d8cc15e5e22d7c49\">cf8f199</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.2\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.1</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.0...v4.22.1\">4.22.1</a>\n(2026-05-17)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve tsconfig path aliases containing a colon (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/780\">#780</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/6979f28810829dc79ec9baf406e162a18b65ab4b\">6979f28</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.1\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\"><code>1ce8463</code></a>\nfix: resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\"><code>dce02fc</code></a>\nfix: decode typed loader source</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\"><code>68f72f3</code></a>\nfix: preserve entrypoint with TypeScript preload hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/69455cfefbfe71100a3c58d3ce7cea42445d9113\"><code>69455cf</code></a>\ntest: cover package exports for ambiguous ESM reexports</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\"><code>35b700b</code></a>\nfix: preserve CJS JSON require in ESM hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/ef807dba6832260fb4cafd78d81f5469a733966b\"><code>ef807db</code></a>\nchore: update testing dependencies</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/3917090d4f61863ea6ea16e4a9a3722a112cc3f7\"><code>3917090</code></a>\ntest: document compatibility test taxonomy</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/de8113ffa8edbcd4e05fa218324c3e8c2a4afdbe\"><code>de8113f</code></a>\nrefactor: centralize Node capability facts</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/c1f62db45ada60b24ceb3dfdf7f64173d9a15396\"><code>c1f62db</code></a>\ntest: consolidate tsconfig path edge coverage</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/4e08174ec10276ac71c9a69eb28426ad702d0c76\"><code>4e08174</code></a>\ntest: consolidate loader hook coverage</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.21.0...v4.22.4\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for tsx since your current version.</p>\n</details>\n<br />\n\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:49:48+01:00",
          "tree_id": "27ba489d0b921fc96b665b73acb20e8e85fa6a1d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c679a8149489e87a4a23303529a90c8548c4efcb"
        },
        "date": 1798552255999,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 111.79,
            "range": "± 20.98",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 13795.38,
            "range": "± 2022.34",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ffb619ef3cc67b7f01fd607a991f1888c309def",
          "message": "chore(deps): bump zod, markdown-it, brace-expansion, cross-spawn and js-yaml (#397)",
          "timestamp": "2026-12-29T15:02:29+01:00",
          "tree_id": "c0c351914e5e6dd1257d382c9484e062d028f517",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/8ffb619ef3cc67b7f01fd607a991f1888c309def"
        },
        "date": 1798553009452,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 94.73,
            "range": "± 10.55",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 12136.94,
            "range": "± 1136.74",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d1a33ab636bc83327385b54237d23a68297beead",
          "message": "feat(config): add tool-options.pytest.use-commit-info (#393)\n\n### Description\n\n**What changes for users**\n\nNew opt-in option `use-commit-info` for the `pytest` tool, off by\ndefault. pytest-benchmark writes the id of the current commit and the\ntime the benchmarks ran to its JSON output. With the option on, the\naction stores:\n\n- `commit_info.id` as the benchmarked commit, so no extra step is needed\nto read it and pass it to `benchmark-commit`\n- `datetime` as the `date` of the result, instead of the time the action\nran\n\n```yaml\n- uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    tool-options: |\n      pytest:\n        use-commit-info: true\n```\n\n**Which commit is used**\n\n1. The `benchmark-commit` input, when it is set.\n2. `commit_info.id` from the pytest output, when the option is on and\nthe id is a full commit id of 40 hexadecimal characters.\n3. Otherwise no benchmarked commit is stored, as today.\n\n**Which date is used**\n\n1. `datetime` from the pytest output, when the option is on and the\nvalue is a full, valid timestamp. This also applies when\n`benchmark-commit` is set.\n2. Otherwise the time the action runs, as today.\n\nA `datetime` without a timezone is read as UTC, because older\npytest-benchmark versions write UTC without saying so.\n\n**What stays on the triggering commit**\n\nCommit comments, the job summary, chart links, and the message, time and\ncommitter in the chart tooltip. Only the id is read from `commit_info`,\nnot its commit times.\n\n**Trade-offs and risks**\n\n- **Do not enable it when the benchmarks run in a different repository\nor submodule from the code being tested.** `commit_info` then describes\nthe repository of the benchmarks, so every result gets the same commit\nuntil that repository changes. Results with the same commit are not\ncompared with each other, so comparisons and alerts silently stop. The\nREADME warns about this, and it is why the option is off by default.\n- An id that cannot be used, such as `unversioned`, `unknown` or a short\nid, is ignored without an error or a log message. An invalid\n`benchmark-commit` input still fails the run: that value was given on\npurpose, while pytest-benchmark writes these placeholders itself when it\nfinds no repository.\n- A missing or invalid `datetime` also falls back without an error or a\nlog message.\n- Results stay in the order in which they are stored. Storing an older\npytest output later gives it an earlier `date` than the result before\nit, but does not move it in the chart or change which result it is\ncompared with.\n\nCloses #227\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?claim=Prove+that+a+short+or+placeholder+commit+id+is+ignored&expires=1801138345&installation_model_id=459970&pr_number=393&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F393&variant=claim&signature=6361093010697e53188e91ff6d6fb26548e26f600c11048199d6dfd00d38d8ed\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/light.svg\"><img\nalt=\"Prove that a short or placeholder commit id is ignored\"\nsrc=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"\nwidth=\"380\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/393?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T15:16:05+01:00",
          "tree_id": "0d62db2ebaeef520ec418c0b5d653eff85b1bba8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d1a33ab636bc83327385b54237d23a68297beead"
        },
        "date": 1798553832015,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 105.28,
            "range": "± 10.4",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 13639.02,
            "range": "± 1895.98",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d99160e9d42d6cf8542c12634580f75f473f38f5",
          "message": "chore(deps): bump @actions/github to 8.0.1 (#398)\n\n## Change\n\nBumps `@actions/github` from 5.1.1 to 8.0.1. This is a **runtime**\ndependency: `scripts/prepare-release.sh` ships production `node_modules`\non the release branch, so this changes what the action runs.\n\nReplaces #345, #341 and #340.\n\n## Why 8 and not 9\n\n`@actions/github` 9.x is ESM-only. This repo compiles to CommonJS, and\n`require('@actions/github')` on 9.x fails with\n`ERR_PACKAGE_PATH_NOT_EXPORTED`. 8.0.1 still ships a CommonJS entry. It\npulls in the ESM-only `@octokit/*` v7+ packages, and Node 24 (`using:\nnode24`) loads those through `require()` without problems.\n\nThis also clears the 6 moderate `@octokit/*` ReDoS advisories, so `npm\naudit --omit=dev` now reports 0 vulnerabilities.\n\n## Jest change\n\nJest's module loader cannot `require()` ESM, so any suite that loads the\nreal `@actions/github` broke. Today that is\n`test/extractGoResult.spec.ts`: it imports `src/extract.ts`, and\n`src/extract.ts` imports `@actions/github`. The other suites mock the\nmodule.\n\n`jest.config.js` now transforms only the ESM-only packages in that\ndependency chain (`@octokit/*`, `before-after-hook`,\n`universal-user-agent`, `json-with-bigint`, `content-type`) with\n`babel-jest` and `@babel/plugin-transform-modules-commonjs`. This adds\none devDependency, on 7.x to match the `@babel/core` 7 that Jest 29\nships with. TypeScript still goes through ts-jest with full\ntype-checking. The config moves from the deprecated `globals['ts-jest']`\nto the `transform` form.\n\nWhy not the alternatives:\n- **A second ts-jest entry for `.js`:** ts-jest caches one config per\nJest config, so a second entry silently reuses the first one's options.\n- **`isolatedModules` on the single ts-jest entry:** it works, but it\nwould turn off type-checking for every spec.\n- **Moving `extractGoResult` out of `extract.ts` to avoid the import:**\nit would only fix the one spec, and the next suite that loads the real\nmodule would break the same way.\n\nTrade-off: if a future `@actions/github` release adds a new ESM-only\ntransitive package, the list needs that package added. The failure is\nloud: \"Cannot use import statement outside a module\", naming the\npackage.\n\n## Source changes\n\nNone. `src/` compiles against the 8.x types unchanged.\n\n## Runtime checks (no network, dummy token)\n\nThese were run against the built `dist`, once with the full dev tree and\nonce with a fresh `npm ci --omit=dev` copy, which mirrors what is\nreleased:\n- `getOctokit('dummy').rest.repos.getCommit`,\n`repos.createCommitComment`, `pulls.listReviews`, `pulls.createReview`\nand `pulls.updateReview` are all functions.\n- Every built module that imports `@actions/github` loads through\n`require()`. These are `extract`, `write`, `git`,\n`comment/leavePRComment`, `comment/leaveCommitComment` and\n`comment/findExistingPRReviewId`.\n- With a stubbed `request` hook, `repos.getCommit` and\n`pulls.createReview` resolve to the expected routes. This exercises the\nrequest pipeline without sending anything.\n- `node dist/src/index.js` with no inputs gets past module loading and\nfails on input validation, as expected.\n\nCI's example jobs use a real token, and they exercise the commit comment\nand PR review calls end to end.",
          "timestamp": "2026-12-29T15:33:19+01:00",
          "tree_id": "29e0eef433a0f4a110dcbe2ae7d153bb9177b2d7",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d99160e9d42d6cf8542c12634580f75f473f38f5"
        },
        "date": 1798554878169,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 101.05,
            "range": "± 10.02",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 13079.19,
            "range": "± 1604.4",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "moymoymox@gmail.com",
            "name": "Motoyuki Kimura",
            "username": "mox692"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ca7b1be96b34235866a2c9626e6d6b6279222aef",
          "message": "chore: update `gh-pages-branch` description (#313)\n\nBased on other examples in the README, this doesn't seem to be a\nrequired field.",
          "timestamp": "2026-12-29T15:41:51+01:00",
          "tree_id": "c221da3fcdd2a22ebe7702e0e918a296c3371c0e",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ca7b1be96b34235866a2c9626e6d6b6279222aef"
        },
        "date": 1798555408803,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 94.68,
            "range": "± 20.36",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 12089.02,
            "range": "± 1653.82",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "epompeii@protonmail.com",
            "name": "Everett Pompeii",
            "username": "epompeii"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd624f1228ba60e5525920052902c31eadd5483f",
          "message": "docs: add Bencher to Related actions (#237)\n\nHey `github-action-benchmark` team,\nThank you for creating and maintaining this GitHub Action! \nA couple of years ago, I needed to track performance in CI.\nUnfortunately, I was not able to use GitHub, and it needed to work\non-prem. So I had to roll my own solution. This eventually grew to be a\ntool called [Bencher](https://github.com/bencherdev/bencher).\n\nThe backend for Bencher is an open source API server with auth, so it\ncan handle a couple of things that this action cannot, like safely\nbenchmarking pull requests from forks, tracking multiple branches\nside-by-side, etc.\n\nIf you all would prefer to not merge this PR, I would totally\nunderstand. Thank you again for all the hard work.\nYou all's test files have been super helpful for building out the\nbenchmark harness adapters in Bencher.\nI have a shoutout to you all [at the bottom of this\nsection](https://bencher.dev/docs/reference/prior-art/#benchmark-tracking-tools)\nas a thank you!",
          "timestamp": "2026-12-29T15:45:07+01:00",
          "tree_id": "bfaebd47c6668bba39c348021df214484feb3256",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/fd624f1228ba60e5525920052902c31eadd5483f"
        },
        "date": 1798555560990,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 95.05,
            "range": "± 9.68",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 11818.46,
            "range": "± 1303.5",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e",
          "message": "fix: decide bigger-is-better from the result unit (#365) (#410)\n\n## Problem\n\nThe direction of the comparison was fixed per tool. JMH and Go were\nalways treated as smaller-is-better, so JMH Throughput mode (`ops/s`,\n`ops/ms`, …) and Go rate metrics (`MB/s`) were judged backwards: alerts\nfired when throughput improved and stayed silent when it dropped.\n\nThis happened in our own CI: run 50800225224 failed on the JMH example\nbecause throughput doubled (1969458551 → 4084543212 ops/s) and was\nreported as \"2.07x worse\".\n\n## Change\n\nThe direction now comes from each result's unit, for every tool. The\nlogic lives in `src/direction/`, and `getRatio` in `write.ts` calls\n`isBiggerBetter(tool, current.unit)`. `getRatio` is the only place that\nuses the direction: the alert check, the PR/commit comment ratio column\nand the job summary all go through it. The chart page does not use it.\n\nRule, applied to the unit after `canonicalizeUnit` (trimmed, lowercased,\n`µs`/`μs` → `us`):\n\n- **Rate**: `<anything>/<time>` → bigger is better. Examples: `ops/s`,\n`ops/us`, `iter/sec`, `MB/s`, `req/s`.\n- **Time**: `<time>` or `<time>/<anything>` → smaller is better.\nExamples: `ns`, `ms`, `ns/iter`, `ns/op`, `s/op`.\n- The time units are `s`, `sec`, `second(s)`, `ms`, `us`, `ns`, `min`,\n`h`.\n\n## Exceptions and fallback\n\n- `customBiggerIsBetter` and `customSmallerIsBetter` ignore the unit.\nThe user picked the direction explicitly.\n- Any other unit (`B/op`, `allocs/op`, `cycles/iter`, empty, Go's\ncombined multi-metric strings) falls back to the tool's previous\ndefault. Everything that is not a rate or a time behaves exactly as\nbefore.\n\nThe ratio uses the current result's unit. `normalizeBenchmarkResult` has\nalready converted that result to the previous unit when the two are\nconvertible, so both values share a unit. Unit normalization itself is\nunchanged.\n\n## Behaviour change users may notice\n\n- Alerts for JMH throughput benchmarks and Go rate metrics (`MB/s` etc.)\nflip to the correct direction. A drop now alerts, and an improvement no\nlonger does.\n- A `pytest` or `benchmarkjs` result with a time unit would now be\nsmaller-is-better. Their extractors emit rate units, so nothing should\nchange in practice.\n- Risk: a unit that looks like a rate but is not meant to be\nbigger-is-better would flip. The custom tools remain the escape hatch.\n\nThe README gets a short \"Which direction is worse\" subsection under\n`alert-threshold`.\n\nFixes #365. Supersedes #366 and #374. Thanks to @lixiaoyong01 (#366) and\n@Boulea7 (#374) for the reports and the first fixes, which shaped this\none.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214565&installation_model_id=459970&pr_number=410&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F410&variant=prove_it_works&signature=57d2e94724ee13a39e5dae7be75f6862ff7cf5f98d3c49e3756b19ccdf86b648\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/410?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:38:14+01:00",
          "tree_id": "90757010265f1a35474165203d6c9d0b441a369b",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e"
        },
        "date": 1798627148752,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 89.09,
            "range": "± 2.72",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 12348.79,
            "range": "± 616.16",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "24475e853f4068f010f37c87c79dca282565ecbf",
          "message": "docs: add a contribution policy for AI-assisted pull requests (#413)\n\n## What\n\nAdds a short contribution policy in three places:\n\n- `CONTRIBUTING.md`: a \"Before you open a pull request\" section at the\ntop (link an accepted issue, you are responsible for AI-assisted code,\nno mass submissions).\n- `.github/pull_request_template.md`: a short template with a `Closes #`\nline and a checklist that restates the policy.\n- `AGENTS.md`: a first line pointing AI agents at `CONTRIBUTING.md`, so\nthe rules reach tools that only read agent instructions.\n\n## Why\n\nThe repo is getting a stream of mass-produced AI-generated PRs from\naccounts that open on the order of a hundred PRs a month across dozens\nof repos, racing to \"fix\" fresh issues. For example, #400 arrived about\n7 hours after issue #390 was opened. Maintainers currently have no\nwritten basis for closing these, and contributors have no written\nexpectation to meet.\n\nThe wording and structure follow TanStack/ai: a rule in\n`CONTRIBUTING.md`, a checklist item in the PR template, and a pointer at\nthe top of `AGENTS.md`.\n\n## Trade-offs\n\n- The policy is about responsibility, not a ban: AI tools are explicitly\nallowed as long as the author understands, tests and verifies the\nchange.\n- Requiring an accepted issue (`help wanted` label, or a maintainer's\nagreement) adds a step for drive-by contributors; unsolicited PRs may be\nclosed without review. That is the intended filter.\n- The `help wanted` label already exists in the repo. No code changes.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217828&installation_model_id=459970&pr_number=413&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F413&variant=show_it_working&signature=63fc8d5607a66a53bf9796a21635398f0e98fc5853370a9271a900a53e1abf94\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/413?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:45:41+01:00",
          "tree_id": "bc0200a81f118f81f8419cacc50d23e340f2b2a8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/24475e853f4068f010f37c87c79dca282565ecbf"
        },
        "date": 1798627602851,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 101.44,
            "range": "± 1.02",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 13106.76,
            "range": "± 34.42",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08",
          "message": "fix: report a missing external JSON file as a notice (#193) (#412)\n\nA missing `external-data-json-path` file is now reported with\n`core.notice` instead of `core.warning`. The message says the empty\nstart is expected on the first run and points at the input if it recurs.\nThe underlying error moves to `core.debug`. Behaviour is otherwise\nunchanged: the action still starts from empty data.\n\nWhy: the file is always absent on a first run, so a warning annotation\nis noise. It is a notice and not `core.info` so that it stays visible as\nan annotation. A wrong path therefore still surfaces on later runs.\n\nTrade-off: a notice is still an annotation on the run, just a less\nalarming one.\n\nFixes #193\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217228&installation_model_id=459970&pr_number=412&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F412&variant=prove_it_works&signature=3114fd9c10221fbb41ea5fb3a6d0c6a99b0b48d92bc78cede0b25998bdf38326\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/412?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T14:15:13+01:00",
          "tree_id": "4352c7632e11036f0ad2c9aa3783dbf3c0aaf827",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08"
        },
        "date": 1798636565234,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 105.35,
            "range": "± 10.89",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 13271.9,
            "range": "± 655.38",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c673e062078b14f66481365bd86639e24ff0bcf7",
          "message": "docs: fix stale and wrong statements in README and action.yml (#411)\n\nCorrects statements in the README and `action.yml` that no longer match\nthe code. Fixes only: no sections are moved or added beyond one missing\ninput entry, so a later restructure can be a pure move.\n\n## Fixes\n\n**Pull request support**\n- Comment features now say that on `pull_request` events the comment\ngoes on the pull request (a PR review, `src/write.ts` →\n`leavePRComment`), and that this needs `pull-requests: write`.\n- Removed \"Support pull requests\" from Future work.\n- The \"do not run on pull requests\" advice is narrowed to what matters:\nnever push the GitHub Pages branch (`auto-push` or a manual push) from a\npull request. Caveat heading is now \"Push only from your branches\".\n\n**Inputs**\n- Added the missing `summary-always` entry.\n- `name`, `gh-pages-branch`, `benchmark-data-dir-path` are no longer\nmarked Required, in the README and in `action.yml`. They all have\ndefaults; the action reads them with `core.getInput` without `required`,\nand the runner does not enforce `required`, so behaviour does not\nchange.\n- `name` must be *unique* per benchmark suite, not \"identical\" (README\nand `action.yml`).\n- `github-token`: says when it is required (`auto-push`,\n`comment-always`, `comment-on-alert`, `gh-repository`, and events\nwithout a `head_commit`/`pull_request` payload such as `schedule`),\nmatching `src/config.ts` and `getCommit` in `src/extract.ts`.\n- `gh-repository`: `gh-token` → `github-token`, and dropped the claim\nthat the token can be omitted; `src/config.ts` rejects `gh-repository`\nwithout it.\n- `auto-push` now points to \"Charts on GitHub Pages\", not \"Commit\ncomment\".\n- `action.yml`: `tool` list adds `jmh` and `benchmarkluau` (already in\n`action-types.yml` and the code); `github-token` no longer claims a PAT\nis needed for public repositories. Both show on the Marketplace.\n\n**Examples**\n- Cache example and `minimal.yml`: the static key `${{ runner.os\n}}-benchmark` is written once and never updated, because `actions/cache`\ndoes not overwrite an existing key. Now a per-commit key with\n`restore-keys`, so each run restores the latest data and saves a new\nentry. Removed the trailing comment announcing a step that did not\nexist.\n- `actions/checkout@v7`, `actions/setup-go@v7`, `actions/cache@v6` in\nthe examples, matching the repo's workflows and the current releases.\n- Manual push uses `git push origin gh-pages:gh-pages` with the checkout\ncredentials instead of putting the token in a URL.\n- Units typo: \"iter/ns\" → \"ns/iter\".\n- Custom tool names written as `customBiggerIsBetter` /\n`customSmallerIsBetter`.\n- `@rhysd` → `@ktrz` as the example cc user.\n\n**Links**\n- Luau: link moved to `luau-lang/luau`; \"Coming soon\" and the `#` link\nreplaced by \"supported, no example yet\".\n- Catch2 setup link → `examples/catch2/README.md`; added Catch2 v2 and\nCriterion.rs, which have example READMEs (JMH has none, so no link).\n- `[BenchmarkTools.jl]` → `JuliaCI/BenchmarkTools.jl` (was\n`BaseBenchmarks.jl`).\n- Benchmark.Net workflow link → `benchmark-action`.\n\n## Not changed on purpose\n- Which tools are bigger- or smaller-is-better and the alert-direction\nwording: being rewritten in #365.\n- Screenshots hosted in `rhysd/ss`: separate PR.\n\n## Risks\n- `minimal.yml` cache keys change, so the first run after merge restores\nnothing for the minimal example. The old entry had not been updated\nsince its first save, so no real history is lost.\n- `required: false` on three inputs only changes metadata shown on the\nMarketplace and in editors.\n\nThanks to @miparnisari (#198: per-commit cache key, `@ktrz` example\nuser).\n\n**When squash-merging, keep the `Co-authored-by` trailers in the commit\nmessage.**\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214570&installation_model_id=459970&pr_number=411&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F411&variant=show_it_working&signature=8950e670b8129d44ca746a63b8d622c29b6d67db816773fcb454ab63882b41b7\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/411?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->\n\nCo-authored-by: Maria Ines Parnisari <maria.inesparnisari@okta.com>",
          "timestamp": "2026-12-30T14:52:41+01:00",
          "tree_id": "468afde8544c5401522aacd6798c237c57b60e5c",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c673e062078b14f66481365bd86639e24ff0bcf7"
        },
        "date": 1798638817880,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 101.44,
            "range": "± 2.31",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 12975.35,
            "range": "± 213.35",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798641447127,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 111,
            "range": "± 14.85",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 13249.86,
            "range": "± 252.84",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f072976f2753933d7231da24a1e01cbe4b004567",
          "message": "fix: take the pull request commit date from the checked-out commit (#327) (#343)\n\n## The bug\n\nFor `pull_request` events the action built the commit from\n`pull_request.head` and took its timestamp from\n`pr.head.repo.updated_at`. That is the time the repository's metadata\nlast changed, not the time of any commit. For a PR from a fork it can be\nmonths old, so the tooltip showed a date that had nothing to do with the\nbenchmarked code.\n\nThe `pull_request` payload carries no commit date at all: `head` has\nonly the sha, ref, user and repository. The other repository timestamps\n(`pushed_at`, `created_at`) describe the whole fork, not this PR;\n`pushed_at` changes when any branch of the fork is pushed.\n\n## The fix\n\nThe commit that was actually benchmarked is the one checked out. With\nthe default `actions/checkout` on `pull_request` that is the merge\ncommit of the PR, and with a head-ref checkout it is `pr.head.sha`\nitself. So for `pull_request` and `pull_request_target` payloads:\n\n- HEAD is `pr.head.sha`, or a merge commit with `pr.head.sha` as a\nparent → the committer date of HEAD (`git log -1 --format=%cI HEAD`).\n- Anything else → the timestamp is left undefined.\n\nUndefined rather than a guess, because the timestamp is display-only: it\nis shown in the chart tooltip and nothing sorts or compares by it. The\ntime of the run is already stored separately in each entry's `date`. A\nmade-up value (the current time, `updated_at`, `pushed_at`) would look\nauthoritative while being wrong. `Commit.timestamp` was already\noptional.\n\nThere is no GitHub API call and `github-token` is no longer used for\nthis.\n\nThe check lives in `src/commit/classifyHeadCommit.ts` and returns one of\nthree states, so the timestamp and the warning come from the same check:\n\n- `pull-request`: HEAD is the head or merge commit → date.\n- `other`: git works but HEAD is something else → no date, plus a\nwarning.\n- `unknown`: git cannot answer (not a repository, a command fails) → no\ndate, `core.debug` only.\n\n## The warning\n\nWhen HEAD is a different commit, the results are still recorded under\n`pr.head.sha`, although that is not what was benchmarked. That is worth\ntelling the user, so the action logs once:\n\n> The checked-out commit (1111111) is neither this pull request's head\ncommit (abcdef0) nor its merge commit, so the benchmark results are\nrecorded under the pull request's head commit without a commit date. See\nhttps://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date\n\nIt is a warning and not a failure: the run still produced valid results,\nand the common cause is `pull_request_target`, where checking out the\nbase branch is the safe default. The text deliberately does not tell\nusers to check out the PR head, because under `pull_request_target` that\nis the unsafe pattern.\n\n## Things worth a look\n\n- **Committer date, not author date.** A rebased or amended commit keeps\nits old author date. The committer date is when the commit took its\ncurrent form.\n- **Shallow clones.** In a depth-1 checkout, `git log --format=%P` shows\nno parents for HEAD, because the merge commit is the shallow boundary.\nThe parent check reads `git cat-file -p HEAD`, which still lists them.\n- **Tooltip.** `default_index_html.ts` now shows `<date> committed by\n@user` only when there is a date, and `committed by @user` otherwise, so\na missing date never renders as `undefined`. An `index.html` already on\na user's GitHub Pages branch is not regenerated, so existing pages show\n`undefined committed by` for such entries until the file is recreated.\n- **README.** A short caveat, \"Pull request commit date\", explains where\nthe date comes from and what the warning means. The warning links to it.\n\n@henrikingo's comment pointed to the merge-commit approach: take the\ndate from the locally checked-out merge commit of the PR.\n\nFixes #327",
          "timestamp": "2026-12-30T21:50:25+01:00",
          "tree_id": "826203a8b0b36796a6d4bcf8c112375956abc047",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/f072976f2753933d7231da24a1e01cbe4b004567"
        },
        "date": 1798663880106,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 91.8,
            "range": "± 3.25",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 11990.92,
            "range": "± 519.72",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "110921f6f959c90e8facb7409ba551b8231c2b6e",
          "message": "ci: run the Blacksmith example jobs in parallel (#422)\n\n## What\n\nThe Blacksmith job in each example workflow no longer waits for the\nGitHub-hosted job (`needs: benchmark` removed). Its `if:` drops\n`!cancelled()`, which only existed so the job would still run after a\nfailed `needs` job, leaving `github.event_name != 'pull_request'`.\n\n## Why this is safe\n\n- The action already retries a rejected auto-push to gh-pages (fetch,\nre-apply, up to 10 attempts), so two jobs pushing at once are handled.\n- The two series write to separate `benchmark-data-dir-path` and `name`\nvalues, so they do not touch the same data.\n- No other job in these workflows depended on the chain.\n\n## Trade-offs\n\n- Concurrent pushes now exercise the retry path, so retry messages may\nshow up in the logs.\n- A push that fails all retries turns the job red.\n\n## Benefit\n\nWall time per workflow is the slower of the two jobs instead of their\nsum.\n\nThe Blacksmith jobs are skipped on `pull_request`, so the parallel push\npath only runs after merge.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801255867&installation_model_id=459970&pr_number=422&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F422&variant=prove_it_works&signature=410914da526648fbd64aef9c8d3f3a13ca5378fe4321ce297c46a8a54b185264\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/422?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T21:57:02+01:00",
          "tree_id": "a34ee416993b2efd3388aa5e5e7e6304ba46122d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/110921f6f959c90e8facb7409ba551b8231c2b6e"
        },
        "date": 1798664255154,
        "tool": "cargo",
        "benches": [
          {
            "name": "bench_fib_10",
            "value": 113.93,
            "range": "± 17.89",
            "unit": "ns/iter"
          },
          {
            "name": "bench_fib_20",
            "value": 13501.15,
            "range": "± 1331.62",
            "unit": "ns/iter"
          }
        ]
      }
    ],
    "Go Benchmark (Blacksmith)": [
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b",
          "message": "ci: add a Blacksmith series to the benchmark example workflows (#392)\n\nRuns the benchmark example workflows on Blacksmith as well, stored as a\nseparate series, so run-to-run stability can be compared with the\nGitHub-hosted runners.\n\n**What runs where**\n\n- The existing jobs stay on `ubuntu-latest` with the same check names,\nseries names, data paths and alert settings.\n- Each example workflow gets a second job on\n`blacksmith-2vcpu-ubuntu-2404`, a fixed size. Unit tests, lint and the\nrest of CI are unchanged.\n- The Blacksmith jobs run on pushes to master only, never on pull\nrequests.\n\n**Separate series**\n\n- Series names get a ` (Blacksmith)` suffix, and the data goes to\n`dev/bench/blacksmith` on the same `gh-pages` branches, including the\nseparate results repository.\n- The examples that use a cache instead of `gh-pages` get their own\ncache key and path.\n- Alerts stay on the GitHub series only.\n\n**Trade-offs and risks**\n\n- **Prerequisite:** the Blacksmith GitHub app must be installed on the\n`benchmark-action` org with access to this repository. Otherwise these\njobs queue forever.\n- The Blacksmith job waits for the GitHub job, so the two do not race to\npush `gh-pages`. It still runs if the GitHub job fails, because skipping\nit after a noisy GitHub run would bias the comparison. Different\nworkflows can still collide, as they do today, and rely on the action's\npush retry.\n- Both series grow only when master moves, so it takes a number of\nmerges before the variation numbers mean much.\n- The cache-based examples use a fixed cache key, so their stored data\ndoes not grow after the first save. The stability comparison comes from\nthe `gh-pages` series.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136793&installation_model_id=459970&pr_number=392&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F392&variant=prove_it_works&signature=463e8b3a958ea0971bda236938b735819c72ba04ee40298374c18dafb9b5fc80\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/392?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T13:42:58+01:00",
          "tree_id": "1c81c6e1cb1726716c23c256c9b5cbd131ecf020",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b"
        },
        "date": 1798548249311,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 170.1,
            "unit": "ns/op",
            "extra": "7180068 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 20132,
            "unit": "ns/op",
            "extra": "61140 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 20205,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "59583 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 20205,
            "unit": "ns/op",
            "extra": "59583 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "59583 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "08bae515c70f59db6213a534f030c63964540d6b",
          "message": "feat(config): add benchmark-commit input (#391)\n\n### Description\n\n**What changes for users**\n\n- New optional input `benchmark-commit`: the id of the commit that was\nbenchmarked, for when that is not the commit that triggered the\nworkflow. It works with every tool. Without it, nothing changes.\n- The id is stored in the benchmark data as `benchmarkCommit: { id }`,\nnext to `commit`.\n- The chart shows this id on the x-axis and as the tooltip title.\n- The previous result to compare with is the last one with a different\nbenchmarked commit. Results without `benchmarkCommit`, including all\nexisting data, use `commit`.\n- A value that is not 7 to 40 hexadecimal characters fails the run with\na clear error.\n\n```yaml\n- name: Read the benchmarked commit\n  id: benchmarked\n  run: echo \"commit=$(jq -r .commit_info.id output.json)\" >> \"$GITHUB_OUTPUT\"\n- name: Store benchmark result\n  uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    benchmark-commit: ${{ steps.benchmarked.outputs.commit }}\n```\n\n**Why**\n\nIn #227 the benchmarks run in a closed repository, which pushes\n`output.json` to a public one where this action runs. The action stored\nthe commit that added the file. `ref` cannot fix that: a push event\nignores it, and on `workflow_dispatch` it is looked up in the public\nrepository, where the benchmarked commit does not exist.\n\n**Decisions and trade-offs**\n\n- `commit` keeps its meaning, the triggering commit. Commit comments and\nchart links need a commit that exists in this repository.\n- An explicit input instead of reading the id from the pytest output: it\nworks for every tool, and stored ids do not change for existing pytest\nusers.\n- Comments and the job summary are unchanged, so their tables still show\nthe triggering commits. Two benchmarked commits stored from the same\ntriggering commit therefore show the same id in both columns.\n- The chart tooltip still shows the message, time and committer of the\ntriggering commit, because only the id of the benchmarked commit is\nknown.\n- Ids are compared exactly, apart from upper and lower case. A short and\na full id of the same commit count as different commits; the README says\nto always use the same length.\n\n**Worth checking**\n\n- The action never overwrites an existing `index.html`, so current users\nsee the new chart label only after deleting that file or changing their\nown version. The README explains this.\n- The condition in `addBenchmarkEntry.ts`, which decides which result\nalerts and comments compare with.\n\nPart of #227\nRelated: #93\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136488&installation_model_id=459970&pr_number=391&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F391&variant=show_it_working&signature=c73ca99637883be93c341a3a89c518ac1fa718fbbf199e56d77f4d82323706ff\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/391?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T14:01:59+01:00",
          "tree_id": "e2538bd4899a030d5b9159629d4d10a8af4f9f58",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/08bae515c70f59db6213a534f030c63964540d6b"
        },
        "date": 1798549385073,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 200.7,
            "unit": "ns/op",
            "extra": "5866342 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 24466,
            "unit": "ns/op",
            "extra": "48513 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 25296,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "48078 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 25296,
            "unit": "ns/op",
            "extra": "48078 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "48078 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9188647ed74a2eb38233039b1b0191ddab0ba58d",
          "message": "chore(deps-dev): bump @babel/core from 7.23.9 to 7.29.7 (#369)\n\nBumps\n[@babel/core](https://github.com/babel/babel/tree/HEAD/packages/babel-core)\nfrom 7.23.9 to 7.29.7.\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/babel/babel/releases\">@​babel/core's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v7.29.7 (2026-05-25)</h2>\n<p>Re-release all packages with npm provenance attestations</p>\n<h2>v7.29.6 (2026-05-25)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18014\">#18014</a>\nCatchup source map position in preserveFormat (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18001\">#18001</a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>, <code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17998\">#17998</a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a href=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 3</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n<li>Mateusz Burzyński (<a\nhref=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n<li>Nicolò Ribaudo (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n<h2>v7.29.5 (2026-05-05)</h2>\n<h4>:house:  Internal</h4>\n<ul>\n<li><code>babel-preset-env</code>\n<ul>\n<li>Update <code>@babel/*</code> dependencies</li>\n</ul>\n</li>\n</ul>\n<h2>v7.29.4 (2026-05-05)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-plugin-transform-modules-systemjs</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17974\">#17974</a>\n[7.x backport]fix(systemjs): improve module string name support (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 1</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n<h2>v7.29.3 (2026-04-30)</h2>\n<h4>:eyeglasses: Spec Compliance</h4>\n<ul>\n<li><code>babel-parser</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17923\">#17923</a>\nSupport flow extends bound (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-helper-create-class-features-plugin</code>,\n<code>babel-plugin-proposal-decorators</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17931\">#17931</a>\nfix(decorators): replace super within all removed static elements (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-register</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17915\">#17915</a> Fix\nthread synchronization issues in <code>@babel/register</code> (<a\nhref=\"https://github.com/liuxingbaoyu\"><code>@​liuxingbaoyu</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-compat-data</code>,\n<code>babel-plugin-bugfix-safari-rest-destructuring-rhs-array</code>,\n<code>babel-preset-env</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17788\">#17788</a> Add\nbugfix plugin for Safari array rest destructuring bug (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:nail_care: Polish</h4>\n<ul>\n<li><code>babel-parser</code></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/babel/babel/commit/4fba7541180bf5f58256d8e358b544e3831ad090\"><code>4fba754</code></a>\nv7.29.7</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/04ea6b27fdac8f40c3481aec2080ac9678779509\"><code>04ea6b2</code></a>\nv7.29.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99f498a9b9fa0b900d603fbe8f6601bb3b9e42bb\"><code>99f498a</code></a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/18001\">#18001</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/feba0a3654c596bd369d1ef1231f5d56666d56dc\"><code>feba0a3</code></a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17998\">#17998</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/aa8394e454337d118ac3d40bfa3ee1a3cb3f3ed2\"><code>aa8394e</code></a>\nv7.29.0</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/ad0d03f0c92404a60ec6b1c12f15febd38e2397a\"><code>ad0d03f</code></a>\n[7.x backport] feat: Allow specifying startLine in code frame (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17739\">#17739</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/d7f400889567ae18ef9ac41b024b5120f6060e17\"><code>d7f4008</code></a>\nv7.28.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/e130225028e93e106135586f344cfa44c4aac847\"><code>e130225</code></a>\nPolish(standalone): improve message on invalid preset/plugin (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17606\">#17606</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99dcba5e71de3bd81ce14077cfa5b6df58e9b177\"><code>99dcba5</code></a>\nchore: enable some ts-eslint rules (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17592\">#17592</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/c92c4919771105140015167f25f7bacac77c90d9\"><code>c92c491</code></a>\nImprove Unicode handling in code-frame tokenizer (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17589\">#17589</a>)</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/babel/babel/commits/v7.29.7/packages/babel-core\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for <code>@​babel/core</code> since your current version.</p>\n</details>\n<br />\n\n\n[![Dependabot compatibility\nscore](https://dependabot-badges.githubapp.com/badges/compatibility_score?dependency-name=@babel/core&package-manager=npm_and_yarn&previous-version=7.23.9&new-version=7.29.7)](https://docs.github.com/en/github/managing-security-vulnerabilities/about-dependabot-security-updates#about-compatibility-scores)\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:41:35+01:00",
          "tree_id": "7d9b3beb4b7efa8b785dfdfaf77a13c5ebafb567",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/9188647ed74a2eb38233039b1b0191ddab0ba58d"
        },
        "date": 1798551756804,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 178.8,
            "unit": "ns/op",
            "extra": "6637773 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 22493,
            "unit": "ns/op",
            "extra": "55171 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 22206,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "53512 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 22206,
            "unit": "ns/op",
            "extra": "53512 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "53512 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c679a8149489e87a4a23303529a90c8548c4efcb",
          "message": "chore(deps): bump esbuild and tsx (#356)\n\nBumps [esbuild](https://github.com/evanw/esbuild) to 0.28.1 and updates\nancestor dependency [tsx](https://github.com/privatenumber/tsx). These\ndependencies need to be updated together.\n\nUpdates `esbuild` from 0.27.7 to 0.28.1\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/releases\">esbuild's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();</p>\n<p></code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Changelog</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/blob/main/CHANGELOG.md\">esbuild's\nchangelog</a>.</em></p>\n<blockquote>\n<h2>0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();<br />\n</code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/bb9db84c02433fbe37b3509f53f9f3e3cc48725e\"><code>bb9db84</code></a>\npublish 0.28.1 to npm</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/9ff053e53b8eeb990f59355dbea365277ac45ee2\"><code>9ff053e</code></a>\nsecurity: add integrity checks to the Deno API</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/0a9bf2135b67c7e28989a5ba19f0f000805a5ab5\"><code>0a9bf21</code></a>\nenforce non-negative size in gzip parser</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/e2a1a7132058ee067fe736eac15f695861b8654e\"><code>e2a1a71</code></a>\nsecurity: forbid <code>\\\\</code> in local dev server requests</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/83a2cbfc35809f4fd5152da59572d7bed7739d78\"><code>83a2cbf</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>:\ndon't inline <code>using</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/308ad745d824c77bc607603451b257d0f2fd9a38\"><code>308ad74</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4471\">#4471</a>:\nrenaming of nested <code>var</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/f013f5f99a015bce92ec48d49181d4ad3177b29b\"><code>f013f5f</code></a>\nfix some typos</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/aafd6e48b1088336a5f5a17e930be7e840d43d8c\"><code>aafd6e4</code></a>\nchore: fix some minor issues in comments (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4462\">#4462</a>)</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/15300c30b5e22f7cfcbed850c246d35095658386\"><code>15300c3</code></a>\nfollow up: cjs evaluation fixes</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/1bda0c31d7697c0af44b3ab39b81e599e559a395\"><code>1bda0c3</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4467\">#4467</a>:\nesm evaluation fixes</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/evanw/esbuild/compare/v0.27.7...v0.28.1\">compare\nview</a></li>\n</ul>\n</details>\n<br />\n\nUpdates `tsx` from 4.21.0 to 4.22.4\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/privatenumber/tsx/releases\">tsx's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v4.22.4</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.3...v4.22.4\">4.22.4</a>\n(2026-05-31)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\">1ce8463</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.4\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.3</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.2...v4.22.3\">4.22.3</a>\n(2026-05-19)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>decode typed loader source (<a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\">dce02fc</a>)</li>\n<li>preserve entrypoint with TypeScript preload hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\">68f72f3</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.3\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.2</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.1...v4.22.2\">4.22.2</a>\n(2026-05-18)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>preserve CJS JSON require in ESM hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\">35b700b</a>)</li>\n<li>preserve named exports from CommonJS TypeScript (<a\nhref=\"https://github.com/privatenumber/tsx/commit/11de737dae1fb9dae28db3716df5b1a7e1a6a089\">11de737</a>)</li>\n<li>support module.exports require(esm) interop (<a\nhref=\"https://github.com/privatenumber/tsx/commit/cf8f19918e4e0a0dc5ee5c52d8cc15e5e22d7c49\">cf8f199</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.2\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.1</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.0...v4.22.1\">4.22.1</a>\n(2026-05-17)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve tsconfig path aliases containing a colon (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/780\">#780</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/6979f28810829dc79ec9baf406e162a18b65ab4b\">6979f28</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.1\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\"><code>1ce8463</code></a>\nfix: resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\"><code>dce02fc</code></a>\nfix: decode typed loader source</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\"><code>68f72f3</code></a>\nfix: preserve entrypoint with TypeScript preload hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/69455cfefbfe71100a3c58d3ce7cea42445d9113\"><code>69455cf</code></a>\ntest: cover package exports for ambiguous ESM reexports</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\"><code>35b700b</code></a>\nfix: preserve CJS JSON require in ESM hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/ef807dba6832260fb4cafd78d81f5469a733966b\"><code>ef807db</code></a>\nchore: update testing dependencies</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/3917090d4f61863ea6ea16e4a9a3722a112cc3f7\"><code>3917090</code></a>\ntest: document compatibility test taxonomy</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/de8113ffa8edbcd4e05fa218324c3e8c2a4afdbe\"><code>de8113f</code></a>\nrefactor: centralize Node capability facts</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/c1f62db45ada60b24ceb3dfdf7f64173d9a15396\"><code>c1f62db</code></a>\ntest: consolidate tsconfig path edge coverage</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/4e08174ec10276ac71c9a69eb28426ad702d0c76\"><code>4e08174</code></a>\ntest: consolidate loader hook coverage</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.21.0...v4.22.4\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for tsx since your current version.</p>\n</details>\n<br />\n\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:49:48+01:00",
          "tree_id": "27ba489d0b921fc96b665b73acb20e8e85fa6a1d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c679a8149489e87a4a23303529a90c8548c4efcb"
        },
        "date": 1798552278892,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 185.4,
            "unit": "ns/op",
            "extra": "6550549 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 22377,
            "unit": "ns/op",
            "extra": "55600 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 22484,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "54171 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 22484,
            "unit": "ns/op",
            "extra": "54171 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "54171 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ffb619ef3cc67b7f01fd607a991f1888c309def",
          "message": "chore(deps): bump zod, markdown-it, brace-expansion, cross-spawn and js-yaml (#397)",
          "timestamp": "2026-12-29T15:02:29+01:00",
          "tree_id": "c0c351914e5e6dd1257d382c9484e062d028f517",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/8ffb619ef3cc67b7f01fd607a991f1888c309def"
        },
        "date": 1798553011116,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 157.3,
            "unit": "ns/op",
            "extra": "7512406 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 19256,
            "unit": "ns/op",
            "extra": "61191 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 19184,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "62953 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 19184,
            "unit": "ns/op",
            "extra": "62953 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "62953 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d1a33ab636bc83327385b54237d23a68297beead",
          "message": "feat(config): add tool-options.pytest.use-commit-info (#393)\n\n### Description\n\n**What changes for users**\n\nNew opt-in option `use-commit-info` for the `pytest` tool, off by\ndefault. pytest-benchmark writes the id of the current commit and the\ntime the benchmarks ran to its JSON output. With the option on, the\naction stores:\n\n- `commit_info.id` as the benchmarked commit, so no extra step is needed\nto read it and pass it to `benchmark-commit`\n- `datetime` as the `date` of the result, instead of the time the action\nran\n\n```yaml\n- uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    tool-options: |\n      pytest:\n        use-commit-info: true\n```\n\n**Which commit is used**\n\n1. The `benchmark-commit` input, when it is set.\n2. `commit_info.id` from the pytest output, when the option is on and\nthe id is a full commit id of 40 hexadecimal characters.\n3. Otherwise no benchmarked commit is stored, as today.\n\n**Which date is used**\n\n1. `datetime` from the pytest output, when the option is on and the\nvalue is a full, valid timestamp. This also applies when\n`benchmark-commit` is set.\n2. Otherwise the time the action runs, as today.\n\nA `datetime` without a timezone is read as UTC, because older\npytest-benchmark versions write UTC without saying so.\n\n**What stays on the triggering commit**\n\nCommit comments, the job summary, chart links, and the message, time and\ncommitter in the chart tooltip. Only the id is read from `commit_info`,\nnot its commit times.\n\n**Trade-offs and risks**\n\n- **Do not enable it when the benchmarks run in a different repository\nor submodule from the code being tested.** `commit_info` then describes\nthe repository of the benchmarks, so every result gets the same commit\nuntil that repository changes. Results with the same commit are not\ncompared with each other, so comparisons and alerts silently stop. The\nREADME warns about this, and it is why the option is off by default.\n- An id that cannot be used, such as `unversioned`, `unknown` or a short\nid, is ignored without an error or a log message. An invalid\n`benchmark-commit` input still fails the run: that value was given on\npurpose, while pytest-benchmark writes these placeholders itself when it\nfinds no repository.\n- A missing or invalid `datetime` also falls back without an error or a\nlog message.\n- Results stay in the order in which they are stored. Storing an older\npytest output later gives it an earlier `date` than the result before\nit, but does not move it in the chart or change which result it is\ncompared with.\n\nCloses #227\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?claim=Prove+that+a+short+or+placeholder+commit+id+is+ignored&expires=1801138345&installation_model_id=459970&pr_number=393&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F393&variant=claim&signature=6361093010697e53188e91ff6d6fb26548e26f600c11048199d6dfd00d38d8ed\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/light.svg\"><img\nalt=\"Prove that a short or placeholder commit id is ignored\"\nsrc=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"\nwidth=\"380\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/393?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T15:16:05+01:00",
          "tree_id": "0d62db2ebaeef520ec418c0b5d653eff85b1bba8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d1a33ab636bc83327385b54237d23a68297beead"
        },
        "date": 1798553829625,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 190.3,
            "unit": "ns/op",
            "extra": "6276501 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 22648,
            "unit": "ns/op",
            "extra": "51704 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 22978,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "53029 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 22978,
            "unit": "ns/op",
            "extra": "53029 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "53029 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d99160e9d42d6cf8542c12634580f75f473f38f5",
          "message": "chore(deps): bump @actions/github to 8.0.1 (#398)\n\n## Change\n\nBumps `@actions/github` from 5.1.1 to 8.0.1. This is a **runtime**\ndependency: `scripts/prepare-release.sh` ships production `node_modules`\non the release branch, so this changes what the action runs.\n\nReplaces #345, #341 and #340.\n\n## Why 8 and not 9\n\n`@actions/github` 9.x is ESM-only. This repo compiles to CommonJS, and\n`require('@actions/github')` on 9.x fails with\n`ERR_PACKAGE_PATH_NOT_EXPORTED`. 8.0.1 still ships a CommonJS entry. It\npulls in the ESM-only `@octokit/*` v7+ packages, and Node 24 (`using:\nnode24`) loads those through `require()` without problems.\n\nThis also clears the 6 moderate `@octokit/*` ReDoS advisories, so `npm\naudit --omit=dev` now reports 0 vulnerabilities.\n\n## Jest change\n\nJest's module loader cannot `require()` ESM, so any suite that loads the\nreal `@actions/github` broke. Today that is\n`test/extractGoResult.spec.ts`: it imports `src/extract.ts`, and\n`src/extract.ts` imports `@actions/github`. The other suites mock the\nmodule.\n\n`jest.config.js` now transforms only the ESM-only packages in that\ndependency chain (`@octokit/*`, `before-after-hook`,\n`universal-user-agent`, `json-with-bigint`, `content-type`) with\n`babel-jest` and `@babel/plugin-transform-modules-commonjs`. This adds\none devDependency, on 7.x to match the `@babel/core` 7 that Jest 29\nships with. TypeScript still goes through ts-jest with full\ntype-checking. The config moves from the deprecated `globals['ts-jest']`\nto the `transform` form.\n\nWhy not the alternatives:\n- **A second ts-jest entry for `.js`:** ts-jest caches one config per\nJest config, so a second entry silently reuses the first one's options.\n- **`isolatedModules` on the single ts-jest entry:** it works, but it\nwould turn off type-checking for every spec.\n- **Moving `extractGoResult` out of `extract.ts` to avoid the import:**\nit would only fix the one spec, and the next suite that loads the real\nmodule would break the same way.\n\nTrade-off: if a future `@actions/github` release adds a new ESM-only\ntransitive package, the list needs that package added. The failure is\nloud: \"Cannot use import statement outside a module\", naming the\npackage.\n\n## Source changes\n\nNone. `src/` compiles against the 8.x types unchanged.\n\n## Runtime checks (no network, dummy token)\n\nThese were run against the built `dist`, once with the full dev tree and\nonce with a fresh `npm ci --omit=dev` copy, which mirrors what is\nreleased:\n- `getOctokit('dummy').rest.repos.getCommit`,\n`repos.createCommitComment`, `pulls.listReviews`, `pulls.createReview`\nand `pulls.updateReview` are all functions.\n- Every built module that imports `@actions/github` loads through\n`require()`. These are `extract`, `write`, `git`,\n`comment/leavePRComment`, `comment/leaveCommitComment` and\n`comment/findExistingPRReviewId`.\n- With a stubbed `request` hook, `repos.getCommit` and\n`pulls.createReview` resolve to the expected routes. This exercises the\nrequest pipeline without sending anything.\n- `node dist/src/index.js` with no inputs gets past module loading and\nfails on input validation, as expected.\n\nCI's example jobs use a real token, and they exercise the commit comment\nand PR review calls end to end.",
          "timestamp": "2026-12-29T15:33:19+01:00",
          "tree_id": "29e0eef433a0f4a110dcbe2ae7d153bb9177b2d7",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d99160e9d42d6cf8542c12634580f75f473f38f5"
        },
        "date": 1798554905919,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 179.7,
            "unit": "ns/op",
            "extra": "6559996 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 21496,
            "unit": "ns/op",
            "extra": "55927 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 21665,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "54529 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 21665,
            "unit": "ns/op",
            "extra": "54529 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "54529 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "moymoymox@gmail.com",
            "name": "Motoyuki Kimura",
            "username": "mox692"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ca7b1be96b34235866a2c9626e6d6b6279222aef",
          "message": "chore: update `gh-pages-branch` description (#313)\n\nBased on other examples in the README, this doesn't seem to be a\nrequired field.",
          "timestamp": "2026-12-29T15:41:51+01:00",
          "tree_id": "c221da3fcdd2a22ebe7702e0e918a296c3371c0e",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ca7b1be96b34235866a2c9626e6d6b6279222aef"
        },
        "date": 1798555370328,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 182.6,
            "unit": "ns/op",
            "extra": "6767422 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 22999,
            "unit": "ns/op",
            "extra": "53090 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 23213,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "50990 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 23213,
            "unit": "ns/op",
            "extra": "50990 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "50990 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "epompeii@protonmail.com",
            "name": "Everett Pompeii",
            "username": "epompeii"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd624f1228ba60e5525920052902c31eadd5483f",
          "message": "docs: add Bencher to Related actions (#237)\n\nHey `github-action-benchmark` team,\nThank you for creating and maintaining this GitHub Action! \nA couple of years ago, I needed to track performance in CI.\nUnfortunately, I was not able to use GitHub, and it needed to work\non-prem. So I had to roll my own solution. This eventually grew to be a\ntool called [Bencher](https://github.com/bencherdev/bencher).\n\nThe backend for Bencher is an open source API server with auth, so it\ncan handle a couple of things that this action cannot, like safely\nbenchmarking pull requests from forks, tracking multiple branches\nside-by-side, etc.\n\nIf you all would prefer to not merge this PR, I would totally\nunderstand. Thank you again for all the hard work.\nYou all's test files have been super helpful for building out the\nbenchmark harness adapters in Bencher.\nI have a shoutout to you all [at the bottom of this\nsection](https://bencher.dev/docs/reference/prior-art/#benchmark-tracking-tools)\nas a thank you!",
          "timestamp": "2026-12-29T15:45:07+01:00",
          "tree_id": "bfaebd47c6668bba39c348021df214484feb3256",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/fd624f1228ba60e5525920052902c31eadd5483f"
        },
        "date": 1798555597638,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 179.5,
            "unit": "ns/op",
            "extra": "6408306 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 22248,
            "unit": "ns/op",
            "extra": "55124 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 22251,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "52718 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 22251,
            "unit": "ns/op",
            "extra": "52718 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "52718 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e",
          "message": "fix: decide bigger-is-better from the result unit (#365) (#410)\n\n## Problem\n\nThe direction of the comparison was fixed per tool. JMH and Go were\nalways treated as smaller-is-better, so JMH Throughput mode (`ops/s`,\n`ops/ms`, …) and Go rate metrics (`MB/s`) were judged backwards: alerts\nfired when throughput improved and stayed silent when it dropped.\n\nThis happened in our own CI: run 50800225224 failed on the JMH example\nbecause throughput doubled (1969458551 → 4084543212 ops/s) and was\nreported as \"2.07x worse\".\n\n## Change\n\nThe direction now comes from each result's unit, for every tool. The\nlogic lives in `src/direction/`, and `getRatio` in `write.ts` calls\n`isBiggerBetter(tool, current.unit)`. `getRatio` is the only place that\nuses the direction: the alert check, the PR/commit comment ratio column\nand the job summary all go through it. The chart page does not use it.\n\nRule, applied to the unit after `canonicalizeUnit` (trimmed, lowercased,\n`µs`/`μs` → `us`):\n\n- **Rate**: `<anything>/<time>` → bigger is better. Examples: `ops/s`,\n`ops/us`, `iter/sec`, `MB/s`, `req/s`.\n- **Time**: `<time>` or `<time>/<anything>` → smaller is better.\nExamples: `ns`, `ms`, `ns/iter`, `ns/op`, `s/op`.\n- The time units are `s`, `sec`, `second(s)`, `ms`, `us`, `ns`, `min`,\n`h`.\n\n## Exceptions and fallback\n\n- `customBiggerIsBetter` and `customSmallerIsBetter` ignore the unit.\nThe user picked the direction explicitly.\n- Any other unit (`B/op`, `allocs/op`, `cycles/iter`, empty, Go's\ncombined multi-metric strings) falls back to the tool's previous\ndefault. Everything that is not a rate or a time behaves exactly as\nbefore.\n\nThe ratio uses the current result's unit. `normalizeBenchmarkResult` has\nalready converted that result to the previous unit when the two are\nconvertible, so both values share a unit. Unit normalization itself is\nunchanged.\n\n## Behaviour change users may notice\n\n- Alerts for JMH throughput benchmarks and Go rate metrics (`MB/s` etc.)\nflip to the correct direction. A drop now alerts, and an improvement no\nlonger does.\n- A `pytest` or `benchmarkjs` result with a time unit would now be\nsmaller-is-better. Their extractors emit rate units, so nothing should\nchange in practice.\n- Risk: a unit that looks like a rate but is not meant to be\nbigger-is-better would flip. The custom tools remain the escape hatch.\n\nThe README gets a short \"Which direction is worse\" subsection under\n`alert-threshold`.\n\nFixes #365. Supersedes #366 and #374. Thanks to @lixiaoyong01 (#366) and\n@Boulea7 (#374) for the reports and the first fixes, which shaped this\none.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214565&installation_model_id=459970&pr_number=410&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F410&variant=prove_it_works&signature=57d2e94724ee13a39e5dae7be75f6862ff7cf5f98d3c49e3756b19ccdf86b648\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/410?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:38:14+01:00",
          "tree_id": "90757010265f1a35474165203d6c9d0b441a369b",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e"
        },
        "date": 1798627166441,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 170.8,
            "unit": "ns/op",
            "extra": "7254290 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 20833,
            "unit": "ns/op",
            "extra": "57832 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 20679,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "58226 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 20679,
            "unit": "ns/op",
            "extra": "58226 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "58226 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "24475e853f4068f010f37c87c79dca282565ecbf",
          "message": "docs: add a contribution policy for AI-assisted pull requests (#413)\n\n## What\n\nAdds a short contribution policy in three places:\n\n- `CONTRIBUTING.md`: a \"Before you open a pull request\" section at the\ntop (link an accepted issue, you are responsible for AI-assisted code,\nno mass submissions).\n- `.github/pull_request_template.md`: a short template with a `Closes #`\nline and a checklist that restates the policy.\n- `AGENTS.md`: a first line pointing AI agents at `CONTRIBUTING.md`, so\nthe rules reach tools that only read agent instructions.\n\n## Why\n\nThe repo is getting a stream of mass-produced AI-generated PRs from\naccounts that open on the order of a hundred PRs a month across dozens\nof repos, racing to \"fix\" fresh issues. For example, #400 arrived about\n7 hours after issue #390 was opened. Maintainers currently have no\nwritten basis for closing these, and contributors have no written\nexpectation to meet.\n\nThe wording and structure follow TanStack/ai: a rule in\n`CONTRIBUTING.md`, a checklist item in the PR template, and a pointer at\nthe top of `AGENTS.md`.\n\n## Trade-offs\n\n- The policy is about responsibility, not a ban: AI tools are explicitly\nallowed as long as the author understands, tests and verifies the\nchange.\n- Requiring an accepted issue (`help wanted` label, or a maintainer's\nagreement) adds a step for drive-by contributors; unsolicited PRs may be\nclosed without review. That is the intended filter.\n- The `help wanted` label already exists in the repo. No code changes.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217828&installation_model_id=459970&pr_number=413&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F413&variant=show_it_working&signature=63fc8d5607a66a53bf9796a21635398f0e98fc5853370a9271a900a53e1abf94\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/413?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:45:41+01:00",
          "tree_id": "bc0200a81f118f81f8419cacc50d23e340f2b2a8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/24475e853f4068f010f37c87c79dca282565ecbf"
        },
        "date": 1798627599280,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 168.5,
            "unit": "ns/op",
            "extra": "7396744 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 20736,
            "unit": "ns/op",
            "extra": "57867 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 21002,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "58130 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 21002,
            "unit": "ns/op",
            "extra": "58130 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "58130 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08",
          "message": "fix: report a missing external JSON file as a notice (#193) (#412)\n\nA missing `external-data-json-path` file is now reported with\n`core.notice` instead of `core.warning`. The message says the empty\nstart is expected on the first run and points at the input if it recurs.\nThe underlying error moves to `core.debug`. Behaviour is otherwise\nunchanged: the action still starts from empty data.\n\nWhy: the file is always absent on a first run, so a warning annotation\nis noise. It is a notice and not `core.info` so that it stays visible as\nan annotation. A wrong path therefore still surfaces on later runs.\n\nTrade-off: a notice is still an annotation on the run, just a less\nalarming one.\n\nFixes #193\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217228&installation_model_id=459970&pr_number=412&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F412&variant=prove_it_works&signature=3114fd9c10221fbb41ea5fb3a6d0c6a99b0b48d92bc78cede0b25998bdf38326\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/412?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T14:15:13+01:00",
          "tree_id": "4352c7632e11036f0ad2c9aa3783dbf3c0aaf827",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08"
        },
        "date": 1798636577162,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 186.5,
            "unit": "ns/op",
            "extra": "6366511 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 22228,
            "unit": "ns/op",
            "extra": "53658 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 22838,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "52984 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 22838,
            "unit": "ns/op",
            "extra": "52984 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "52984 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c673e062078b14f66481365bd86639e24ff0bcf7",
          "message": "docs: fix stale and wrong statements in README and action.yml (#411)\n\nCorrects statements in the README and `action.yml` that no longer match\nthe code. Fixes only: no sections are moved or added beyond one missing\ninput entry, so a later restructure can be a pure move.\n\n## Fixes\n\n**Pull request support**\n- Comment features now say that on `pull_request` events the comment\ngoes on the pull request (a PR review, `src/write.ts` →\n`leavePRComment`), and that this needs `pull-requests: write`.\n- Removed \"Support pull requests\" from Future work.\n- The \"do not run on pull requests\" advice is narrowed to what matters:\nnever push the GitHub Pages branch (`auto-push` or a manual push) from a\npull request. Caveat heading is now \"Push only from your branches\".\n\n**Inputs**\n- Added the missing `summary-always` entry.\n- `name`, `gh-pages-branch`, `benchmark-data-dir-path` are no longer\nmarked Required, in the README and in `action.yml`. They all have\ndefaults; the action reads them with `core.getInput` without `required`,\nand the runner does not enforce `required`, so behaviour does not\nchange.\n- `name` must be *unique* per benchmark suite, not \"identical\" (README\nand `action.yml`).\n- `github-token`: says when it is required (`auto-push`,\n`comment-always`, `comment-on-alert`, `gh-repository`, and events\nwithout a `head_commit`/`pull_request` payload such as `schedule`),\nmatching `src/config.ts` and `getCommit` in `src/extract.ts`.\n- `gh-repository`: `gh-token` → `github-token`, and dropped the claim\nthat the token can be omitted; `src/config.ts` rejects `gh-repository`\nwithout it.\n- `auto-push` now points to \"Charts on GitHub Pages\", not \"Commit\ncomment\".\n- `action.yml`: `tool` list adds `jmh` and `benchmarkluau` (already in\n`action-types.yml` and the code); `github-token` no longer claims a PAT\nis needed for public repositories. Both show on the Marketplace.\n\n**Examples**\n- Cache example and `minimal.yml`: the static key `${{ runner.os\n}}-benchmark` is written once and never updated, because `actions/cache`\ndoes not overwrite an existing key. Now a per-commit key with\n`restore-keys`, so each run restores the latest data and saves a new\nentry. Removed the trailing comment announcing a step that did not\nexist.\n- `actions/checkout@v7`, `actions/setup-go@v7`, `actions/cache@v6` in\nthe examples, matching the repo's workflows and the current releases.\n- Manual push uses `git push origin gh-pages:gh-pages` with the checkout\ncredentials instead of putting the token in a URL.\n- Units typo: \"iter/ns\" → \"ns/iter\".\n- Custom tool names written as `customBiggerIsBetter` /\n`customSmallerIsBetter`.\n- `@rhysd` → `@ktrz` as the example cc user.\n\n**Links**\n- Luau: link moved to `luau-lang/luau`; \"Coming soon\" and the `#` link\nreplaced by \"supported, no example yet\".\n- Catch2 setup link → `examples/catch2/README.md`; added Catch2 v2 and\nCriterion.rs, which have example READMEs (JMH has none, so no link).\n- `[BenchmarkTools.jl]` → `JuliaCI/BenchmarkTools.jl` (was\n`BaseBenchmarks.jl`).\n- Benchmark.Net workflow link → `benchmark-action`.\n\n## Not changed on purpose\n- Which tools are bigger- or smaller-is-better and the alert-direction\nwording: being rewritten in #365.\n- Screenshots hosted in `rhysd/ss`: separate PR.\n\n## Risks\n- `minimal.yml` cache keys change, so the first run after merge restores\nnothing for the minimal example. The old entry had not been updated\nsince its first save, so no real history is lost.\n- `required: false` on three inputs only changes metadata shown on the\nMarketplace and in editors.\n\nThanks to @miparnisari (#198: per-commit cache key, `@ktrz` example\nuser).\n\n**When squash-merging, keep the `Co-authored-by` trailers in the commit\nmessage.**\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214570&installation_model_id=459970&pr_number=411&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F411&variant=show_it_working&signature=8950e670b8129d44ca746a63b8d622c29b6d67db816773fcb454ab63882b41b7\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/411?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->\n\nCo-authored-by: Maria Ines Parnisari <maria.inesparnisari@okta.com>",
          "timestamp": "2026-12-30T14:52:41+01:00",
          "tree_id": "468afde8544c5401522aacd6798c237c57b60e5c",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c673e062078b14f66481365bd86639e24ff0bcf7"
        },
        "date": 1798638824597,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 178.9,
            "unit": "ns/op",
            "extra": "6409394 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 21997,
            "unit": "ns/op",
            "extra": "54634 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 22057,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "54788 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 22057,
            "unit": "ns/op",
            "extra": "54788 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "54788 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798641453109,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 209.6,
            "unit": "ns/op",
            "extra": "5500141 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 26005,
            "unit": "ns/op",
            "extra": "45441 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 25668,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "47134 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 25668,
            "unit": "ns/op",
            "extra": "47134 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "47134 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f072976f2753933d7231da24a1e01cbe4b004567",
          "message": "fix: take the pull request commit date from the checked-out commit (#327) (#343)\n\n## The bug\n\nFor `pull_request` events the action built the commit from\n`pull_request.head` and took its timestamp from\n`pr.head.repo.updated_at`. That is the time the repository's metadata\nlast changed, not the time of any commit. For a PR from a fork it can be\nmonths old, so the tooltip showed a date that had nothing to do with the\nbenchmarked code.\n\nThe `pull_request` payload carries no commit date at all: `head` has\nonly the sha, ref, user and repository. The other repository timestamps\n(`pushed_at`, `created_at`) describe the whole fork, not this PR;\n`pushed_at` changes when any branch of the fork is pushed.\n\n## The fix\n\nThe commit that was actually benchmarked is the one checked out. With\nthe default `actions/checkout` on `pull_request` that is the merge\ncommit of the PR, and with a head-ref checkout it is `pr.head.sha`\nitself. So for `pull_request` and `pull_request_target` payloads:\n\n- HEAD is `pr.head.sha`, or a merge commit with `pr.head.sha` as a\nparent → the committer date of HEAD (`git log -1 --format=%cI HEAD`).\n- Anything else → the timestamp is left undefined.\n\nUndefined rather than a guess, because the timestamp is display-only: it\nis shown in the chart tooltip and nothing sorts or compares by it. The\ntime of the run is already stored separately in each entry's `date`. A\nmade-up value (the current time, `updated_at`, `pushed_at`) would look\nauthoritative while being wrong. `Commit.timestamp` was already\noptional.\n\nThere is no GitHub API call and `github-token` is no longer used for\nthis.\n\nThe check lives in `src/commit/classifyHeadCommit.ts` and returns one of\nthree states, so the timestamp and the warning come from the same check:\n\n- `pull-request`: HEAD is the head or merge commit → date.\n- `other`: git works but HEAD is something else → no date, plus a\nwarning.\n- `unknown`: git cannot answer (not a repository, a command fails) → no\ndate, `core.debug` only.\n\n## The warning\n\nWhen HEAD is a different commit, the results are still recorded under\n`pr.head.sha`, although that is not what was benchmarked. That is worth\ntelling the user, so the action logs once:\n\n> The checked-out commit (1111111) is neither this pull request's head\ncommit (abcdef0) nor its merge commit, so the benchmark results are\nrecorded under the pull request's head commit without a commit date. See\nhttps://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date\n\nIt is a warning and not a failure: the run still produced valid results,\nand the common cause is `pull_request_target`, where checking out the\nbase branch is the safe default. The text deliberately does not tell\nusers to check out the PR head, because under `pull_request_target` that\nis the unsafe pattern.\n\n## Things worth a look\n\n- **Committer date, not author date.** A rebased or amended commit keeps\nits old author date. The committer date is when the commit took its\ncurrent form.\n- **Shallow clones.** In a depth-1 checkout, `git log --format=%P` shows\nno parents for HEAD, because the merge commit is the shallow boundary.\nThe parent check reads `git cat-file -p HEAD`, which still lists them.\n- **Tooltip.** `default_index_html.ts` now shows `<date> committed by\n@user` only when there is a date, and `committed by @user` otherwise, so\na missing date never renders as `undefined`. An `index.html` already on\na user's GitHub Pages branch is not regenerated, so existing pages show\n`undefined committed by` for such entries until the file is recreated.\n- **README.** A short caveat, \"Pull request commit date\", explains where\nthe date comes from and what the warning means. The warning links to it.\n\n@henrikingo's comment pointed to the merge-commit approach: take the\ndate from the locally checked-out merge commit of the PR.\n\nFixes #327",
          "timestamp": "2026-12-30T21:50:25+01:00",
          "tree_id": "826203a8b0b36796a6d4bcf8c112375956abc047",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/f072976f2753933d7231da24a1e01cbe4b004567"
        },
        "date": 1798663905867,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 177.9,
            "unit": "ns/op",
            "extra": "6944631 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 21277,
            "unit": "ns/op",
            "extra": "55692 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 21000,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "56617 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 21000,
            "unit": "ns/op",
            "extra": "56617 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "56617 times\n2 procs"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "110921f6f959c90e8facb7409ba551b8231c2b6e",
          "message": "ci: run the Blacksmith example jobs in parallel (#422)\n\n## What\n\nThe Blacksmith job in each example workflow no longer waits for the\nGitHub-hosted job (`needs: benchmark` removed). Its `if:` drops\n`!cancelled()`, which only existed so the job would still run after a\nfailed `needs` job, leaving `github.event_name != 'pull_request'`.\n\n## Why this is safe\n\n- The action already retries a rejected auto-push to gh-pages (fetch,\nre-apply, up to 10 attempts), so two jobs pushing at once are handled.\n- The two series write to separate `benchmark-data-dir-path` and `name`\nvalues, so they do not touch the same data.\n- No other job in these workflows depended on the chain.\n\n## Trade-offs\n\n- Concurrent pushes now exercise the retry path, so retry messages may\nshow up in the logs.\n- A push that fails all retries turns the job red.\n\n## Benefit\n\nWall time per workflow is the slower of the two jobs instead of their\nsum.\n\nThe Blacksmith jobs are skipped on `pull_request`, so the parallel push\npath only runs after merge.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801255867&installation_model_id=459970&pr_number=422&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F422&variant=prove_it_works&signature=410914da526648fbd64aef9c8d3f3a13ca5378fe4321ce297c46a8a54b185264\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/422?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T21:57:02+01:00",
          "tree_id": "a34ee416993b2efd3388aa5e5e7e6304ba46122d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/110921f6f959c90e8facb7409ba551b8231c2b6e"
        },
        "date": 1798664246508,
        "tool": "go",
        "benches": [
          {
            "name": "BenchmarkFib10",
            "value": 186.4,
            "unit": "ns/op",
            "extra": "6300652 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20",
            "value": 23017,
            "unit": "ns/op",
            "extra": "52245 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric",
            "value": 23190,
            "unit": "ns/op\t         4.000 auxMetricUnits",
            "extra": "52992 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - ns/op",
            "value": 23190,
            "unit": "ns/op",
            "extra": "52992 times\n2 procs"
          },
          {
            "name": "BenchmarkFib20WithAuxMetric - auxMetricUnits",
            "value": 4,
            "unit": "auxMetricUnits",
            "extra": "52992 times\n2 procs"
          }
        ]
      }
    ],
    "Catch2 Benchmark (Blacksmith)": [
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b",
          "message": "ci: add a Blacksmith series to the benchmark example workflows (#392)\n\nRuns the benchmark example workflows on Blacksmith as well, stored as a\nseparate series, so run-to-run stability can be compared with the\nGitHub-hosted runners.\n\n**What runs where**\n\n- The existing jobs stay on `ubuntu-latest` with the same check names,\nseries names, data paths and alert settings.\n- Each example workflow gets a second job on\n`blacksmith-2vcpu-ubuntu-2404`, a fixed size. Unit tests, lint and the\nrest of CI are unchanged.\n- The Blacksmith jobs run on pushes to master only, never on pull\nrequests.\n\n**Separate series**\n\n- Series names get a ` (Blacksmith)` suffix, and the data goes to\n`dev/bench/blacksmith` on the same `gh-pages` branches, including the\nseparate results repository.\n- The examples that use a cache instead of `gh-pages` get their own\ncache key and path.\n- Alerts stay on the GitHub series only.\n\n**Trade-offs and risks**\n\n- **Prerequisite:** the Blacksmith GitHub app must be installed on the\n`benchmark-action` org with access to this repository. Otherwise these\njobs queue forever.\n- The Blacksmith job waits for the GitHub job, so the two do not race to\npush `gh-pages`. It still runs if the GitHub job fails, because skipping\nit after a noisy GitHub run would bias the comparison. Different\nworkflows can still collide, as they do today, and rely on the action's\npush retry.\n- Both series grow only when master moves, so it takes a number of\nmerges before the variation numbers mean much.\n- The cache-based examples use a fixed cache key, so their stored data\ndoes not grow after the first save. The stability comparison comes from\nthe `gh-pages` series.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136793&installation_model_id=459970&pr_number=392&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F392&variant=prove_it_works&signature=463e8b3a958ea0971bda236938b735819c72ba04ee40298374c18dafb9b5fc80\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/392?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T13:42:58+01:00",
          "tree_id": "1c81c6e1cb1726716c23c256c9b5cbd131ecf020",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b"
        },
        "date": 1798548254354,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 45.5275,
            "range": "± 1.60834",
            "unit": "ns",
            "extra": "100 samples\n449 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 4.01757,
            "range": "± 170.243",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "08bae515c70f59db6213a534f030c63964540d6b",
          "message": "feat(config): add benchmark-commit input (#391)\n\n### Description\n\n**What changes for users**\n\n- New optional input `benchmark-commit`: the id of the commit that was\nbenchmarked, for when that is not the commit that triggered the\nworkflow. It works with every tool. Without it, nothing changes.\n- The id is stored in the benchmark data as `benchmarkCommit: { id }`,\nnext to `commit`.\n- The chart shows this id on the x-axis and as the tooltip title.\n- The previous result to compare with is the last one with a different\nbenchmarked commit. Results without `benchmarkCommit`, including all\nexisting data, use `commit`.\n- A value that is not 7 to 40 hexadecimal characters fails the run with\na clear error.\n\n```yaml\n- name: Read the benchmarked commit\n  id: benchmarked\n  run: echo \"commit=$(jq -r .commit_info.id output.json)\" >> \"$GITHUB_OUTPUT\"\n- name: Store benchmark result\n  uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    benchmark-commit: ${{ steps.benchmarked.outputs.commit }}\n```\n\n**Why**\n\nIn #227 the benchmarks run in a closed repository, which pushes\n`output.json` to a public one where this action runs. The action stored\nthe commit that added the file. `ref` cannot fix that: a push event\nignores it, and on `workflow_dispatch` it is looked up in the public\nrepository, where the benchmarked commit does not exist.\n\n**Decisions and trade-offs**\n\n- `commit` keeps its meaning, the triggering commit. Commit comments and\nchart links need a commit that exists in this repository.\n- An explicit input instead of reading the id from the pytest output: it\nworks for every tool, and stored ids do not change for existing pytest\nusers.\n- Comments and the job summary are unchanged, so their tables still show\nthe triggering commits. Two benchmarked commits stored from the same\ntriggering commit therefore show the same id in both columns.\n- The chart tooltip still shows the message, time and committer of the\ntriggering commit, because only the id of the benchmarked commit is\nknown.\n- Ids are compared exactly, apart from upper and lower case. A short and\na full id of the same commit count as different commits; the README says\nto always use the same length.\n\n**Worth checking**\n\n- The action never overwrites an existing `index.html`, so current users\nsee the new chart label only after deleting that file or changing their\nown version. The README explains this.\n- The condition in `addBenchmarkEntry.ts`, which decides which result\nalerts and comments compare with.\n\nPart of #227\nRelated: #93\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136488&installation_model_id=459970&pr_number=391&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F391&variant=show_it_working&signature=c73ca99637883be93c341a3a89c518ac1fa718fbbf199e56d77f4d82323706ff\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/391?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T14:01:59+01:00",
          "tree_id": "e2538bd4899a030d5b9159629d4d10a8af4f9f58",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/08bae515c70f59db6213a534f030c63964540d6b"
        },
        "date": 1798549399964,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 48.0501,
            "range": "± 2.93931",
            "unit": "ns",
            "extra": "100 samples\n439 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 4.03245,
            "range": "± 211.584",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9188647ed74a2eb38233039b1b0191ddab0ba58d",
          "message": "chore(deps-dev): bump @babel/core from 7.23.9 to 7.29.7 (#369)\n\nBumps\n[@babel/core](https://github.com/babel/babel/tree/HEAD/packages/babel-core)\nfrom 7.23.9 to 7.29.7.\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/babel/babel/releases\">@​babel/core's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v7.29.7 (2026-05-25)</h2>\n<p>Re-release all packages with npm provenance attestations</p>\n<h2>v7.29.6 (2026-05-25)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18014\">#18014</a>\nCatchup source map position in preserveFormat (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18001\">#18001</a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>, <code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17998\">#17998</a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a href=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 3</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n<li>Mateusz Burzyński (<a\nhref=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n<li>Nicolò Ribaudo (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n<h2>v7.29.5 (2026-05-05)</h2>\n<h4>:house:  Internal</h4>\n<ul>\n<li><code>babel-preset-env</code>\n<ul>\n<li>Update <code>@babel/*</code> dependencies</li>\n</ul>\n</li>\n</ul>\n<h2>v7.29.4 (2026-05-05)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-plugin-transform-modules-systemjs</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17974\">#17974</a>\n[7.x backport]fix(systemjs): improve module string name support (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 1</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n<h2>v7.29.3 (2026-04-30)</h2>\n<h4>:eyeglasses: Spec Compliance</h4>\n<ul>\n<li><code>babel-parser</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17923\">#17923</a>\nSupport flow extends bound (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-helper-create-class-features-plugin</code>,\n<code>babel-plugin-proposal-decorators</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17931\">#17931</a>\nfix(decorators): replace super within all removed static elements (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-register</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17915\">#17915</a> Fix\nthread synchronization issues in <code>@babel/register</code> (<a\nhref=\"https://github.com/liuxingbaoyu\"><code>@​liuxingbaoyu</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-compat-data</code>,\n<code>babel-plugin-bugfix-safari-rest-destructuring-rhs-array</code>,\n<code>babel-preset-env</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17788\">#17788</a> Add\nbugfix plugin for Safari array rest destructuring bug (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:nail_care: Polish</h4>\n<ul>\n<li><code>babel-parser</code></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/babel/babel/commit/4fba7541180bf5f58256d8e358b544e3831ad090\"><code>4fba754</code></a>\nv7.29.7</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/04ea6b27fdac8f40c3481aec2080ac9678779509\"><code>04ea6b2</code></a>\nv7.29.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99f498a9b9fa0b900d603fbe8f6601bb3b9e42bb\"><code>99f498a</code></a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/18001\">#18001</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/feba0a3654c596bd369d1ef1231f5d56666d56dc\"><code>feba0a3</code></a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17998\">#17998</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/aa8394e454337d118ac3d40bfa3ee1a3cb3f3ed2\"><code>aa8394e</code></a>\nv7.29.0</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/ad0d03f0c92404a60ec6b1c12f15febd38e2397a\"><code>ad0d03f</code></a>\n[7.x backport] feat: Allow specifying startLine in code frame (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17739\">#17739</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/d7f400889567ae18ef9ac41b024b5120f6060e17\"><code>d7f4008</code></a>\nv7.28.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/e130225028e93e106135586f344cfa44c4aac847\"><code>e130225</code></a>\nPolish(standalone): improve message on invalid preset/plugin (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17606\">#17606</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99dcba5e71de3bd81ce14077cfa5b6df58e9b177\"><code>99dcba5</code></a>\nchore: enable some ts-eslint rules (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17592\">#17592</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/c92c4919771105140015167f25f7bacac77c90d9\"><code>c92c491</code></a>\nImprove Unicode handling in code-frame tokenizer (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17589\">#17589</a>)</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/babel/babel/commits/v7.29.7/packages/babel-core\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for <code>@​babel/core</code> since your current version.</p>\n</details>\n<br />\n\n\n[![Dependabot compatibility\nscore](https://dependabot-badges.githubapp.com/badges/compatibility_score?dependency-name=@babel/core&package-manager=npm_and_yarn&previous-version=7.23.9&new-version=7.29.7)](https://docs.github.com/en/github/managing-security-vulnerabilities/about-dependabot-security-updates#about-compatibility-scores)\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:41:35+01:00",
          "tree_id": "7d9b3beb4b7efa8b785dfdfaf77a13c5ebafb567",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/9188647ed74a2eb38233039b1b0191ddab0ba58d"
        },
        "date": 1798551801390,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 38.6943,
            "range": "± 0.943732",
            "unit": "ns",
            "extra": "100 samples\n442 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.45985,
            "range": "± 324.975",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c679a8149489e87a4a23303529a90c8548c4efcb",
          "message": "chore(deps): bump esbuild and tsx (#356)\n\nBumps [esbuild](https://github.com/evanw/esbuild) to 0.28.1 and updates\nancestor dependency [tsx](https://github.com/privatenumber/tsx). These\ndependencies need to be updated together.\n\nUpdates `esbuild` from 0.27.7 to 0.28.1\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/releases\">esbuild's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();</p>\n<p></code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Changelog</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/blob/main/CHANGELOG.md\">esbuild's\nchangelog</a>.</em></p>\n<blockquote>\n<h2>0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();<br />\n</code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/bb9db84c02433fbe37b3509f53f9f3e3cc48725e\"><code>bb9db84</code></a>\npublish 0.28.1 to npm</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/9ff053e53b8eeb990f59355dbea365277ac45ee2\"><code>9ff053e</code></a>\nsecurity: add integrity checks to the Deno API</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/0a9bf2135b67c7e28989a5ba19f0f000805a5ab5\"><code>0a9bf21</code></a>\nenforce non-negative size in gzip parser</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/e2a1a7132058ee067fe736eac15f695861b8654e\"><code>e2a1a71</code></a>\nsecurity: forbid <code>\\\\</code> in local dev server requests</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/83a2cbfc35809f4fd5152da59572d7bed7739d78\"><code>83a2cbf</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>:\ndon't inline <code>using</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/308ad745d824c77bc607603451b257d0f2fd9a38\"><code>308ad74</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4471\">#4471</a>:\nrenaming of nested <code>var</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/f013f5f99a015bce92ec48d49181d4ad3177b29b\"><code>f013f5f</code></a>\nfix some typos</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/aafd6e48b1088336a5f5a17e930be7e840d43d8c\"><code>aafd6e4</code></a>\nchore: fix some minor issues in comments (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4462\">#4462</a>)</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/15300c30b5e22f7cfcbed850c246d35095658386\"><code>15300c3</code></a>\nfollow up: cjs evaluation fixes</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/1bda0c31d7697c0af44b3ab39b81e599e559a395\"><code>1bda0c3</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4467\">#4467</a>:\nesm evaluation fixes</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/evanw/esbuild/compare/v0.27.7...v0.28.1\">compare\nview</a></li>\n</ul>\n</details>\n<br />\n\nUpdates `tsx` from 4.21.0 to 4.22.4\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/privatenumber/tsx/releases\">tsx's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v4.22.4</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.3...v4.22.4\">4.22.4</a>\n(2026-05-31)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\">1ce8463</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.4\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.3</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.2...v4.22.3\">4.22.3</a>\n(2026-05-19)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>decode typed loader source (<a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\">dce02fc</a>)</li>\n<li>preserve entrypoint with TypeScript preload hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\">68f72f3</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.3\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.2</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.1...v4.22.2\">4.22.2</a>\n(2026-05-18)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>preserve CJS JSON require in ESM hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\">35b700b</a>)</li>\n<li>preserve named exports from CommonJS TypeScript (<a\nhref=\"https://github.com/privatenumber/tsx/commit/11de737dae1fb9dae28db3716df5b1a7e1a6a089\">11de737</a>)</li>\n<li>support module.exports require(esm) interop (<a\nhref=\"https://github.com/privatenumber/tsx/commit/cf8f19918e4e0a0dc5ee5c52d8cc15e5e22d7c49\">cf8f199</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.2\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.1</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.0...v4.22.1\">4.22.1</a>\n(2026-05-17)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve tsconfig path aliases containing a colon (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/780\">#780</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/6979f28810829dc79ec9baf406e162a18b65ab4b\">6979f28</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.1\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\"><code>1ce8463</code></a>\nfix: resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\"><code>dce02fc</code></a>\nfix: decode typed loader source</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\"><code>68f72f3</code></a>\nfix: preserve entrypoint with TypeScript preload hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/69455cfefbfe71100a3c58d3ce7cea42445d9113\"><code>69455cf</code></a>\ntest: cover package exports for ambiguous ESM reexports</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\"><code>35b700b</code></a>\nfix: preserve CJS JSON require in ESM hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/ef807dba6832260fb4cafd78d81f5469a733966b\"><code>ef807db</code></a>\nchore: update testing dependencies</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/3917090d4f61863ea6ea16e4a9a3722a112cc3f7\"><code>3917090</code></a>\ntest: document compatibility test taxonomy</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/de8113ffa8edbcd4e05fa218324c3e8c2a4afdbe\"><code>de8113f</code></a>\nrefactor: centralize Node capability facts</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/c1f62db45ada60b24ceb3dfdf7f64173d9a15396\"><code>c1f62db</code></a>\ntest: consolidate tsconfig path edge coverage</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/4e08174ec10276ac71c9a69eb28426ad702d0c76\"><code>4e08174</code></a>\ntest: consolidate loader hook coverage</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.21.0...v4.22.4\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for tsx since your current version.</p>\n</details>\n<br />\n\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:49:48+01:00",
          "tree_id": "27ba489d0b921fc96b665b73acb20e8e85fa6a1d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c679a8149489e87a4a23303529a90c8548c4efcb"
        },
        "date": 1798552263087,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 39.8441,
            "range": "± 0.961058",
            "unit": "ns",
            "extra": "100 samples\n436 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.5143,
            "range": "± 143.125",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ffb619ef3cc67b7f01fd607a991f1888c309def",
          "message": "chore(deps): bump zod, markdown-it, brace-expansion, cross-spawn and js-yaml (#397)",
          "timestamp": "2026-12-29T15:02:29+01:00",
          "tree_id": "c0c351914e5e6dd1257d382c9484e062d028f517",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/8ffb619ef3cc67b7f01fd607a991f1888c309def"
        },
        "date": 1798553028841,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 42.3998,
            "range": "± 0.762526",
            "unit": "ns",
            "extra": "100 samples\n431 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.65282,
            "range": "± 329.722",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d1a33ab636bc83327385b54237d23a68297beead",
          "message": "feat(config): add tool-options.pytest.use-commit-info (#393)\n\n### Description\n\n**What changes for users**\n\nNew opt-in option `use-commit-info` for the `pytest` tool, off by\ndefault. pytest-benchmark writes the id of the current commit and the\ntime the benchmarks ran to its JSON output. With the option on, the\naction stores:\n\n- `commit_info.id` as the benchmarked commit, so no extra step is needed\nto read it and pass it to `benchmark-commit`\n- `datetime` as the `date` of the result, instead of the time the action\nran\n\n```yaml\n- uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    tool-options: |\n      pytest:\n        use-commit-info: true\n```\n\n**Which commit is used**\n\n1. The `benchmark-commit` input, when it is set.\n2. `commit_info.id` from the pytest output, when the option is on and\nthe id is a full commit id of 40 hexadecimal characters.\n3. Otherwise no benchmarked commit is stored, as today.\n\n**Which date is used**\n\n1. `datetime` from the pytest output, when the option is on and the\nvalue is a full, valid timestamp. This also applies when\n`benchmark-commit` is set.\n2. Otherwise the time the action runs, as today.\n\nA `datetime` without a timezone is read as UTC, because older\npytest-benchmark versions write UTC without saying so.\n\n**What stays on the triggering commit**\n\nCommit comments, the job summary, chart links, and the message, time and\ncommitter in the chart tooltip. Only the id is read from `commit_info`,\nnot its commit times.\n\n**Trade-offs and risks**\n\n- **Do not enable it when the benchmarks run in a different repository\nor submodule from the code being tested.** `commit_info` then describes\nthe repository of the benchmarks, so every result gets the same commit\nuntil that repository changes. Results with the same commit are not\ncompared with each other, so comparisons and alerts silently stop. The\nREADME warns about this, and it is why the option is off by default.\n- An id that cannot be used, such as `unversioned`, `unknown` or a short\nid, is ignored without an error or a log message. An invalid\n`benchmark-commit` input still fails the run: that value was given on\npurpose, while pytest-benchmark writes these placeholders itself when it\nfinds no repository.\n- A missing or invalid `datetime` also falls back without an error or a\nlog message.\n- Results stay in the order in which they are stored. Storing an older\npytest output later gives it an earlier `date` than the result before\nit, but does not move it in the chart or change which result it is\ncompared with.\n\nCloses #227\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?claim=Prove+that+a+short+or+placeholder+commit+id+is+ignored&expires=1801138345&installation_model_id=459970&pr_number=393&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F393&variant=claim&signature=6361093010697e53188e91ff6d6fb26548e26f600c11048199d6dfd00d38d8ed\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/light.svg\"><img\nalt=\"Prove that a short or placeholder commit id is ignored\"\nsrc=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"\nwidth=\"380\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/393?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T15:16:05+01:00",
          "tree_id": "0d62db2ebaeef520ec418c0b5d653eff85b1bba8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d1a33ab636bc83327385b54237d23a68297beead"
        },
        "date": 1798553842674,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 39.6826,
            "range": "± 1.82141",
            "unit": "ns",
            "extra": "100 samples\n447 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.36068,
            "range": "± 109.437",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d99160e9d42d6cf8542c12634580f75f473f38f5",
          "message": "chore(deps): bump @actions/github to 8.0.1 (#398)\n\n## Change\n\nBumps `@actions/github` from 5.1.1 to 8.0.1. This is a **runtime**\ndependency: `scripts/prepare-release.sh` ships production `node_modules`\non the release branch, so this changes what the action runs.\n\nReplaces #345, #341 and #340.\n\n## Why 8 and not 9\n\n`@actions/github` 9.x is ESM-only. This repo compiles to CommonJS, and\n`require('@actions/github')` on 9.x fails with\n`ERR_PACKAGE_PATH_NOT_EXPORTED`. 8.0.1 still ships a CommonJS entry. It\npulls in the ESM-only `@octokit/*` v7+ packages, and Node 24 (`using:\nnode24`) loads those through `require()` without problems.\n\nThis also clears the 6 moderate `@octokit/*` ReDoS advisories, so `npm\naudit --omit=dev` now reports 0 vulnerabilities.\n\n## Jest change\n\nJest's module loader cannot `require()` ESM, so any suite that loads the\nreal `@actions/github` broke. Today that is\n`test/extractGoResult.spec.ts`: it imports `src/extract.ts`, and\n`src/extract.ts` imports `@actions/github`. The other suites mock the\nmodule.\n\n`jest.config.js` now transforms only the ESM-only packages in that\ndependency chain (`@octokit/*`, `before-after-hook`,\n`universal-user-agent`, `json-with-bigint`, `content-type`) with\n`babel-jest` and `@babel/plugin-transform-modules-commonjs`. This adds\none devDependency, on 7.x to match the `@babel/core` 7 that Jest 29\nships with. TypeScript still goes through ts-jest with full\ntype-checking. The config moves from the deprecated `globals['ts-jest']`\nto the `transform` form.\n\nWhy not the alternatives:\n- **A second ts-jest entry for `.js`:** ts-jest caches one config per\nJest config, so a second entry silently reuses the first one's options.\n- **`isolatedModules` on the single ts-jest entry:** it works, but it\nwould turn off type-checking for every spec.\n- **Moving `extractGoResult` out of `extract.ts` to avoid the import:**\nit would only fix the one spec, and the next suite that loads the real\nmodule would break the same way.\n\nTrade-off: if a future `@actions/github` release adds a new ESM-only\ntransitive package, the list needs that package added. The failure is\nloud: \"Cannot use import statement outside a module\", naming the\npackage.\n\n## Source changes\n\nNone. `src/` compiles against the 8.x types unchanged.\n\n## Runtime checks (no network, dummy token)\n\nThese were run against the built `dist`, once with the full dev tree and\nonce with a fresh `npm ci --omit=dev` copy, which mirrors what is\nreleased:\n- `getOctokit('dummy').rest.repos.getCommit`,\n`repos.createCommitComment`, `pulls.listReviews`, `pulls.createReview`\nand `pulls.updateReview` are all functions.\n- Every built module that imports `@actions/github` loads through\n`require()`. These are `extract`, `write`, `git`,\n`comment/leavePRComment`, `comment/leaveCommitComment` and\n`comment/findExistingPRReviewId`.\n- With a stubbed `request` hook, `repos.getCommit` and\n`pulls.createReview` resolve to the expected routes. This exercises the\nrequest pipeline without sending anything.\n- `node dist/src/index.js` with no inputs gets past module loading and\nfails on input validation, as expected.\n\nCI's example jobs use a real token, and they exercise the commit comment\nand PR review calls end to end.",
          "timestamp": "2026-12-29T15:33:19+01:00",
          "tree_id": "29e0eef433a0f4a110dcbe2ae7d153bb9177b2d7",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d99160e9d42d6cf8542c12634580f75f473f38f5"
        },
        "date": 1798554921645,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 44.6248,
            "range": "± 1.22413",
            "unit": "ns",
            "extra": "100 samples\n454 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.43563,
            "range": "± 76.5195",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "moymoymox@gmail.com",
            "name": "Motoyuki Kimura",
            "username": "mox692"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ca7b1be96b34235866a2c9626e6d6b6279222aef",
          "message": "chore: update `gh-pages-branch` description (#313)\n\nBased on other examples in the README, this doesn't seem to be a\nrequired field.",
          "timestamp": "2026-12-29T15:41:51+01:00",
          "tree_id": "c221da3fcdd2a22ebe7702e0e918a296c3371c0e",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ca7b1be96b34235866a2c9626e6d6b6279222aef"
        },
        "date": 1798555419275,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 43.984,
            "range": "± 1.51693",
            "unit": "ns",
            "extra": "100 samples\n429 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 4.20121,
            "range": "± 164.784",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "epompeii@protonmail.com",
            "name": "Everett Pompeii",
            "username": "epompeii"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd624f1228ba60e5525920052902c31eadd5483f",
          "message": "docs: add Bencher to Related actions (#237)\n\nHey `github-action-benchmark` team,\nThank you for creating and maintaining this GitHub Action! \nA couple of years ago, I needed to track performance in CI.\nUnfortunately, I was not able to use GitHub, and it needed to work\non-prem. So I had to roll my own solution. This eventually grew to be a\ntool called [Bencher](https://github.com/bencherdev/bencher).\n\nThe backend for Bencher is an open source API server with auth, so it\ncan handle a couple of things that this action cannot, like safely\nbenchmarking pull requests from forks, tracking multiple branches\nside-by-side, etc.\n\nIf you all would prefer to not merge this PR, I would totally\nunderstand. Thank you again for all the hard work.\nYou all's test files have been super helpful for building out the\nbenchmark harness adapters in Bencher.\nI have a shoutout to you all [at the bottom of this\nsection](https://bencher.dev/docs/reference/prior-art/#benchmark-tracking-tools)\nas a thank you!",
          "timestamp": "2026-12-29T15:45:07+01:00",
          "tree_id": "bfaebd47c6668bba39c348021df214484feb3256",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/fd624f1228ba60e5525920052902c31eadd5483f"
        },
        "date": 1798555594066,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 40.9934,
            "range": "± 0.64268",
            "unit": "ns",
            "extra": "100 samples\n479 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.6096,
            "range": "± 105.277",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e",
          "message": "fix: decide bigger-is-better from the result unit (#365) (#410)\n\n## Problem\n\nThe direction of the comparison was fixed per tool. JMH and Go were\nalways treated as smaller-is-better, so JMH Throughput mode (`ops/s`,\n`ops/ms`, …) and Go rate metrics (`MB/s`) were judged backwards: alerts\nfired when throughput improved and stayed silent when it dropped.\n\nThis happened in our own CI: run 50800225224 failed on the JMH example\nbecause throughput doubled (1969458551 → 4084543212 ops/s) and was\nreported as \"2.07x worse\".\n\n## Change\n\nThe direction now comes from each result's unit, for every tool. The\nlogic lives in `src/direction/`, and `getRatio` in `write.ts` calls\n`isBiggerBetter(tool, current.unit)`. `getRatio` is the only place that\nuses the direction: the alert check, the PR/commit comment ratio column\nand the job summary all go through it. The chart page does not use it.\n\nRule, applied to the unit after `canonicalizeUnit` (trimmed, lowercased,\n`µs`/`μs` → `us`):\n\n- **Rate**: `<anything>/<time>` → bigger is better. Examples: `ops/s`,\n`ops/us`, `iter/sec`, `MB/s`, `req/s`.\n- **Time**: `<time>` or `<time>/<anything>` → smaller is better.\nExamples: `ns`, `ms`, `ns/iter`, `ns/op`, `s/op`.\n- The time units are `s`, `sec`, `second(s)`, `ms`, `us`, `ns`, `min`,\n`h`.\n\n## Exceptions and fallback\n\n- `customBiggerIsBetter` and `customSmallerIsBetter` ignore the unit.\nThe user picked the direction explicitly.\n- Any other unit (`B/op`, `allocs/op`, `cycles/iter`, empty, Go's\ncombined multi-metric strings) falls back to the tool's previous\ndefault. Everything that is not a rate or a time behaves exactly as\nbefore.\n\nThe ratio uses the current result's unit. `normalizeBenchmarkResult` has\nalready converted that result to the previous unit when the two are\nconvertible, so both values share a unit. Unit normalization itself is\nunchanged.\n\n## Behaviour change users may notice\n\n- Alerts for JMH throughput benchmarks and Go rate metrics (`MB/s` etc.)\nflip to the correct direction. A drop now alerts, and an improvement no\nlonger does.\n- A `pytest` or `benchmarkjs` result with a time unit would now be\nsmaller-is-better. Their extractors emit rate units, so nothing should\nchange in practice.\n- Risk: a unit that looks like a rate but is not meant to be\nbigger-is-better would flip. The custom tools remain the escape hatch.\n\nThe README gets a short \"Which direction is worse\" subsection under\n`alert-threshold`.\n\nFixes #365. Supersedes #366 and #374. Thanks to @lixiaoyong01 (#366) and\n@Boulea7 (#374) for the reports and the first fixes, which shaped this\none.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214565&installation_model_id=459970&pr_number=410&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F410&variant=prove_it_works&signature=57d2e94724ee13a39e5dae7be75f6862ff7cf5f98d3c49e3756b19ccdf86b648\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/410?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:38:14+01:00",
          "tree_id": "90757010265f1a35474165203d6c9d0b441a369b",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e"
        },
        "date": 1798627203692,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 43.8217,
            "range": "± 7.06173",
            "unit": "ns",
            "extra": "100 samples\n452 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.79864,
            "range": "± 155.517",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "24475e853f4068f010f37c87c79dca282565ecbf",
          "message": "docs: add a contribution policy for AI-assisted pull requests (#413)\n\n## What\n\nAdds a short contribution policy in three places:\n\n- `CONTRIBUTING.md`: a \"Before you open a pull request\" section at the\ntop (link an accepted issue, you are responsible for AI-assisted code,\nno mass submissions).\n- `.github/pull_request_template.md`: a short template with a `Closes #`\nline and a checklist that restates the policy.\n- `AGENTS.md`: a first line pointing AI agents at `CONTRIBUTING.md`, so\nthe rules reach tools that only read agent instructions.\n\n## Why\n\nThe repo is getting a stream of mass-produced AI-generated PRs from\naccounts that open on the order of a hundred PRs a month across dozens\nof repos, racing to \"fix\" fresh issues. For example, #400 arrived about\n7 hours after issue #390 was opened. Maintainers currently have no\nwritten basis for closing these, and contributors have no written\nexpectation to meet.\n\nThe wording and structure follow TanStack/ai: a rule in\n`CONTRIBUTING.md`, a checklist item in the PR template, and a pointer at\nthe top of `AGENTS.md`.\n\n## Trade-offs\n\n- The policy is about responsibility, not a ban: AI tools are explicitly\nallowed as long as the author understands, tests and verifies the\nchange.\n- Requiring an accepted issue (`help wanted` label, or a maintainer's\nagreement) adds a step for drive-by contributors; unsolicited PRs may be\nclosed without review. That is the intended filter.\n- The `help wanted` label already exists in the repo. No code changes.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217828&installation_model_id=459970&pr_number=413&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F413&variant=show_it_working&signature=63fc8d5607a66a53bf9796a21635398f0e98fc5853370a9271a900a53e1abf94\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/413?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:45:41+01:00",
          "tree_id": "bc0200a81f118f81f8419cacc50d23e340f2b2a8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/24475e853f4068f010f37c87c79dca282565ecbf"
        },
        "date": 1798627655347,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 45.1676,
            "range": "± 1.25057",
            "unit": "ns",
            "extra": "100 samples\n430 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.55177,
            "range": "± 163.219",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08",
          "message": "fix: report a missing external JSON file as a notice (#193) (#412)\n\nA missing `external-data-json-path` file is now reported with\n`core.notice` instead of `core.warning`. The message says the empty\nstart is expected on the first run and points at the input if it recurs.\nThe underlying error moves to `core.debug`. Behaviour is otherwise\nunchanged: the action still starts from empty data.\n\nWhy: the file is always absent on a first run, so a warning annotation\nis noise. It is a notice and not `core.info` so that it stays visible as\nan annotation. A wrong path therefore still surfaces on later runs.\n\nTrade-off: a notice is still an annotation on the run, just a less\nalarming one.\n\nFixes #193\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217228&installation_model_id=459970&pr_number=412&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F412&variant=prove_it_works&signature=3114fd9c10221fbb41ea5fb3a6d0c6a99b0b48d92bc78cede0b25998bdf38326\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/412?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T14:15:13+01:00",
          "tree_id": "4352c7632e11036f0ad2c9aa3783dbf3c0aaf827",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08"
        },
        "date": 1798636584763,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 37.99,
            "range": "± 3.60765",
            "unit": "ns",
            "extra": "100 samples\n456 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.17813,
            "range": "± 294.792",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c673e062078b14f66481365bd86639e24ff0bcf7",
          "message": "docs: fix stale and wrong statements in README and action.yml (#411)\n\nCorrects statements in the README and `action.yml` that no longer match\nthe code. Fixes only: no sections are moved or added beyond one missing\ninput entry, so a later restructure can be a pure move.\n\n## Fixes\n\n**Pull request support**\n- Comment features now say that on `pull_request` events the comment\ngoes on the pull request (a PR review, `src/write.ts` →\n`leavePRComment`), and that this needs `pull-requests: write`.\n- Removed \"Support pull requests\" from Future work.\n- The \"do not run on pull requests\" advice is narrowed to what matters:\nnever push the GitHub Pages branch (`auto-push` or a manual push) from a\npull request. Caveat heading is now \"Push only from your branches\".\n\n**Inputs**\n- Added the missing `summary-always` entry.\n- `name`, `gh-pages-branch`, `benchmark-data-dir-path` are no longer\nmarked Required, in the README and in `action.yml`. They all have\ndefaults; the action reads them with `core.getInput` without `required`,\nand the runner does not enforce `required`, so behaviour does not\nchange.\n- `name` must be *unique* per benchmark suite, not \"identical\" (README\nand `action.yml`).\n- `github-token`: says when it is required (`auto-push`,\n`comment-always`, `comment-on-alert`, `gh-repository`, and events\nwithout a `head_commit`/`pull_request` payload such as `schedule`),\nmatching `src/config.ts` and `getCommit` in `src/extract.ts`.\n- `gh-repository`: `gh-token` → `github-token`, and dropped the claim\nthat the token can be omitted; `src/config.ts` rejects `gh-repository`\nwithout it.\n- `auto-push` now points to \"Charts on GitHub Pages\", not \"Commit\ncomment\".\n- `action.yml`: `tool` list adds `jmh` and `benchmarkluau` (already in\n`action-types.yml` and the code); `github-token` no longer claims a PAT\nis needed for public repositories. Both show on the Marketplace.\n\n**Examples**\n- Cache example and `minimal.yml`: the static key `${{ runner.os\n}}-benchmark` is written once and never updated, because `actions/cache`\ndoes not overwrite an existing key. Now a per-commit key with\n`restore-keys`, so each run restores the latest data and saves a new\nentry. Removed the trailing comment announcing a step that did not\nexist.\n- `actions/checkout@v7`, `actions/setup-go@v7`, `actions/cache@v6` in\nthe examples, matching the repo's workflows and the current releases.\n- Manual push uses `git push origin gh-pages:gh-pages` with the checkout\ncredentials instead of putting the token in a URL.\n- Units typo: \"iter/ns\" → \"ns/iter\".\n- Custom tool names written as `customBiggerIsBetter` /\n`customSmallerIsBetter`.\n- `@rhysd` → `@ktrz` as the example cc user.\n\n**Links**\n- Luau: link moved to `luau-lang/luau`; \"Coming soon\" and the `#` link\nreplaced by \"supported, no example yet\".\n- Catch2 setup link → `examples/catch2/README.md`; added Catch2 v2 and\nCriterion.rs, which have example READMEs (JMH has none, so no link).\n- `[BenchmarkTools.jl]` → `JuliaCI/BenchmarkTools.jl` (was\n`BaseBenchmarks.jl`).\n- Benchmark.Net workflow link → `benchmark-action`.\n\n## Not changed on purpose\n- Which tools are bigger- or smaller-is-better and the alert-direction\nwording: being rewritten in #365.\n- Screenshots hosted in `rhysd/ss`: separate PR.\n\n## Risks\n- `minimal.yml` cache keys change, so the first run after merge restores\nnothing for the minimal example. The old entry had not been updated\nsince its first save, so no real history is lost.\n- `required: false` on three inputs only changes metadata shown on the\nMarketplace and in editors.\n\nThanks to @miparnisari (#198: per-commit cache key, `@ktrz` example\nuser).\n\n**When squash-merging, keep the `Co-authored-by` trailers in the commit\nmessage.**\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214570&installation_model_id=459970&pr_number=411&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F411&variant=show_it_working&signature=8950e670b8129d44ca746a63b8d622c29b6d67db816773fcb454ab63882b41b7\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/411?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->\n\nCo-authored-by: Maria Ines Parnisari <maria.inesparnisari@okta.com>",
          "timestamp": "2026-12-30T14:52:41+01:00",
          "tree_id": "468afde8544c5401522aacd6798c237c57b60e5c",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c673e062078b14f66481365bd86639e24ff0bcf7"
        },
        "date": 1798638836039,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 42.1141,
            "range": "± 1.06656",
            "unit": "ns",
            "extra": "100 samples\n483 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.77746,
            "range": "± 113.04",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798641467953,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 50.7812,
            "range": "± 13.1974",
            "unit": "ns",
            "extra": "100 samples\n436 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.505,
            "range": "± 498.421",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798663574889,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 37.1111,
            "range": "± 0.691055",
            "unit": "ns",
            "extra": "100 samples\n450 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.34173,
            "range": "± 137.095",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f072976f2753933d7231da24a1e01cbe4b004567",
          "message": "fix: take the pull request commit date from the checked-out commit (#327) (#343)\n\n## The bug\n\nFor `pull_request` events the action built the commit from\n`pull_request.head` and took its timestamp from\n`pr.head.repo.updated_at`. That is the time the repository's metadata\nlast changed, not the time of any commit. For a PR from a fork it can be\nmonths old, so the tooltip showed a date that had nothing to do with the\nbenchmarked code.\n\nThe `pull_request` payload carries no commit date at all: `head` has\nonly the sha, ref, user and repository. The other repository timestamps\n(`pushed_at`, `created_at`) describe the whole fork, not this PR;\n`pushed_at` changes when any branch of the fork is pushed.\n\n## The fix\n\nThe commit that was actually benchmarked is the one checked out. With\nthe default `actions/checkout` on `pull_request` that is the merge\ncommit of the PR, and with a head-ref checkout it is `pr.head.sha`\nitself. So for `pull_request` and `pull_request_target` payloads:\n\n- HEAD is `pr.head.sha`, or a merge commit with `pr.head.sha` as a\nparent → the committer date of HEAD (`git log -1 --format=%cI HEAD`).\n- Anything else → the timestamp is left undefined.\n\nUndefined rather than a guess, because the timestamp is display-only: it\nis shown in the chart tooltip and nothing sorts or compares by it. The\ntime of the run is already stored separately in each entry's `date`. A\nmade-up value (the current time, `updated_at`, `pushed_at`) would look\nauthoritative while being wrong. `Commit.timestamp` was already\noptional.\n\nThere is no GitHub API call and `github-token` is no longer used for\nthis.\n\nThe check lives in `src/commit/classifyHeadCommit.ts` and returns one of\nthree states, so the timestamp and the warning come from the same check:\n\n- `pull-request`: HEAD is the head or merge commit → date.\n- `other`: git works but HEAD is something else → no date, plus a\nwarning.\n- `unknown`: git cannot answer (not a repository, a command fails) → no\ndate, `core.debug` only.\n\n## The warning\n\nWhen HEAD is a different commit, the results are still recorded under\n`pr.head.sha`, although that is not what was benchmarked. That is worth\ntelling the user, so the action logs once:\n\n> The checked-out commit (1111111) is neither this pull request's head\ncommit (abcdef0) nor its merge commit, so the benchmark results are\nrecorded under the pull request's head commit without a commit date. See\nhttps://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date\n\nIt is a warning and not a failure: the run still produced valid results,\nand the common cause is `pull_request_target`, where checking out the\nbase branch is the safe default. The text deliberately does not tell\nusers to check out the PR head, because under `pull_request_target` that\nis the unsafe pattern.\n\n## Things worth a look\n\n- **Committer date, not author date.** A rebased or amended commit keeps\nits old author date. The committer date is when the commit took its\ncurrent form.\n- **Shallow clones.** In a depth-1 checkout, `git log --format=%P` shows\nno parents for HEAD, because the merge commit is the shallow boundary.\nThe parent check reads `git cat-file -p HEAD`, which still lists them.\n- **Tooltip.** `default_index_html.ts` now shows `<date> committed by\n@user` only when there is a date, and `committed by @user` otherwise, so\na missing date never renders as `undefined`. An `index.html` already on\na user's GitHub Pages branch is not regenerated, so existing pages show\n`undefined committed by` for such entries until the file is recreated.\n- **README.** A short caveat, \"Pull request commit date\", explains where\nthe date comes from and what the warning means. The warning links to it.\n\n@henrikingo's comment pointed to the merge-commit approach: take the\ndate from the locally checked-out merge commit of the PR.\n\nFixes #327",
          "timestamp": "2026-12-30T21:50:25+01:00",
          "tree_id": "826203a8b0b36796a6d4bcf8c112375956abc047",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/f072976f2753933d7231da24a1e01cbe4b004567"
        },
        "date": 1798663919591,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 38.1615,
            "range": "± 3.76762",
            "unit": "ns",
            "extra": "100 samples\n454 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.31562,
            "range": "± 190.505",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "110921f6f959c90e8facb7409ba551b8231c2b6e",
          "message": "ci: run the Blacksmith example jobs in parallel (#422)\n\n## What\n\nThe Blacksmith job in each example workflow no longer waits for the\nGitHub-hosted job (`needs: benchmark` removed). Its `if:` drops\n`!cancelled()`, which only existed so the job would still run after a\nfailed `needs` job, leaving `github.event_name != 'pull_request'`.\n\n## Why this is safe\n\n- The action already retries a rejected auto-push to gh-pages (fetch,\nre-apply, up to 10 attempts), so two jobs pushing at once are handled.\n- The two series write to separate `benchmark-data-dir-path` and `name`\nvalues, so they do not touch the same data.\n- No other job in these workflows depended on the chain.\n\n## Trade-offs\n\n- Concurrent pushes now exercise the retry path, so retry messages may\nshow up in the logs.\n- A push that fails all retries turns the job red.\n\n## Benefit\n\nWall time per workflow is the slower of the two jobs instead of their\nsum.\n\nThe Blacksmith jobs are skipped on `pull_request`, so the parallel push\npath only runs after merge.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801255867&installation_model_id=459970&pr_number=422&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F422&variant=prove_it_works&signature=410914da526648fbd64aef9c8d3f3a13ca5378fe4321ce297c46a8a54b185264\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/422?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T21:57:02+01:00",
          "tree_id": "a34ee416993b2efd3388aa5e5e7e6304ba46122d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/110921f6f959c90e8facb7409ba551b8231c2b6e"
        },
        "date": 1798664255795,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 43.5604,
            "range": "± 1.24666",
            "unit": "ns",
            "extra": "100 samples\n467 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.7107,
            "range": "± 176.769",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      }
    ],
    "Python Benchmark with pytest-benchmark (Blacksmith)": [
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b",
          "message": "ci: add a Blacksmith series to the benchmark example workflows (#392)\n\nRuns the benchmark example workflows on Blacksmith as well, stored as a\nseparate series, so run-to-run stability can be compared with the\nGitHub-hosted runners.\n\n**What runs where**\n\n- The existing jobs stay on `ubuntu-latest` with the same check names,\nseries names, data paths and alert settings.\n- Each example workflow gets a second job on\n`blacksmith-2vcpu-ubuntu-2404`, a fixed size. Unit tests, lint and the\nrest of CI are unchanged.\n- The Blacksmith jobs run on pushes to master only, never on pull\nrequests.\n\n**Separate series**\n\n- Series names get a ` (Blacksmith)` suffix, and the data goes to\n`dev/bench/blacksmith` on the same `gh-pages` branches, including the\nseparate results repository.\n- The examples that use a cache instead of `gh-pages` get their own\ncache key and path.\n- Alerts stay on the GitHub series only.\n\n**Trade-offs and risks**\n\n- **Prerequisite:** the Blacksmith GitHub app must be installed on the\n`benchmark-action` org with access to this repository. Otherwise these\njobs queue forever.\n- The Blacksmith job waits for the GitHub job, so the two do not race to\npush `gh-pages`. It still runs if the GitHub job fails, because skipping\nit after a noisy GitHub run would bias the comparison. Different\nworkflows can still collide, as they do today, and rely on the action's\npush retry.\n- Both series grow only when master moves, so it takes a number of\nmerges before the variation numbers mean much.\n- The cache-based examples use a fixed cache key, so their stored data\ndoes not grow after the first save. The stability comparison comes from\nthe `gh-pages` series.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136793&installation_model_id=459970&pr_number=392&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F392&variant=prove_it_works&signature=463e8b3a958ea0971bda236938b735819c72ba04ee40298374c18dafb9b5fc80\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/392?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T13:42:58+01:00",
          "tree_id": "1c81c6e1cb1726716c23c256c9b5cbd131ecf020",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b"
        },
        "date": 1798548259219,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 228614.31434722326,
            "unit": "iter/sec",
            "range": "stddev: 0.000002222200850699391",
            "extra": "mean: 4.37417929343297 usec\nrounds: 116591"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 1965.9928884477188,
            "unit": "iter/sec",
            "range": "stddev: 0.000009427935196328794",
            "extra": "mean: 508.64883890275206 usec\nrounds: 2005"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "08bae515c70f59db6213a534f030c63964540d6b",
          "message": "feat(config): add benchmark-commit input (#391)\n\n### Description\n\n**What changes for users**\n\n- New optional input `benchmark-commit`: the id of the commit that was\nbenchmarked, for when that is not the commit that triggered the\nworkflow. It works with every tool. Without it, nothing changes.\n- The id is stored in the benchmark data as `benchmarkCommit: { id }`,\nnext to `commit`.\n- The chart shows this id on the x-axis and as the tooltip title.\n- The previous result to compare with is the last one with a different\nbenchmarked commit. Results without `benchmarkCommit`, including all\nexisting data, use `commit`.\n- A value that is not 7 to 40 hexadecimal characters fails the run with\na clear error.\n\n```yaml\n- name: Read the benchmarked commit\n  id: benchmarked\n  run: echo \"commit=$(jq -r .commit_info.id output.json)\" >> \"$GITHUB_OUTPUT\"\n- name: Store benchmark result\n  uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    benchmark-commit: ${{ steps.benchmarked.outputs.commit }}\n```\n\n**Why**\n\nIn #227 the benchmarks run in a closed repository, which pushes\n`output.json` to a public one where this action runs. The action stored\nthe commit that added the file. `ref` cannot fix that: a push event\nignores it, and on `workflow_dispatch` it is looked up in the public\nrepository, where the benchmarked commit does not exist.\n\n**Decisions and trade-offs**\n\n- `commit` keeps its meaning, the triggering commit. Commit comments and\nchart links need a commit that exists in this repository.\n- An explicit input instead of reading the id from the pytest output: it\nworks for every tool, and stored ids do not change for existing pytest\nusers.\n- Comments and the job summary are unchanged, so their tables still show\nthe triggering commits. Two benchmarked commits stored from the same\ntriggering commit therefore show the same id in both columns.\n- The chart tooltip still shows the message, time and committer of the\ntriggering commit, because only the id of the benchmarked commit is\nknown.\n- Ids are compared exactly, apart from upper and lower case. A short and\na full id of the same commit count as different commits; the README says\nto always use the same length.\n\n**Worth checking**\n\n- The action never overwrites an existing `index.html`, so current users\nsee the new chart label only after deleting that file or changing their\nown version. The README explains this.\n- The condition in `addBenchmarkEntry.ts`, which decides which result\nalerts and comments compare with.\n\nPart of #227\nRelated: #93\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136488&installation_model_id=459970&pr_number=391&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F391&variant=show_it_working&signature=c73ca99637883be93c341a3a89c518ac1fa718fbbf199e56d77f4d82323706ff\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/391?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T14:01:59+01:00",
          "tree_id": "e2538bd4899a030d5b9159629d4d10a8af4f9f58",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/08bae515c70f59db6213a534f030c63964540d6b"
        },
        "date": 1798549375936,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 286786.534147445,
            "unit": "iter/sec",
            "range": "stddev: 5.471059341855433e-7",
            "extra": "mean: 3.48691406649474 usec\nrounds: 150535"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2417.3993156991037,
            "unit": "iter/sec",
            "range": "stddev: 0.00003873624707755469",
            "extra": "mean: 413.66769383352926 usec\nrounds: 2319"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9188647ed74a2eb38233039b1b0191ddab0ba58d",
          "message": "chore(deps-dev): bump @babel/core from 7.23.9 to 7.29.7 (#369)\n\nBumps\n[@babel/core](https://github.com/babel/babel/tree/HEAD/packages/babel-core)\nfrom 7.23.9 to 7.29.7.\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/babel/babel/releases\">@​babel/core's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v7.29.7 (2026-05-25)</h2>\n<p>Re-release all packages with npm provenance attestations</p>\n<h2>v7.29.6 (2026-05-25)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18014\">#18014</a>\nCatchup source map position in preserveFormat (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18001\">#18001</a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>, <code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17998\">#17998</a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a href=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 3</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n<li>Mateusz Burzyński (<a\nhref=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n<li>Nicolò Ribaudo (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n<h2>v7.29.5 (2026-05-05)</h2>\n<h4>:house:  Internal</h4>\n<ul>\n<li><code>babel-preset-env</code>\n<ul>\n<li>Update <code>@babel/*</code> dependencies</li>\n</ul>\n</li>\n</ul>\n<h2>v7.29.4 (2026-05-05)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-plugin-transform-modules-systemjs</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17974\">#17974</a>\n[7.x backport]fix(systemjs): improve module string name support (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 1</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n<h2>v7.29.3 (2026-04-30)</h2>\n<h4>:eyeglasses: Spec Compliance</h4>\n<ul>\n<li><code>babel-parser</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17923\">#17923</a>\nSupport flow extends bound (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-helper-create-class-features-plugin</code>,\n<code>babel-plugin-proposal-decorators</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17931\">#17931</a>\nfix(decorators): replace super within all removed static elements (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-register</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17915\">#17915</a> Fix\nthread synchronization issues in <code>@babel/register</code> (<a\nhref=\"https://github.com/liuxingbaoyu\"><code>@​liuxingbaoyu</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-compat-data</code>,\n<code>babel-plugin-bugfix-safari-rest-destructuring-rhs-array</code>,\n<code>babel-preset-env</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17788\">#17788</a> Add\nbugfix plugin for Safari array rest destructuring bug (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:nail_care: Polish</h4>\n<ul>\n<li><code>babel-parser</code></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/babel/babel/commit/4fba7541180bf5f58256d8e358b544e3831ad090\"><code>4fba754</code></a>\nv7.29.7</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/04ea6b27fdac8f40c3481aec2080ac9678779509\"><code>04ea6b2</code></a>\nv7.29.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99f498a9b9fa0b900d603fbe8f6601bb3b9e42bb\"><code>99f498a</code></a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/18001\">#18001</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/feba0a3654c596bd369d1ef1231f5d56666d56dc\"><code>feba0a3</code></a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17998\">#17998</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/aa8394e454337d118ac3d40bfa3ee1a3cb3f3ed2\"><code>aa8394e</code></a>\nv7.29.0</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/ad0d03f0c92404a60ec6b1c12f15febd38e2397a\"><code>ad0d03f</code></a>\n[7.x backport] feat: Allow specifying startLine in code frame (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17739\">#17739</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/d7f400889567ae18ef9ac41b024b5120f6060e17\"><code>d7f4008</code></a>\nv7.28.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/e130225028e93e106135586f344cfa44c4aac847\"><code>e130225</code></a>\nPolish(standalone): improve message on invalid preset/plugin (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17606\">#17606</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99dcba5e71de3bd81ce14077cfa5b6df58e9b177\"><code>99dcba5</code></a>\nchore: enable some ts-eslint rules (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17592\">#17592</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/c92c4919771105140015167f25f7bacac77c90d9\"><code>c92c491</code></a>\nImprove Unicode handling in code-frame tokenizer (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17589\">#17589</a>)</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/babel/babel/commits/v7.29.7/packages/babel-core\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for <code>@​babel/core</code> since your current version.</p>\n</details>\n<br />\n\n\n[![Dependabot compatibility\nscore](https://dependabot-badges.githubapp.com/badges/compatibility_score?dependency-name=@babel/core&package-manager=npm_and_yarn&previous-version=7.23.9&new-version=7.29.7)](https://docs.github.com/en/github/managing-security-vulnerabilities/about-dependabot-security-updates#about-compatibility-scores)\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:41:35+01:00",
          "tree_id": "7d9b3beb4b7efa8b785dfdfaf77a13c5ebafb567",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/9188647ed74a2eb38233039b1b0191ddab0ba58d"
        },
        "date": 1798551748126,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 299446.75912437984,
            "unit": "iter/sec",
            "range": "stddev: 3.1367853058791864e-7",
            "extra": "mean: 3.3394918112459333 usec\nrounds: 143001"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2486.43357091803,
            "unit": "iter/sec",
            "range": "stddev: 0.000004181037270709241",
            "extra": "mean: 402.1824719937257 usec\nrounds: 2553"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c679a8149489e87a4a23303529a90c8548c4efcb",
          "message": "chore(deps): bump esbuild and tsx (#356)\n\nBumps [esbuild](https://github.com/evanw/esbuild) to 0.28.1 and updates\nancestor dependency [tsx](https://github.com/privatenumber/tsx). These\ndependencies need to be updated together.\n\nUpdates `esbuild` from 0.27.7 to 0.28.1\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/releases\">esbuild's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();</p>\n<p></code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Changelog</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/blob/main/CHANGELOG.md\">esbuild's\nchangelog</a>.</em></p>\n<blockquote>\n<h2>0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();<br />\n</code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/bb9db84c02433fbe37b3509f53f9f3e3cc48725e\"><code>bb9db84</code></a>\npublish 0.28.1 to npm</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/9ff053e53b8eeb990f59355dbea365277ac45ee2\"><code>9ff053e</code></a>\nsecurity: add integrity checks to the Deno API</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/0a9bf2135b67c7e28989a5ba19f0f000805a5ab5\"><code>0a9bf21</code></a>\nenforce non-negative size in gzip parser</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/e2a1a7132058ee067fe736eac15f695861b8654e\"><code>e2a1a71</code></a>\nsecurity: forbid <code>\\\\</code> in local dev server requests</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/83a2cbfc35809f4fd5152da59572d7bed7739d78\"><code>83a2cbf</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>:\ndon't inline <code>using</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/308ad745d824c77bc607603451b257d0f2fd9a38\"><code>308ad74</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4471\">#4471</a>:\nrenaming of nested <code>var</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/f013f5f99a015bce92ec48d49181d4ad3177b29b\"><code>f013f5f</code></a>\nfix some typos</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/aafd6e48b1088336a5f5a17e930be7e840d43d8c\"><code>aafd6e4</code></a>\nchore: fix some minor issues in comments (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4462\">#4462</a>)</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/15300c30b5e22f7cfcbed850c246d35095658386\"><code>15300c3</code></a>\nfollow up: cjs evaluation fixes</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/1bda0c31d7697c0af44b3ab39b81e599e559a395\"><code>1bda0c3</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4467\">#4467</a>:\nesm evaluation fixes</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/evanw/esbuild/compare/v0.27.7...v0.28.1\">compare\nview</a></li>\n</ul>\n</details>\n<br />\n\nUpdates `tsx` from 4.21.0 to 4.22.4\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/privatenumber/tsx/releases\">tsx's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v4.22.4</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.3...v4.22.4\">4.22.4</a>\n(2026-05-31)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\">1ce8463</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.4\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.3</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.2...v4.22.3\">4.22.3</a>\n(2026-05-19)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>decode typed loader source (<a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\">dce02fc</a>)</li>\n<li>preserve entrypoint with TypeScript preload hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\">68f72f3</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.3\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.2</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.1...v4.22.2\">4.22.2</a>\n(2026-05-18)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>preserve CJS JSON require in ESM hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\">35b700b</a>)</li>\n<li>preserve named exports from CommonJS TypeScript (<a\nhref=\"https://github.com/privatenumber/tsx/commit/11de737dae1fb9dae28db3716df5b1a7e1a6a089\">11de737</a>)</li>\n<li>support module.exports require(esm) interop (<a\nhref=\"https://github.com/privatenumber/tsx/commit/cf8f19918e4e0a0dc5ee5c52d8cc15e5e22d7c49\">cf8f199</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.2\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.1</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.0...v4.22.1\">4.22.1</a>\n(2026-05-17)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve tsconfig path aliases containing a colon (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/780\">#780</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/6979f28810829dc79ec9baf406e162a18b65ab4b\">6979f28</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.1\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\"><code>1ce8463</code></a>\nfix: resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\"><code>dce02fc</code></a>\nfix: decode typed loader source</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\"><code>68f72f3</code></a>\nfix: preserve entrypoint with TypeScript preload hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/69455cfefbfe71100a3c58d3ce7cea42445d9113\"><code>69455cf</code></a>\ntest: cover package exports for ambiguous ESM reexports</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\"><code>35b700b</code></a>\nfix: preserve CJS JSON require in ESM hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/ef807dba6832260fb4cafd78d81f5469a733966b\"><code>ef807db</code></a>\nchore: update testing dependencies</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/3917090d4f61863ea6ea16e4a9a3722a112cc3f7\"><code>3917090</code></a>\ntest: document compatibility test taxonomy</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/de8113ffa8edbcd4e05fa218324c3e8c2a4afdbe\"><code>de8113f</code></a>\nrefactor: centralize Node capability facts</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/c1f62db45ada60b24ceb3dfdf7f64173d9a15396\"><code>c1f62db</code></a>\ntest: consolidate tsconfig path edge coverage</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/4e08174ec10276ac71c9a69eb28426ad702d0c76\"><code>4e08174</code></a>\ntest: consolidate loader hook coverage</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.21.0...v4.22.4\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for tsx since your current version.</p>\n</details>\n<br />\n\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:49:48+01:00",
          "tree_id": "27ba489d0b921fc96b665b73acb20e8e85fa6a1d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c679a8149489e87a4a23303529a90c8548c4efcb"
        },
        "date": 1798552272762,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 284373.93436521763,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014343923545248032",
            "extra": "mean: 3.516496693806379 usec\nrounds: 184502"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2326.2560007053517,
            "unit": "iter/sec",
            "range": "stddev: 0.000046673339218341566",
            "extra": "mean: 429.875301642118 usec\nrounds: 2314"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ffb619ef3cc67b7f01fd607a991f1888c309def",
          "message": "chore(deps): bump zod, markdown-it, brace-expansion, cross-spawn and js-yaml (#397)",
          "timestamp": "2026-12-29T15:02:29+01:00",
          "tree_id": "c0c351914e5e6dd1257d382c9484e062d028f517",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/8ffb619ef3cc67b7f01fd607a991f1888c309def"
        },
        "date": 1798553001558,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 309389.99952063075,
            "unit": "iter/sec",
            "range": "stddev: 5.80720297045218e-7",
            "extra": "mean: 3.2321665262270964 usec\nrounds: 143596"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2624.8413277474474,
            "unit": "iter/sec",
            "range": "stddev: 0.000006045397855788161",
            "extra": "mean: 380.975409610061 usec\nrounds: 2539"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d1a33ab636bc83327385b54237d23a68297beead",
          "message": "feat(config): add tool-options.pytest.use-commit-info (#393)\n\n### Description\n\n**What changes for users**\n\nNew opt-in option `use-commit-info` for the `pytest` tool, off by\ndefault. pytest-benchmark writes the id of the current commit and the\ntime the benchmarks ran to its JSON output. With the option on, the\naction stores:\n\n- `commit_info.id` as the benchmarked commit, so no extra step is needed\nto read it and pass it to `benchmark-commit`\n- `datetime` as the `date` of the result, instead of the time the action\nran\n\n```yaml\n- uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    tool-options: |\n      pytest:\n        use-commit-info: true\n```\n\n**Which commit is used**\n\n1. The `benchmark-commit` input, when it is set.\n2. `commit_info.id` from the pytest output, when the option is on and\nthe id is a full commit id of 40 hexadecimal characters.\n3. Otherwise no benchmarked commit is stored, as today.\n\n**Which date is used**\n\n1. `datetime` from the pytest output, when the option is on and the\nvalue is a full, valid timestamp. This also applies when\n`benchmark-commit` is set.\n2. Otherwise the time the action runs, as today.\n\nA `datetime` without a timezone is read as UTC, because older\npytest-benchmark versions write UTC without saying so.\n\n**What stays on the triggering commit**\n\nCommit comments, the job summary, chart links, and the message, time and\ncommitter in the chart tooltip. Only the id is read from `commit_info`,\nnot its commit times.\n\n**Trade-offs and risks**\n\n- **Do not enable it when the benchmarks run in a different repository\nor submodule from the code being tested.** `commit_info` then describes\nthe repository of the benchmarks, so every result gets the same commit\nuntil that repository changes. Results with the same commit are not\ncompared with each other, so comparisons and alerts silently stop. The\nREADME warns about this, and it is why the option is off by default.\n- An id that cannot be used, such as `unversioned`, `unknown` or a short\nid, is ignored without an error or a log message. An invalid\n`benchmark-commit` input still fails the run: that value was given on\npurpose, while pytest-benchmark writes these placeholders itself when it\nfinds no repository.\n- A missing or invalid `datetime` also falls back without an error or a\nlog message.\n- Results stay in the order in which they are stored. Storing an older\npytest output later gives it an earlier `date` than the result before\nit, but does not move it in the chart or change which result it is\ncompared with.\n\nCloses #227\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?claim=Prove+that+a+short+or+placeholder+commit+id+is+ignored&expires=1801138345&installation_model_id=459970&pr_number=393&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F393&variant=claim&signature=6361093010697e53188e91ff6d6fb26548e26f600c11048199d6dfd00d38d8ed\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/light.svg\"><img\nalt=\"Prove that a short or placeholder commit id is ignored\"\nsrc=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"\nwidth=\"380\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/393?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T15:16:05+01:00",
          "tree_id": "0d62db2ebaeef520ec418c0b5d653eff85b1bba8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d1a33ab636bc83327385b54237d23a68297beead"
        },
        "date": 1798553850893,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 303248.3977153321,
            "unit": "iter/sec",
            "range": "stddev: 4.7180914632009657e-7",
            "extra": "mean: 3.2976266570045603 usec\nrounds: 194553"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2576.2803297034334,
            "unit": "iter/sec",
            "range": "stddev: 0.000017495032603209284",
            "extra": "mean: 388.1565171578647 usec\nrounds: 2477"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d99160e9d42d6cf8542c12634580f75f473f38f5",
          "message": "chore(deps): bump @actions/github to 8.0.1 (#398)\n\n## Change\n\nBumps `@actions/github` from 5.1.1 to 8.0.1. This is a **runtime**\ndependency: `scripts/prepare-release.sh` ships production `node_modules`\non the release branch, so this changes what the action runs.\n\nReplaces #345, #341 and #340.\n\n## Why 8 and not 9\n\n`@actions/github` 9.x is ESM-only. This repo compiles to CommonJS, and\n`require('@actions/github')` on 9.x fails with\n`ERR_PACKAGE_PATH_NOT_EXPORTED`. 8.0.1 still ships a CommonJS entry. It\npulls in the ESM-only `@octokit/*` v7+ packages, and Node 24 (`using:\nnode24`) loads those through `require()` without problems.\n\nThis also clears the 6 moderate `@octokit/*` ReDoS advisories, so `npm\naudit --omit=dev` now reports 0 vulnerabilities.\n\n## Jest change\n\nJest's module loader cannot `require()` ESM, so any suite that loads the\nreal `@actions/github` broke. Today that is\n`test/extractGoResult.spec.ts`: it imports `src/extract.ts`, and\n`src/extract.ts` imports `@actions/github`. The other suites mock the\nmodule.\n\n`jest.config.js` now transforms only the ESM-only packages in that\ndependency chain (`@octokit/*`, `before-after-hook`,\n`universal-user-agent`, `json-with-bigint`, `content-type`) with\n`babel-jest` and `@babel/plugin-transform-modules-commonjs`. This adds\none devDependency, on 7.x to match the `@babel/core` 7 that Jest 29\nships with. TypeScript still goes through ts-jest with full\ntype-checking. The config moves from the deprecated `globals['ts-jest']`\nto the `transform` form.\n\nWhy not the alternatives:\n- **A second ts-jest entry for `.js`:** ts-jest caches one config per\nJest config, so a second entry silently reuses the first one's options.\n- **`isolatedModules` on the single ts-jest entry:** it works, but it\nwould turn off type-checking for every spec.\n- **Moving `extractGoResult` out of `extract.ts` to avoid the import:**\nit would only fix the one spec, and the next suite that loads the real\nmodule would break the same way.\n\nTrade-off: if a future `@actions/github` release adds a new ESM-only\ntransitive package, the list needs that package added. The failure is\nloud: \"Cannot use import statement outside a module\", naming the\npackage.\n\n## Source changes\n\nNone. `src/` compiles against the 8.x types unchanged.\n\n## Runtime checks (no network, dummy token)\n\nThese were run against the built `dist`, once with the full dev tree and\nonce with a fresh `npm ci --omit=dev` copy, which mirrors what is\nreleased:\n- `getOctokit('dummy').rest.repos.getCommit`,\n`repos.createCommitComment`, `pulls.listReviews`, `pulls.createReview`\nand `pulls.updateReview` are all functions.\n- Every built module that imports `@actions/github` loads through\n`require()`. These are `extract`, `write`, `git`,\n`comment/leavePRComment`, `comment/leaveCommitComment` and\n`comment/findExistingPRReviewId`.\n- With a stubbed `request` hook, `repos.getCommit` and\n`pulls.createReview` resolve to the expected routes. This exercises the\nrequest pipeline without sending anything.\n- `node dist/src/index.js` with no inputs gets past module loading and\nfails on input validation, as expected.\n\nCI's example jobs use a real token, and they exercise the commit comment\nand PR review calls end to end.",
          "timestamp": "2026-12-29T15:33:19+01:00",
          "tree_id": "29e0eef433a0f4a110dcbe2ae7d153bb9177b2d7",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d99160e9d42d6cf8542c12634580f75f473f38f5"
        },
        "date": 1798554889780,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 285872.62789324287,
            "unit": "iter/sec",
            "range": "stddev: 3.144274126197862e-7",
            "extra": "mean: 3.4980613826848894 usec\nrounds: 198020"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2342.7040284301165,
            "unit": "iter/sec",
            "range": "stddev: 0.00005019919871707749",
            "extra": "mean: 426.8571649958343 usec\nrounds: 2394"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "moymoymox@gmail.com",
            "name": "Motoyuki Kimura",
            "username": "mox692"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ca7b1be96b34235866a2c9626e6d6b6279222aef",
          "message": "chore: update `gh-pages-branch` description (#313)\n\nBased on other examples in the README, this doesn't seem to be a\nrequired field.",
          "timestamp": "2026-12-29T15:41:51+01:00",
          "tree_id": "c221da3fcdd2a22ebe7702e0e918a296c3371c0e",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ca7b1be96b34235866a2c9626e6d6b6279222aef"
        },
        "date": 1798555370642,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 305207.34987962677,
            "unit": "iter/sec",
            "range": "stddev: 1.8908407127623996e-7",
            "extra": "mean: 3.2764610694807916 usec\nrounds: 146800"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2514.992075313755,
            "unit": "iter/sec",
            "range": "stddev: 0.000010495008758670054",
            "extra": "mean: 397.61556698950875 usec\nrounds: 2478"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "epompeii@protonmail.com",
            "name": "Everett Pompeii",
            "username": "epompeii"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd624f1228ba60e5525920052902c31eadd5483f",
          "message": "docs: add Bencher to Related actions (#237)\n\nHey `github-action-benchmark` team,\nThank you for creating and maintaining this GitHub Action! \nA couple of years ago, I needed to track performance in CI.\nUnfortunately, I was not able to use GitHub, and it needed to work\non-prem. So I had to roll my own solution. This eventually grew to be a\ntool called [Bencher](https://github.com/bencherdev/bencher).\n\nThe backend for Bencher is an open source API server with auth, so it\ncan handle a couple of things that this action cannot, like safely\nbenchmarking pull requests from forks, tracking multiple branches\nside-by-side, etc.\n\nIf you all would prefer to not merge this PR, I would totally\nunderstand. Thank you again for all the hard work.\nYou all's test files have been super helpful for building out the\nbenchmark harness adapters in Bencher.\nI have a shoutout to you all [at the bottom of this\nsection](https://bencher.dev/docs/reference/prior-art/#benchmark-tracking-tools)\nas a thank you!",
          "timestamp": "2026-12-29T15:45:07+01:00",
          "tree_id": "bfaebd47c6668bba39c348021df214484feb3256",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/fd624f1228ba60e5525920052902c31eadd5483f"
        },
        "date": 1798555594316,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 308889.3681592464,
            "unit": "iter/sec",
            "range": "stddev: 4.714590342943329e-7",
            "extra": "mean: 3.237405048801987 usec\nrounds: 140667"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2637.375384000073,
            "unit": "iter/sec",
            "range": "stddev: 0.0000035189749708959086",
            "extra": "mean: 379.1648341250963 usec\nrounds: 2526"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e",
          "message": "fix: decide bigger-is-better from the result unit (#365) (#410)\n\n## Problem\n\nThe direction of the comparison was fixed per tool. JMH and Go were\nalways treated as smaller-is-better, so JMH Throughput mode (`ops/s`,\n`ops/ms`, …) and Go rate metrics (`MB/s`) were judged backwards: alerts\nfired when throughput improved and stayed silent when it dropped.\n\nThis happened in our own CI: run 50800225224 failed on the JMH example\nbecause throughput doubled (1969458551 → 4084543212 ops/s) and was\nreported as \"2.07x worse\".\n\n## Change\n\nThe direction now comes from each result's unit, for every tool. The\nlogic lives in `src/direction/`, and `getRatio` in `write.ts` calls\n`isBiggerBetter(tool, current.unit)`. `getRatio` is the only place that\nuses the direction: the alert check, the PR/commit comment ratio column\nand the job summary all go through it. The chart page does not use it.\n\nRule, applied to the unit after `canonicalizeUnit` (trimmed, lowercased,\n`µs`/`μs` → `us`):\n\n- **Rate**: `<anything>/<time>` → bigger is better. Examples: `ops/s`,\n`ops/us`, `iter/sec`, `MB/s`, `req/s`.\n- **Time**: `<time>` or `<time>/<anything>` → smaller is better.\nExamples: `ns`, `ms`, `ns/iter`, `ns/op`, `s/op`.\n- The time units are `s`, `sec`, `second(s)`, `ms`, `us`, `ns`, `min`,\n`h`.\n\n## Exceptions and fallback\n\n- `customBiggerIsBetter` and `customSmallerIsBetter` ignore the unit.\nThe user picked the direction explicitly.\n- Any other unit (`B/op`, `allocs/op`, `cycles/iter`, empty, Go's\ncombined multi-metric strings) falls back to the tool's previous\ndefault. Everything that is not a rate or a time behaves exactly as\nbefore.\n\nThe ratio uses the current result's unit. `normalizeBenchmarkResult` has\nalready converted that result to the previous unit when the two are\nconvertible, so both values share a unit. Unit normalization itself is\nunchanged.\n\n## Behaviour change users may notice\n\n- Alerts for JMH throughput benchmarks and Go rate metrics (`MB/s` etc.)\nflip to the correct direction. A drop now alerts, and an improvement no\nlonger does.\n- A `pytest` or `benchmarkjs` result with a time unit would now be\nsmaller-is-better. Their extractors emit rate units, so nothing should\nchange in practice.\n- Risk: a unit that looks like a rate but is not meant to be\nbigger-is-better would flip. The custom tools remain the escape hatch.\n\nThe README gets a short \"Which direction is worse\" subsection under\n`alert-threshold`.\n\nFixes #365. Supersedes #366 and #374. Thanks to @lixiaoyong01 (#366) and\n@Boulea7 (#374) for the reports and the first fixes, which shaped this\none.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214565&installation_model_id=459970&pr_number=410&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F410&variant=prove_it_works&signature=57d2e94724ee13a39e5dae7be75f6862ff7cf5f98d3c49e3756b19ccdf86b648\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/410?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:38:14+01:00",
          "tree_id": "90757010265f1a35474165203d6c9d0b441a369b",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e"
        },
        "date": 1798627150754,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 308638.84168343275,
            "unit": "iter/sec",
            "range": "stddev: 3.6266475554482163e-7",
            "extra": "mean: 3.2400328958779863 usec\nrounds: 190115"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2642.9580763772046,
            "unit": "iter/sec",
            "range": "stddev: 0.000019114964002455265",
            "extra": "mean: 378.36392825827 usec\nrounds: 2509"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "24475e853f4068f010f37c87c79dca282565ecbf",
          "message": "docs: add a contribution policy for AI-assisted pull requests (#413)\n\n## What\n\nAdds a short contribution policy in three places:\n\n- `CONTRIBUTING.md`: a \"Before you open a pull request\" section at the\ntop (link an accepted issue, you are responsible for AI-assisted code,\nno mass submissions).\n- `.github/pull_request_template.md`: a short template with a `Closes #`\nline and a checklist that restates the policy.\n- `AGENTS.md`: a first line pointing AI agents at `CONTRIBUTING.md`, so\nthe rules reach tools that only read agent instructions.\n\n## Why\n\nThe repo is getting a stream of mass-produced AI-generated PRs from\naccounts that open on the order of a hundred PRs a month across dozens\nof repos, racing to \"fix\" fresh issues. For example, #400 arrived about\n7 hours after issue #390 was opened. Maintainers currently have no\nwritten basis for closing these, and contributors have no written\nexpectation to meet.\n\nThe wording and structure follow TanStack/ai: a rule in\n`CONTRIBUTING.md`, a checklist item in the PR template, and a pointer at\nthe top of `AGENTS.md`.\n\n## Trade-offs\n\n- The policy is about responsibility, not a ban: AI tools are explicitly\nallowed as long as the author understands, tests and verifies the\nchange.\n- Requiring an accepted issue (`help wanted` label, or a maintainer's\nagreement) adds a step for drive-by contributors; unsolicited PRs may be\nclosed without review. That is the intended filter.\n- The `help wanted` label already exists in the repo. No code changes.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217828&installation_model_id=459970&pr_number=413&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F413&variant=show_it_working&signature=63fc8d5607a66a53bf9796a21635398f0e98fc5853370a9271a900a53e1abf94\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/413?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:45:41+01:00",
          "tree_id": "bc0200a81f118f81f8419cacc50d23e340f2b2a8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/24475e853f4068f010f37c87c79dca282565ecbf"
        },
        "date": 1798627594970,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 297879.41626090766,
            "unit": "iter/sec",
            "range": "stddev: 6.828344882678941e-7",
            "extra": "mean: 3.357063111484402 usec\nrounds: 140846"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2532.2587072855827,
            "unit": "iter/sec",
            "range": "stddev: 0.000050493113880399616",
            "extra": "mean: 394.90435835915645 usec\nrounds: 2584"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08",
          "message": "fix: report a missing external JSON file as a notice (#193) (#412)\n\nA missing `external-data-json-path` file is now reported with\n`core.notice` instead of `core.warning`. The message says the empty\nstart is expected on the first run and points at the input if it recurs.\nThe underlying error moves to `core.debug`. Behaviour is otherwise\nunchanged: the action still starts from empty data.\n\nWhy: the file is always absent on a first run, so a warning annotation\nis noise. It is a notice and not `core.info` so that it stays visible as\nan annotation. A wrong path therefore still surfaces on later runs.\n\nTrade-off: a notice is still an annotation on the run, just a less\nalarming one.\n\nFixes #193\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217228&installation_model_id=459970&pr_number=412&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F412&variant=prove_it_works&signature=3114fd9c10221fbb41ea5fb3a6d0c6a99b0b48d92bc78cede0b25998bdf38326\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/412?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T14:15:13+01:00",
          "tree_id": "4352c7632e11036f0ad2c9aa3783dbf3c0aaf827",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08"
        },
        "date": 1798636566467,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 304867.1805956547,
            "unit": "iter/sec",
            "range": "stddev: 7.124416563394583e-7",
            "extra": "mean: 3.2801169284479323 usec\nrounds: 143823"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2531.365557425089,
            "unit": "iter/sec",
            "range": "stddev: 0.000009398797306511636",
            "extra": "mean: 395.04369373548815 usec\nrounds: 2586"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c673e062078b14f66481365bd86639e24ff0bcf7",
          "message": "docs: fix stale and wrong statements in README and action.yml (#411)\n\nCorrects statements in the README and `action.yml` that no longer match\nthe code. Fixes only: no sections are moved or added beyond one missing\ninput entry, so a later restructure can be a pure move.\n\n## Fixes\n\n**Pull request support**\n- Comment features now say that on `pull_request` events the comment\ngoes on the pull request (a PR review, `src/write.ts` →\n`leavePRComment`), and that this needs `pull-requests: write`.\n- Removed \"Support pull requests\" from Future work.\n- The \"do not run on pull requests\" advice is narrowed to what matters:\nnever push the GitHub Pages branch (`auto-push` or a manual push) from a\npull request. Caveat heading is now \"Push only from your branches\".\n\n**Inputs**\n- Added the missing `summary-always` entry.\n- `name`, `gh-pages-branch`, `benchmark-data-dir-path` are no longer\nmarked Required, in the README and in `action.yml`. They all have\ndefaults; the action reads them with `core.getInput` without `required`,\nand the runner does not enforce `required`, so behaviour does not\nchange.\n- `name` must be *unique* per benchmark suite, not \"identical\" (README\nand `action.yml`).\n- `github-token`: says when it is required (`auto-push`,\n`comment-always`, `comment-on-alert`, `gh-repository`, and events\nwithout a `head_commit`/`pull_request` payload such as `schedule`),\nmatching `src/config.ts` and `getCommit` in `src/extract.ts`.\n- `gh-repository`: `gh-token` → `github-token`, and dropped the claim\nthat the token can be omitted; `src/config.ts` rejects `gh-repository`\nwithout it.\n- `auto-push` now points to \"Charts on GitHub Pages\", not \"Commit\ncomment\".\n- `action.yml`: `tool` list adds `jmh` and `benchmarkluau` (already in\n`action-types.yml` and the code); `github-token` no longer claims a PAT\nis needed for public repositories. Both show on the Marketplace.\n\n**Examples**\n- Cache example and `minimal.yml`: the static key `${{ runner.os\n}}-benchmark` is written once and never updated, because `actions/cache`\ndoes not overwrite an existing key. Now a per-commit key with\n`restore-keys`, so each run restores the latest data and saves a new\nentry. Removed the trailing comment announcing a step that did not\nexist.\n- `actions/checkout@v7`, `actions/setup-go@v7`, `actions/cache@v6` in\nthe examples, matching the repo's workflows and the current releases.\n- Manual push uses `git push origin gh-pages:gh-pages` with the checkout\ncredentials instead of putting the token in a URL.\n- Units typo: \"iter/ns\" → \"ns/iter\".\n- Custom tool names written as `customBiggerIsBetter` /\n`customSmallerIsBetter`.\n- `@rhysd` → `@ktrz` as the example cc user.\n\n**Links**\n- Luau: link moved to `luau-lang/luau`; \"Coming soon\" and the `#` link\nreplaced by \"supported, no example yet\".\n- Catch2 setup link → `examples/catch2/README.md`; added Catch2 v2 and\nCriterion.rs, which have example READMEs (JMH has none, so no link).\n- `[BenchmarkTools.jl]` → `JuliaCI/BenchmarkTools.jl` (was\n`BaseBenchmarks.jl`).\n- Benchmark.Net workflow link → `benchmark-action`.\n\n## Not changed on purpose\n- Which tools are bigger- or smaller-is-better and the alert-direction\nwording: being rewritten in #365.\n- Screenshots hosted in `rhysd/ss`: separate PR.\n\n## Risks\n- `minimal.yml` cache keys change, so the first run after merge restores\nnothing for the minimal example. The old entry had not been updated\nsince its first save, so no real history is lost.\n- `required: false` on three inputs only changes metadata shown on the\nMarketplace and in editors.\n\nThanks to @miparnisari (#198: per-commit cache key, `@ktrz` example\nuser).\n\n**When squash-merging, keep the `Co-authored-by` trailers in the commit\nmessage.**\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214570&installation_model_id=459970&pr_number=411&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F411&variant=show_it_working&signature=8950e670b8129d44ca746a63b8d622c29b6d67db816773fcb454ab63882b41b7\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/411?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->\n\nCo-authored-by: Maria Ines Parnisari <maria.inesparnisari@okta.com>",
          "timestamp": "2026-12-30T14:52:41+01:00",
          "tree_id": "468afde8544c5401522aacd6798c237c57b60e5c",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c673e062078b14f66481365bd86639e24ff0bcf7"
        },
        "date": 1798638812767,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 307541.36453641154,
            "unit": "iter/sec",
            "range": "stddev: 2.816675692198411e-7",
            "extra": "mean: 3.2515951195944064 usec\nrounds: 144865"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2579.17151017193,
            "unit": "iter/sec",
            "range": "stddev: 0.000015540595329171482",
            "extra": "mean: 387.72140435644735 usec\nrounds: 2525"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798641443711,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 285991.7699643325,
            "unit": "iter/sec",
            "range": "stddev: 6.702166530939944e-7",
            "extra": "mean: 3.4966041160020622 usec\nrounds: 191205"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2377.6508540504983,
            "unit": "iter/sec",
            "range": "stddev: 0.000009255025056526898",
            "extra": "mean: 420.58319803196855 usec\nrounds: 2439"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798663569357,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 270619.83423953986,
            "unit": "iter/sec",
            "range": "stddev: 7.15161336226235e-7",
            "extra": "mean: 3.6952206508073147 usec\nrounds: 190840"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2392.0747982186954,
            "unit": "iter/sec",
            "range": "stddev: 0.000035547609289280586",
            "extra": "mean: 418.0471282690112 usec\nrounds: 2409"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f072976f2753933d7231da24a1e01cbe4b004567",
          "message": "fix: take the pull request commit date from the checked-out commit (#327) (#343)\n\n## The bug\n\nFor `pull_request` events the action built the commit from\n`pull_request.head` and took its timestamp from\n`pr.head.repo.updated_at`. That is the time the repository's metadata\nlast changed, not the time of any commit. For a PR from a fork it can be\nmonths old, so the tooltip showed a date that had nothing to do with the\nbenchmarked code.\n\nThe `pull_request` payload carries no commit date at all: `head` has\nonly the sha, ref, user and repository. The other repository timestamps\n(`pushed_at`, `created_at`) describe the whole fork, not this PR;\n`pushed_at` changes when any branch of the fork is pushed.\n\n## The fix\n\nThe commit that was actually benchmarked is the one checked out. With\nthe default `actions/checkout` on `pull_request` that is the merge\ncommit of the PR, and with a head-ref checkout it is `pr.head.sha`\nitself. So for `pull_request` and `pull_request_target` payloads:\n\n- HEAD is `pr.head.sha`, or a merge commit with `pr.head.sha` as a\nparent → the committer date of HEAD (`git log -1 --format=%cI HEAD`).\n- Anything else → the timestamp is left undefined.\n\nUndefined rather than a guess, because the timestamp is display-only: it\nis shown in the chart tooltip and nothing sorts or compares by it. The\ntime of the run is already stored separately in each entry's `date`. A\nmade-up value (the current time, `updated_at`, `pushed_at`) would look\nauthoritative while being wrong. `Commit.timestamp` was already\noptional.\n\nThere is no GitHub API call and `github-token` is no longer used for\nthis.\n\nThe check lives in `src/commit/classifyHeadCommit.ts` and returns one of\nthree states, so the timestamp and the warning come from the same check:\n\n- `pull-request`: HEAD is the head or merge commit → date.\n- `other`: git works but HEAD is something else → no date, plus a\nwarning.\n- `unknown`: git cannot answer (not a repository, a command fails) → no\ndate, `core.debug` only.\n\n## The warning\n\nWhen HEAD is a different commit, the results are still recorded under\n`pr.head.sha`, although that is not what was benchmarked. That is worth\ntelling the user, so the action logs once:\n\n> The checked-out commit (1111111) is neither this pull request's head\ncommit (abcdef0) nor its merge commit, so the benchmark results are\nrecorded under the pull request's head commit without a commit date. See\nhttps://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date\n\nIt is a warning and not a failure: the run still produced valid results,\nand the common cause is `pull_request_target`, where checking out the\nbase branch is the safe default. The text deliberately does not tell\nusers to check out the PR head, because under `pull_request_target` that\nis the unsafe pattern.\n\n## Things worth a look\n\n- **Committer date, not author date.** A rebased or amended commit keeps\nits old author date. The committer date is when the commit took its\ncurrent form.\n- **Shallow clones.** In a depth-1 checkout, `git log --format=%P` shows\nno parents for HEAD, because the merge commit is the shallow boundary.\nThe parent check reads `git cat-file -p HEAD`, which still lists them.\n- **Tooltip.** `default_index_html.ts` now shows `<date> committed by\n@user` only when there is a date, and `committed by @user` otherwise, so\na missing date never renders as `undefined`. An `index.html` already on\na user's GitHub Pages branch is not regenerated, so existing pages show\n`undefined committed by` for such entries until the file is recreated.\n- **README.** A short caveat, \"Pull request commit date\", explains where\nthe date comes from and what the warning means. The warning links to it.\n\n@henrikingo's comment pointed to the merge-commit approach: take the\ndate from the locally checked-out merge commit of the PR.\n\nFixes #327",
          "timestamp": "2026-12-30T21:50:25+01:00",
          "tree_id": "826203a8b0b36796a6d4bcf8c112375956abc047",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/f072976f2753933d7231da24a1e01cbe4b004567"
        },
        "date": 1798663893397,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 336931.0062034436,
            "unit": "iter/sec",
            "range": "stddev: 4.5361136760147654e-7",
            "extra": "mean: 2.9679666803837756 usec\nrounds: 153093"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2833.8239967796585,
            "unit": "iter/sec",
            "range": "stddev: 0.000003708616515530306",
            "extra": "mean: 352.88006634723763 usec\nrounds: 2713"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "110921f6f959c90e8facb7409ba551b8231c2b6e",
          "message": "ci: run the Blacksmith example jobs in parallel (#422)\n\n## What\n\nThe Blacksmith job in each example workflow no longer waits for the\nGitHub-hosted job (`needs: benchmark` removed). Its `if:` drops\n`!cancelled()`, which only existed so the job would still run after a\nfailed `needs` job, leaving `github.event_name != 'pull_request'`.\n\n## Why this is safe\n\n- The action already retries a rejected auto-push to gh-pages (fetch,\nre-apply, up to 10 attempts), so two jobs pushing at once are handled.\n- The two series write to separate `benchmark-data-dir-path` and `name`\nvalues, so they do not touch the same data.\n- No other job in these workflows depended on the chain.\n\n## Trade-offs\n\n- Concurrent pushes now exercise the retry path, so retry messages may\nshow up in the logs.\n- A push that fails all retries turns the job red.\n\n## Benefit\n\nWall time per workflow is the slower of the two jobs instead of their\nsum.\n\nThe Blacksmith jobs are skipped on `pull_request`, so the parallel push\npath only runs after merge.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801255867&installation_model_id=459970&pr_number=422&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F422&variant=prove_it_works&signature=410914da526648fbd64aef9c8d3f3a13ca5378fe4321ce297c46a8a54b185264\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/422?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T21:57:02+01:00",
          "tree_id": "a34ee416993b2efd3388aa5e5e7e6304ba46122d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/110921f6f959c90e8facb7409ba551b8231c2b6e"
        },
        "date": 1798664246283,
        "tool": "pytest",
        "benches": [
          {
            "name": "bench.py::test_fib_10",
            "value": 293479.6291446086,
            "unit": "iter/sec",
            "range": "stddev: 8.507276747309623e-7",
            "extra": "mean: 3.4073915212263737 usec\nrounds: 177620"
          },
          {
            "name": "bench.py::test_fib_20",
            "value": 2511.0913255151977,
            "unit": "iter/sec",
            "range": "stddev: 0.00004261550070883663",
            "extra": "mean: 398.23322626262154 usec\nrounds: 2475"
          }
        ]
      }
    ],
    "Benchmark.js Benchmark (Blacksmith)": [
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b",
          "message": "ci: add a Blacksmith series to the benchmark example workflows (#392)\n\nRuns the benchmark example workflows on Blacksmith as well, stored as a\nseparate series, so run-to-run stability can be compared with the\nGitHub-hosted runners.\n\n**What runs where**\n\n- The existing jobs stay on `ubuntu-latest` with the same check names,\nseries names, data paths and alert settings.\n- Each example workflow gets a second job on\n`blacksmith-2vcpu-ubuntu-2404`, a fixed size. Unit tests, lint and the\nrest of CI are unchanged.\n- The Blacksmith jobs run on pushes to master only, never on pull\nrequests.\n\n**Separate series**\n\n- Series names get a ` (Blacksmith)` suffix, and the data goes to\n`dev/bench/blacksmith` on the same `gh-pages` branches, including the\nseparate results repository.\n- The examples that use a cache instead of `gh-pages` get their own\ncache key and path.\n- Alerts stay on the GitHub series only.\n\n**Trade-offs and risks**\n\n- **Prerequisite:** the Blacksmith GitHub app must be installed on the\n`benchmark-action` org with access to this repository. Otherwise these\njobs queue forever.\n- The Blacksmith job waits for the GitHub job, so the two do not race to\npush `gh-pages`. It still runs if the GitHub job fails, because skipping\nit after a noisy GitHub run would bias the comparison. Different\nworkflows can still collide, as they do today, and rely on the action's\npush retry.\n- Both series grow only when master moves, so it takes a number of\nmerges before the variation numbers mean much.\n- The cache-based examples use a fixed cache key, so their stored data\ndoes not grow after the first save. The stability comparison comes from\nthe `gh-pages` series.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136793&installation_model_id=459970&pr_number=392&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F392&variant=prove_it_works&signature=463e8b3a958ea0971bda236938b735819c72ba04ee40298374c18dafb9b5fc80\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/392?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T13:42:58+01:00",
          "tree_id": "1c81c6e1cb1726716c23c256c9b5cbd131ecf020",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b"
        },
        "date": 1798548260309,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 2921649,
            "range": "±0.23%",
            "unit": "ops/sec",
            "extra": "97 samples"
          },
          {
            "name": "fib(20)",
            "value": 23458,
            "range": "±0.34%",
            "unit": "ops/sec",
            "extra": "99 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "08bae515c70f59db6213a534f030c63964540d6b",
          "message": "feat(config): add benchmark-commit input (#391)\n\n### Description\n\n**What changes for users**\n\n- New optional input `benchmark-commit`: the id of the commit that was\nbenchmarked, for when that is not the commit that triggered the\nworkflow. It works with every tool. Without it, nothing changes.\n- The id is stored in the benchmark data as `benchmarkCommit: { id }`,\nnext to `commit`.\n- The chart shows this id on the x-axis and as the tooltip title.\n- The previous result to compare with is the last one with a different\nbenchmarked commit. Results without `benchmarkCommit`, including all\nexisting data, use `commit`.\n- A value that is not 7 to 40 hexadecimal characters fails the run with\na clear error.\n\n```yaml\n- name: Read the benchmarked commit\n  id: benchmarked\n  run: echo \"commit=$(jq -r .commit_info.id output.json)\" >> \"$GITHUB_OUTPUT\"\n- name: Store benchmark result\n  uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    benchmark-commit: ${{ steps.benchmarked.outputs.commit }}\n```\n\n**Why**\n\nIn #227 the benchmarks run in a closed repository, which pushes\n`output.json` to a public one where this action runs. The action stored\nthe commit that added the file. `ref` cannot fix that: a push event\nignores it, and on `workflow_dispatch` it is looked up in the public\nrepository, where the benchmarked commit does not exist.\n\n**Decisions and trade-offs**\n\n- `commit` keeps its meaning, the triggering commit. Commit comments and\nchart links need a commit that exists in this repository.\n- An explicit input instead of reading the id from the pytest output: it\nworks for every tool, and stored ids do not change for existing pytest\nusers.\n- Comments and the job summary are unchanged, so their tables still show\nthe triggering commits. Two benchmarked commits stored from the same\ntriggering commit therefore show the same id in both columns.\n- The chart tooltip still shows the message, time and committer of the\ntriggering commit, because only the id of the benchmarked commit is\nknown.\n- Ids are compared exactly, apart from upper and lower case. A short and\na full id of the same commit count as different commits; the README says\nto always use the same length.\n\n**Worth checking**\n\n- The action never overwrites an existing `index.html`, so current users\nsee the new chart label only after deleting that file or changing their\nown version. The README explains this.\n- The condition in `addBenchmarkEntry.ts`, which decides which result\nalerts and comments compare with.\n\nPart of #227\nRelated: #93\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136488&installation_model_id=459970&pr_number=391&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F391&variant=show_it_working&signature=c73ca99637883be93c341a3a89c518ac1fa718fbbf199e56d77f4d82323706ff\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/391?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T14:01:59+01:00",
          "tree_id": "e2538bd4899a030d5b9159629d4d10a8af4f9f58",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/08bae515c70f59db6213a534f030c63964540d6b"
        },
        "date": 1798549392892,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 2778773,
            "range": "±0.30%",
            "unit": "ops/sec",
            "extra": "98 samples"
          },
          {
            "name": "fib(20)",
            "value": 22847,
            "range": "±0.18%",
            "unit": "ops/sec",
            "extra": "97 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9188647ed74a2eb38233039b1b0191ddab0ba58d",
          "message": "chore(deps-dev): bump @babel/core from 7.23.9 to 7.29.7 (#369)\n\nBumps\n[@babel/core](https://github.com/babel/babel/tree/HEAD/packages/babel-core)\nfrom 7.23.9 to 7.29.7.\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/babel/babel/releases\">@​babel/core's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v7.29.7 (2026-05-25)</h2>\n<p>Re-release all packages with npm provenance attestations</p>\n<h2>v7.29.6 (2026-05-25)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18014\">#18014</a>\nCatchup source map position in preserveFormat (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18001\">#18001</a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>, <code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17998\">#17998</a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a href=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 3</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n<li>Mateusz Burzyński (<a\nhref=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n<li>Nicolò Ribaudo (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n<h2>v7.29.5 (2026-05-05)</h2>\n<h4>:house:  Internal</h4>\n<ul>\n<li><code>babel-preset-env</code>\n<ul>\n<li>Update <code>@babel/*</code> dependencies</li>\n</ul>\n</li>\n</ul>\n<h2>v7.29.4 (2026-05-05)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-plugin-transform-modules-systemjs</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17974\">#17974</a>\n[7.x backport]fix(systemjs): improve module string name support (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 1</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n<h2>v7.29.3 (2026-04-30)</h2>\n<h4>:eyeglasses: Spec Compliance</h4>\n<ul>\n<li><code>babel-parser</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17923\">#17923</a>\nSupport flow extends bound (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-helper-create-class-features-plugin</code>,\n<code>babel-plugin-proposal-decorators</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17931\">#17931</a>\nfix(decorators): replace super within all removed static elements (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-register</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17915\">#17915</a> Fix\nthread synchronization issues in <code>@babel/register</code> (<a\nhref=\"https://github.com/liuxingbaoyu\"><code>@​liuxingbaoyu</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-compat-data</code>,\n<code>babel-plugin-bugfix-safari-rest-destructuring-rhs-array</code>,\n<code>babel-preset-env</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17788\">#17788</a> Add\nbugfix plugin for Safari array rest destructuring bug (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:nail_care: Polish</h4>\n<ul>\n<li><code>babel-parser</code></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/babel/babel/commit/4fba7541180bf5f58256d8e358b544e3831ad090\"><code>4fba754</code></a>\nv7.29.7</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/04ea6b27fdac8f40c3481aec2080ac9678779509\"><code>04ea6b2</code></a>\nv7.29.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99f498a9b9fa0b900d603fbe8f6601bb3b9e42bb\"><code>99f498a</code></a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/18001\">#18001</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/feba0a3654c596bd369d1ef1231f5d56666d56dc\"><code>feba0a3</code></a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17998\">#17998</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/aa8394e454337d118ac3d40bfa3ee1a3cb3f3ed2\"><code>aa8394e</code></a>\nv7.29.0</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/ad0d03f0c92404a60ec6b1c12f15febd38e2397a\"><code>ad0d03f</code></a>\n[7.x backport] feat: Allow specifying startLine in code frame (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17739\">#17739</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/d7f400889567ae18ef9ac41b024b5120f6060e17\"><code>d7f4008</code></a>\nv7.28.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/e130225028e93e106135586f344cfa44c4aac847\"><code>e130225</code></a>\nPolish(standalone): improve message on invalid preset/plugin (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17606\">#17606</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99dcba5e71de3bd81ce14077cfa5b6df58e9b177\"><code>99dcba5</code></a>\nchore: enable some ts-eslint rules (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17592\">#17592</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/c92c4919771105140015167f25f7bacac77c90d9\"><code>c92c491</code></a>\nImprove Unicode handling in code-frame tokenizer (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17589\">#17589</a>)</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/babel/babel/commits/v7.29.7/packages/babel-core\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for <code>@​babel/core</code> since your current version.</p>\n</details>\n<br />\n\n\n[![Dependabot compatibility\nscore](https://dependabot-badges.githubapp.com/badges/compatibility_score?dependency-name=@babel/core&package-manager=npm_and_yarn&previous-version=7.23.9&new-version=7.29.7)](https://docs.github.com/en/github/managing-security-vulnerabilities/about-dependabot-security-updates#about-compatibility-scores)\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:41:35+01:00",
          "tree_id": "7d9b3beb4b7efa8b785dfdfaf77a13c5ebafb567",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/9188647ed74a2eb38233039b1b0191ddab0ba58d"
        },
        "date": 1798551794889,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 2893672,
            "range": "±1.06%",
            "unit": "ops/sec",
            "extra": "97 samples"
          },
          {
            "name": "fib(20)",
            "value": 24041,
            "range": "±0.64%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c679a8149489e87a4a23303529a90c8548c4efcb",
          "message": "chore(deps): bump esbuild and tsx (#356)\n\nBumps [esbuild](https://github.com/evanw/esbuild) to 0.28.1 and updates\nancestor dependency [tsx](https://github.com/privatenumber/tsx). These\ndependencies need to be updated together.\n\nUpdates `esbuild` from 0.27.7 to 0.28.1\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/releases\">esbuild's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();</p>\n<p></code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Changelog</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/blob/main/CHANGELOG.md\">esbuild's\nchangelog</a>.</em></p>\n<blockquote>\n<h2>0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();<br />\n</code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/bb9db84c02433fbe37b3509f53f9f3e3cc48725e\"><code>bb9db84</code></a>\npublish 0.28.1 to npm</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/9ff053e53b8eeb990f59355dbea365277ac45ee2\"><code>9ff053e</code></a>\nsecurity: add integrity checks to the Deno API</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/0a9bf2135b67c7e28989a5ba19f0f000805a5ab5\"><code>0a9bf21</code></a>\nenforce non-negative size in gzip parser</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/e2a1a7132058ee067fe736eac15f695861b8654e\"><code>e2a1a71</code></a>\nsecurity: forbid <code>\\\\</code> in local dev server requests</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/83a2cbfc35809f4fd5152da59572d7bed7739d78\"><code>83a2cbf</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>:\ndon't inline <code>using</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/308ad745d824c77bc607603451b257d0f2fd9a38\"><code>308ad74</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4471\">#4471</a>:\nrenaming of nested <code>var</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/f013f5f99a015bce92ec48d49181d4ad3177b29b\"><code>f013f5f</code></a>\nfix some typos</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/aafd6e48b1088336a5f5a17e930be7e840d43d8c\"><code>aafd6e4</code></a>\nchore: fix some minor issues in comments (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4462\">#4462</a>)</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/15300c30b5e22f7cfcbed850c246d35095658386\"><code>15300c3</code></a>\nfollow up: cjs evaluation fixes</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/1bda0c31d7697c0af44b3ab39b81e599e559a395\"><code>1bda0c3</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4467\">#4467</a>:\nesm evaluation fixes</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/evanw/esbuild/compare/v0.27.7...v0.28.1\">compare\nview</a></li>\n</ul>\n</details>\n<br />\n\nUpdates `tsx` from 4.21.0 to 4.22.4\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/privatenumber/tsx/releases\">tsx's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v4.22.4</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.3...v4.22.4\">4.22.4</a>\n(2026-05-31)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\">1ce8463</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.4\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.3</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.2...v4.22.3\">4.22.3</a>\n(2026-05-19)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>decode typed loader source (<a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\">dce02fc</a>)</li>\n<li>preserve entrypoint with TypeScript preload hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\">68f72f3</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.3\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.2</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.1...v4.22.2\">4.22.2</a>\n(2026-05-18)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>preserve CJS JSON require in ESM hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\">35b700b</a>)</li>\n<li>preserve named exports from CommonJS TypeScript (<a\nhref=\"https://github.com/privatenumber/tsx/commit/11de737dae1fb9dae28db3716df5b1a7e1a6a089\">11de737</a>)</li>\n<li>support module.exports require(esm) interop (<a\nhref=\"https://github.com/privatenumber/tsx/commit/cf8f19918e4e0a0dc5ee5c52d8cc15e5e22d7c49\">cf8f199</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.2\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.1</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.0...v4.22.1\">4.22.1</a>\n(2026-05-17)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve tsconfig path aliases containing a colon (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/780\">#780</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/6979f28810829dc79ec9baf406e162a18b65ab4b\">6979f28</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.1\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\"><code>1ce8463</code></a>\nfix: resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\"><code>dce02fc</code></a>\nfix: decode typed loader source</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\"><code>68f72f3</code></a>\nfix: preserve entrypoint with TypeScript preload hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/69455cfefbfe71100a3c58d3ce7cea42445d9113\"><code>69455cf</code></a>\ntest: cover package exports for ambiguous ESM reexports</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\"><code>35b700b</code></a>\nfix: preserve CJS JSON require in ESM hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/ef807dba6832260fb4cafd78d81f5469a733966b\"><code>ef807db</code></a>\nchore: update testing dependencies</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/3917090d4f61863ea6ea16e4a9a3722a112cc3f7\"><code>3917090</code></a>\ntest: document compatibility test taxonomy</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/de8113ffa8edbcd4e05fa218324c3e8c2a4afdbe\"><code>de8113f</code></a>\nrefactor: centralize Node capability facts</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/c1f62db45ada60b24ceb3dfdf7f64173d9a15396\"><code>c1f62db</code></a>\ntest: consolidate tsconfig path edge coverage</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/4e08174ec10276ac71c9a69eb28426ad702d0c76\"><code>4e08174</code></a>\ntest: consolidate loader hook coverage</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.21.0...v4.22.4\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for tsx since your current version.</p>\n</details>\n<br />\n\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:49:48+01:00",
          "tree_id": "27ba489d0b921fc96b665b73acb20e8e85fa6a1d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c679a8149489e87a4a23303529a90c8548c4efcb"
        },
        "date": 1798552255999,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 2538202,
            "range": "±0.30%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "fib(20)",
            "value": 20920,
            "range": "±0.22%",
            "unit": "ops/sec",
            "extra": "100 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ffb619ef3cc67b7f01fd607a991f1888c309def",
          "message": "chore(deps): bump zod, markdown-it, brace-expansion, cross-spawn and js-yaml (#397)",
          "timestamp": "2026-12-29T15:02:29+01:00",
          "tree_id": "c0c351914e5e6dd1257d382c9484e062d028f517",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/8ffb619ef3cc67b7f01fd607a991f1888c309def"
        },
        "date": 1798553041085,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 3184332,
            "range": "±0.42%",
            "unit": "ops/sec",
            "extra": "98 samples"
          },
          {
            "name": "fib(20)",
            "value": 26262,
            "range": "±0.30%",
            "unit": "ops/sec",
            "extra": "98 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d1a33ab636bc83327385b54237d23a68297beead",
          "message": "feat(config): add tool-options.pytest.use-commit-info (#393)\n\n### Description\n\n**What changes for users**\n\nNew opt-in option `use-commit-info` for the `pytest` tool, off by\ndefault. pytest-benchmark writes the id of the current commit and the\ntime the benchmarks ran to its JSON output. With the option on, the\naction stores:\n\n- `commit_info.id` as the benchmarked commit, so no extra step is needed\nto read it and pass it to `benchmark-commit`\n- `datetime` as the `date` of the result, instead of the time the action\nran\n\n```yaml\n- uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    tool-options: |\n      pytest:\n        use-commit-info: true\n```\n\n**Which commit is used**\n\n1. The `benchmark-commit` input, when it is set.\n2. `commit_info.id` from the pytest output, when the option is on and\nthe id is a full commit id of 40 hexadecimal characters.\n3. Otherwise no benchmarked commit is stored, as today.\n\n**Which date is used**\n\n1. `datetime` from the pytest output, when the option is on and the\nvalue is a full, valid timestamp. This also applies when\n`benchmark-commit` is set.\n2. Otherwise the time the action runs, as today.\n\nA `datetime` without a timezone is read as UTC, because older\npytest-benchmark versions write UTC without saying so.\n\n**What stays on the triggering commit**\n\nCommit comments, the job summary, chart links, and the message, time and\ncommitter in the chart tooltip. Only the id is read from `commit_info`,\nnot its commit times.\n\n**Trade-offs and risks**\n\n- **Do not enable it when the benchmarks run in a different repository\nor submodule from the code being tested.** `commit_info` then describes\nthe repository of the benchmarks, so every result gets the same commit\nuntil that repository changes. Results with the same commit are not\ncompared with each other, so comparisons and alerts silently stop. The\nREADME warns about this, and it is why the option is off by default.\n- An id that cannot be used, such as `unversioned`, `unknown` or a short\nid, is ignored without an error or a log message. An invalid\n`benchmark-commit` input still fails the run: that value was given on\npurpose, while pytest-benchmark writes these placeholders itself when it\nfinds no repository.\n- A missing or invalid `datetime` also falls back without an error or a\nlog message.\n- Results stay in the order in which they are stored. Storing an older\npytest output later gives it an earlier `date` than the result before\nit, but does not move it in the chart or change which result it is\ncompared with.\n\nCloses #227\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?claim=Prove+that+a+short+or+placeholder+commit+id+is+ignored&expires=1801138345&installation_model_id=459970&pr_number=393&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F393&variant=claim&signature=6361093010697e53188e91ff6d6fb26548e26f600c11048199d6dfd00d38d8ed\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/light.svg\"><img\nalt=\"Prove that a short or placeholder commit id is ignored\"\nsrc=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"\nwidth=\"380\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/393?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T15:16:05+01:00",
          "tree_id": "0d62db2ebaeef520ec418c0b5d653eff85b1bba8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d1a33ab636bc83327385b54237d23a68297beead"
        },
        "date": 1798553847690,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 2968495,
            "range": "±0.28%",
            "unit": "ops/sec",
            "extra": "98 samples"
          },
          {
            "name": "fib(20)",
            "value": 24505,
            "range": "±0.16%",
            "unit": "ops/sec",
            "extra": "98 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d99160e9d42d6cf8542c12634580f75f473f38f5",
          "message": "chore(deps): bump @actions/github to 8.0.1 (#398)\n\n## Change\n\nBumps `@actions/github` from 5.1.1 to 8.0.1. This is a **runtime**\ndependency: `scripts/prepare-release.sh` ships production `node_modules`\non the release branch, so this changes what the action runs.\n\nReplaces #345, #341 and #340.\n\n## Why 8 and not 9\n\n`@actions/github` 9.x is ESM-only. This repo compiles to CommonJS, and\n`require('@actions/github')` on 9.x fails with\n`ERR_PACKAGE_PATH_NOT_EXPORTED`. 8.0.1 still ships a CommonJS entry. It\npulls in the ESM-only `@octokit/*` v7+ packages, and Node 24 (`using:\nnode24`) loads those through `require()` without problems.\n\nThis also clears the 6 moderate `@octokit/*` ReDoS advisories, so `npm\naudit --omit=dev` now reports 0 vulnerabilities.\n\n## Jest change\n\nJest's module loader cannot `require()` ESM, so any suite that loads the\nreal `@actions/github` broke. Today that is\n`test/extractGoResult.spec.ts`: it imports `src/extract.ts`, and\n`src/extract.ts` imports `@actions/github`. The other suites mock the\nmodule.\n\n`jest.config.js` now transforms only the ESM-only packages in that\ndependency chain (`@octokit/*`, `before-after-hook`,\n`universal-user-agent`, `json-with-bigint`, `content-type`) with\n`babel-jest` and `@babel/plugin-transform-modules-commonjs`. This adds\none devDependency, on 7.x to match the `@babel/core` 7 that Jest 29\nships with. TypeScript still goes through ts-jest with full\ntype-checking. The config moves from the deprecated `globals['ts-jest']`\nto the `transform` form.\n\nWhy not the alternatives:\n- **A second ts-jest entry for `.js`:** ts-jest caches one config per\nJest config, so a second entry silently reuses the first one's options.\n- **`isolatedModules` on the single ts-jest entry:** it works, but it\nwould turn off type-checking for every spec.\n- **Moving `extractGoResult` out of `extract.ts` to avoid the import:**\nit would only fix the one spec, and the next suite that loads the real\nmodule would break the same way.\n\nTrade-off: if a future `@actions/github` release adds a new ESM-only\ntransitive package, the list needs that package added. The failure is\nloud: \"Cannot use import statement outside a module\", naming the\npackage.\n\n## Source changes\n\nNone. `src/` compiles against the 8.x types unchanged.\n\n## Runtime checks (no network, dummy token)\n\nThese were run against the built `dist`, once with the full dev tree and\nonce with a fresh `npm ci --omit=dev` copy, which mirrors what is\nreleased:\n- `getOctokit('dummy').rest.repos.getCommit`,\n`repos.createCommitComment`, `pulls.listReviews`, `pulls.createReview`\nand `pulls.updateReview` are all functions.\n- Every built module that imports `@actions/github` loads through\n`require()`. These are `extract`, `write`, `git`,\n`comment/leavePRComment`, `comment/leaveCommitComment` and\n`comment/findExistingPRReviewId`.\n- With a stubbed `request` hook, `repos.getCommit` and\n`pulls.createReview` resolve to the expected routes. This exercises the\nrequest pipeline without sending anything.\n- `node dist/src/index.js` with no inputs gets past module loading and\nfails on input validation, as expected.\n\nCI's example jobs use a real token, and they exercise the commit comment\nand PR review calls end to end.",
          "timestamp": "2026-12-29T15:33:19+01:00",
          "tree_id": "29e0eef433a0f4a110dcbe2ae7d153bb9177b2d7",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d99160e9d42d6cf8542c12634580f75f473f38f5"
        },
        "date": 1798554865412,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 3120065,
            "range": "±0.30%",
            "unit": "ops/sec",
            "extra": "97 samples"
          },
          {
            "name": "fib(20)",
            "value": 25194,
            "range": "±0.32%",
            "unit": "ops/sec",
            "extra": "99 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "moymoymox@gmail.com",
            "name": "Motoyuki Kimura",
            "username": "mox692"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ca7b1be96b34235866a2c9626e6d6b6279222aef",
          "message": "chore: update `gh-pages-branch` description (#313)\n\nBased on other examples in the README, this doesn't seem to be a\nrequired field.",
          "timestamp": "2026-12-29T15:41:51+01:00",
          "tree_id": "c221da3fcdd2a22ebe7702e0e918a296c3371c0e",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ca7b1be96b34235866a2c9626e6d6b6279222aef"
        },
        "date": 1798555370424,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 3111278,
            "range": "±0.20%",
            "unit": "ops/sec",
            "extra": "100 samples"
          },
          {
            "name": "fib(20)",
            "value": 25675,
            "range": "±0.28%",
            "unit": "ops/sec",
            "extra": "99 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "epompeii@protonmail.com",
            "name": "Everett Pompeii",
            "username": "epompeii"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd624f1228ba60e5525920052902c31eadd5483f",
          "message": "docs: add Bencher to Related actions (#237)\n\nHey `github-action-benchmark` team,\nThank you for creating and maintaining this GitHub Action! \nA couple of years ago, I needed to track performance in CI.\nUnfortunately, I was not able to use GitHub, and it needed to work\non-prem. So I had to roll my own solution. This eventually grew to be a\ntool called [Bencher](https://github.com/bencherdev/bencher).\n\nThe backend for Bencher is an open source API server with auth, so it\ncan handle a couple of things that this action cannot, like safely\nbenchmarking pull requests from forks, tracking multiple branches\nside-by-side, etc.\n\nIf you all would prefer to not merge this PR, I would totally\nunderstand. Thank you again for all the hard work.\nYou all's test files have been super helpful for building out the\nbenchmark harness adapters in Bencher.\nI have a shoutout to you all [at the bottom of this\nsection](https://bencher.dev/docs/reference/prior-art/#benchmark-tracking-tools)\nas a thank you!",
          "timestamp": "2026-12-29T15:45:07+01:00",
          "tree_id": "bfaebd47c6668bba39c348021df214484feb3256",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/fd624f1228ba60e5525920052902c31eadd5483f"
        },
        "date": 1798555636889,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 2877325,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "fib(20)",
            "value": 23282,
            "range": "±0.61%",
            "unit": "ops/sec",
            "extra": "99 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e",
          "message": "fix: decide bigger-is-better from the result unit (#365) (#410)\n\n## Problem\n\nThe direction of the comparison was fixed per tool. JMH and Go were\nalways treated as smaller-is-better, so JMH Throughput mode (`ops/s`,\n`ops/ms`, …) and Go rate metrics (`MB/s`) were judged backwards: alerts\nfired when throughput improved and stayed silent when it dropped.\n\nThis happened in our own CI: run 50800225224 failed on the JMH example\nbecause throughput doubled (1969458551 → 4084543212 ops/s) and was\nreported as \"2.07x worse\".\n\n## Change\n\nThe direction now comes from each result's unit, for every tool. The\nlogic lives in `src/direction/`, and `getRatio` in `write.ts` calls\n`isBiggerBetter(tool, current.unit)`. `getRatio` is the only place that\nuses the direction: the alert check, the PR/commit comment ratio column\nand the job summary all go through it. The chart page does not use it.\n\nRule, applied to the unit after `canonicalizeUnit` (trimmed, lowercased,\n`µs`/`μs` → `us`):\n\n- **Rate**: `<anything>/<time>` → bigger is better. Examples: `ops/s`,\n`ops/us`, `iter/sec`, `MB/s`, `req/s`.\n- **Time**: `<time>` or `<time>/<anything>` → smaller is better.\nExamples: `ns`, `ms`, `ns/iter`, `ns/op`, `s/op`.\n- The time units are `s`, `sec`, `second(s)`, `ms`, `us`, `ns`, `min`,\n`h`.\n\n## Exceptions and fallback\n\n- `customBiggerIsBetter` and `customSmallerIsBetter` ignore the unit.\nThe user picked the direction explicitly.\n- Any other unit (`B/op`, `allocs/op`, `cycles/iter`, empty, Go's\ncombined multi-metric strings) falls back to the tool's previous\ndefault. Everything that is not a rate or a time behaves exactly as\nbefore.\n\nThe ratio uses the current result's unit. `normalizeBenchmarkResult` has\nalready converted that result to the previous unit when the two are\nconvertible, so both values share a unit. Unit normalization itself is\nunchanged.\n\n## Behaviour change users may notice\n\n- Alerts for JMH throughput benchmarks and Go rate metrics (`MB/s` etc.)\nflip to the correct direction. A drop now alerts, and an improvement no\nlonger does.\n- A `pytest` or `benchmarkjs` result with a time unit would now be\nsmaller-is-better. Their extractors emit rate units, so nothing should\nchange in practice.\n- Risk: a unit that looks like a rate but is not meant to be\nbigger-is-better would flip. The custom tools remain the escape hatch.\n\nThe README gets a short \"Which direction is worse\" subsection under\n`alert-threshold`.\n\nFixes #365. Supersedes #366 and #374. Thanks to @lixiaoyong01 (#366) and\n@Boulea7 (#374) for the reports and the first fixes, which shaped this\none.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214565&installation_model_id=459970&pr_number=410&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F410&variant=prove_it_works&signature=57d2e94724ee13a39e5dae7be75f6862ff7cf5f98d3c49e3756b19ccdf86b648\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/410?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:38:14+01:00",
          "tree_id": "90757010265f1a35474165203d6c9d0b441a369b",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e"
        },
        "date": 1798627178969,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 3105881,
            "range": "±0.68%",
            "unit": "ops/sec",
            "extra": "99 samples"
          },
          {
            "name": "fib(20)",
            "value": 25725,
            "range": "±0.15%",
            "unit": "ops/sec",
            "extra": "99 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "24475e853f4068f010f37c87c79dca282565ecbf",
          "message": "docs: add a contribution policy for AI-assisted pull requests (#413)\n\n## What\n\nAdds a short contribution policy in three places:\n\n- `CONTRIBUTING.md`: a \"Before you open a pull request\" section at the\ntop (link an accepted issue, you are responsible for AI-assisted code,\nno mass submissions).\n- `.github/pull_request_template.md`: a short template with a `Closes #`\nline and a checklist that restates the policy.\n- `AGENTS.md`: a first line pointing AI agents at `CONTRIBUTING.md`, so\nthe rules reach tools that only read agent instructions.\n\n## Why\n\nThe repo is getting a stream of mass-produced AI-generated PRs from\naccounts that open on the order of a hundred PRs a month across dozens\nof repos, racing to \"fix\" fresh issues. For example, #400 arrived about\n7 hours after issue #390 was opened. Maintainers currently have no\nwritten basis for closing these, and contributors have no written\nexpectation to meet.\n\nThe wording and structure follow TanStack/ai: a rule in\n`CONTRIBUTING.md`, a checklist item in the PR template, and a pointer at\nthe top of `AGENTS.md`.\n\n## Trade-offs\n\n- The policy is about responsibility, not a ban: AI tools are explicitly\nallowed as long as the author understands, tests and verifies the\nchange.\n- Requiring an accepted issue (`help wanted` label, or a maintainer's\nagreement) adds a step for drive-by contributors; unsolicited PRs may be\nclosed without review. That is the intended filter.\n- The `help wanted` label already exists in the repo. No code changes.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217828&installation_model_id=459970&pr_number=413&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F413&variant=show_it_working&signature=63fc8d5607a66a53bf9796a21635398f0e98fc5853370a9271a900a53e1abf94\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/413?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:45:41+01:00",
          "tree_id": "bc0200a81f118f81f8419cacc50d23e340f2b2a8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/24475e853f4068f010f37c87c79dca282565ecbf"
        },
        "date": 1798627623823,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 2749378,
            "range": "±0.90%",
            "unit": "ops/sec",
            "extra": "97 samples"
          },
          {
            "name": "fib(20)",
            "value": 22227,
            "range": "±0.19%",
            "unit": "ops/sec",
            "extra": "99 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08",
          "message": "fix: report a missing external JSON file as a notice (#193) (#412)\n\nA missing `external-data-json-path` file is now reported with\n`core.notice` instead of `core.warning`. The message says the empty\nstart is expected on the first run and points at the input if it recurs.\nThe underlying error moves to `core.debug`. Behaviour is otherwise\nunchanged: the action still starts from empty data.\n\nWhy: the file is always absent on a first run, so a warning annotation\nis noise. It is a notice and not `core.info` so that it stays visible as\nan annotation. A wrong path therefore still surfaces on later runs.\n\nTrade-off: a notice is still an annotation on the run, just a less\nalarming one.\n\nFixes #193\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217228&installation_model_id=459970&pr_number=412&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F412&variant=prove_it_works&signature=3114fd9c10221fbb41ea5fb3a6d0c6a99b0b48d92bc78cede0b25998bdf38326\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/412?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T14:15:13+01:00",
          "tree_id": "4352c7632e11036f0ad2c9aa3783dbf3c0aaf827",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08"
        },
        "date": 1798636578039,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 2850859,
            "range": "±0.38%",
            "unit": "ops/sec",
            "extra": "98 samples"
          },
          {
            "name": "fib(20)",
            "value": 23508,
            "range": "±0.31%",
            "unit": "ops/sec",
            "extra": "97 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c673e062078b14f66481365bd86639e24ff0bcf7",
          "message": "docs: fix stale and wrong statements in README and action.yml (#411)\n\nCorrects statements in the README and `action.yml` that no longer match\nthe code. Fixes only: no sections are moved or added beyond one missing\ninput entry, so a later restructure can be a pure move.\n\n## Fixes\n\n**Pull request support**\n- Comment features now say that on `pull_request` events the comment\ngoes on the pull request (a PR review, `src/write.ts` →\n`leavePRComment`), and that this needs `pull-requests: write`.\n- Removed \"Support pull requests\" from Future work.\n- The \"do not run on pull requests\" advice is narrowed to what matters:\nnever push the GitHub Pages branch (`auto-push` or a manual push) from a\npull request. Caveat heading is now \"Push only from your branches\".\n\n**Inputs**\n- Added the missing `summary-always` entry.\n- `name`, `gh-pages-branch`, `benchmark-data-dir-path` are no longer\nmarked Required, in the README and in `action.yml`. They all have\ndefaults; the action reads them with `core.getInput` without `required`,\nand the runner does not enforce `required`, so behaviour does not\nchange.\n- `name` must be *unique* per benchmark suite, not \"identical\" (README\nand `action.yml`).\n- `github-token`: says when it is required (`auto-push`,\n`comment-always`, `comment-on-alert`, `gh-repository`, and events\nwithout a `head_commit`/`pull_request` payload such as `schedule`),\nmatching `src/config.ts` and `getCommit` in `src/extract.ts`.\n- `gh-repository`: `gh-token` → `github-token`, and dropped the claim\nthat the token can be omitted; `src/config.ts` rejects `gh-repository`\nwithout it.\n- `auto-push` now points to \"Charts on GitHub Pages\", not \"Commit\ncomment\".\n- `action.yml`: `tool` list adds `jmh` and `benchmarkluau` (already in\n`action-types.yml` and the code); `github-token` no longer claims a PAT\nis needed for public repositories. Both show on the Marketplace.\n\n**Examples**\n- Cache example and `minimal.yml`: the static key `${{ runner.os\n}}-benchmark` is written once and never updated, because `actions/cache`\ndoes not overwrite an existing key. Now a per-commit key with\n`restore-keys`, so each run restores the latest data and saves a new\nentry. Removed the trailing comment announcing a step that did not\nexist.\n- `actions/checkout@v7`, `actions/setup-go@v7`, `actions/cache@v6` in\nthe examples, matching the repo's workflows and the current releases.\n- Manual push uses `git push origin gh-pages:gh-pages` with the checkout\ncredentials instead of putting the token in a URL.\n- Units typo: \"iter/ns\" → \"ns/iter\".\n- Custom tool names written as `customBiggerIsBetter` /\n`customSmallerIsBetter`.\n- `@rhysd` → `@ktrz` as the example cc user.\n\n**Links**\n- Luau: link moved to `luau-lang/luau`; \"Coming soon\" and the `#` link\nreplaced by \"supported, no example yet\".\n- Catch2 setup link → `examples/catch2/README.md`; added Catch2 v2 and\nCriterion.rs, which have example READMEs (JMH has none, so no link).\n- `[BenchmarkTools.jl]` → `JuliaCI/BenchmarkTools.jl` (was\n`BaseBenchmarks.jl`).\n- Benchmark.Net workflow link → `benchmark-action`.\n\n## Not changed on purpose\n- Which tools are bigger- or smaller-is-better and the alert-direction\nwording: being rewritten in #365.\n- Screenshots hosted in `rhysd/ss`: separate PR.\n\n## Risks\n- `minimal.yml` cache keys change, so the first run after merge restores\nnothing for the minimal example. The old entry had not been updated\nsince its first save, so no real history is lost.\n- `required: false` on three inputs only changes metadata shown on the\nMarketplace and in editors.\n\nThanks to @miparnisari (#198: per-commit cache key, `@ktrz` example\nuser).\n\n**When squash-merging, keep the `Co-authored-by` trailers in the commit\nmessage.**\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214570&installation_model_id=459970&pr_number=411&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F411&variant=show_it_working&signature=8950e670b8129d44ca746a63b8d622c29b6d67db816773fcb454ab63882b41b7\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/411?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->\n\nCo-authored-by: Maria Ines Parnisari <maria.inesparnisari@okta.com>",
          "timestamp": "2026-12-30T14:52:41+01:00",
          "tree_id": "468afde8544c5401522aacd6798c237c57b60e5c",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c673e062078b14f66481365bd86639e24ff0bcf7"
        },
        "date": 1798638819257,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 3104655,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "98 samples"
          },
          {
            "name": "fib(20)",
            "value": 25136,
            "range": "±1.03%",
            "unit": "ops/sec",
            "extra": "100 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798641461382,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 3084588,
            "range": "±0.40%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "fib(20)",
            "value": 25244,
            "range": "±0.30%",
            "unit": "ops/sec",
            "extra": "101 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f072976f2753933d7231da24a1e01cbe4b004567",
          "message": "fix: take the pull request commit date from the checked-out commit (#327) (#343)\n\n## The bug\n\nFor `pull_request` events the action built the commit from\n`pull_request.head` and took its timestamp from\n`pr.head.repo.updated_at`. That is the time the repository's metadata\nlast changed, not the time of any commit. For a PR from a fork it can be\nmonths old, so the tooltip showed a date that had nothing to do with the\nbenchmarked code.\n\nThe `pull_request` payload carries no commit date at all: `head` has\nonly the sha, ref, user and repository. The other repository timestamps\n(`pushed_at`, `created_at`) describe the whole fork, not this PR;\n`pushed_at` changes when any branch of the fork is pushed.\n\n## The fix\n\nThe commit that was actually benchmarked is the one checked out. With\nthe default `actions/checkout` on `pull_request` that is the merge\ncommit of the PR, and with a head-ref checkout it is `pr.head.sha`\nitself. So for `pull_request` and `pull_request_target` payloads:\n\n- HEAD is `pr.head.sha`, or a merge commit with `pr.head.sha` as a\nparent → the committer date of HEAD (`git log -1 --format=%cI HEAD`).\n- Anything else → the timestamp is left undefined.\n\nUndefined rather than a guess, because the timestamp is display-only: it\nis shown in the chart tooltip and nothing sorts or compares by it. The\ntime of the run is already stored separately in each entry's `date`. A\nmade-up value (the current time, `updated_at`, `pushed_at`) would look\nauthoritative while being wrong. `Commit.timestamp` was already\noptional.\n\nThere is no GitHub API call and `github-token` is no longer used for\nthis.\n\nThe check lives in `src/commit/classifyHeadCommit.ts` and returns one of\nthree states, so the timestamp and the warning come from the same check:\n\n- `pull-request`: HEAD is the head or merge commit → date.\n- `other`: git works but HEAD is something else → no date, plus a\nwarning.\n- `unknown`: git cannot answer (not a repository, a command fails) → no\ndate, `core.debug` only.\n\n## The warning\n\nWhen HEAD is a different commit, the results are still recorded under\n`pr.head.sha`, although that is not what was benchmarked. That is worth\ntelling the user, so the action logs once:\n\n> The checked-out commit (1111111) is neither this pull request's head\ncommit (abcdef0) nor its merge commit, so the benchmark results are\nrecorded under the pull request's head commit without a commit date. See\nhttps://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date\n\nIt is a warning and not a failure: the run still produced valid results,\nand the common cause is `pull_request_target`, where checking out the\nbase branch is the safe default. The text deliberately does not tell\nusers to check out the PR head, because under `pull_request_target` that\nis the unsafe pattern.\n\n## Things worth a look\n\n- **Committer date, not author date.** A rebased or amended commit keeps\nits old author date. The committer date is when the commit took its\ncurrent form.\n- **Shallow clones.** In a depth-1 checkout, `git log --format=%P` shows\nno parents for HEAD, because the merge commit is the shallow boundary.\nThe parent check reads `git cat-file -p HEAD`, which still lists them.\n- **Tooltip.** `default_index_html.ts` now shows `<date> committed by\n@user` only when there is a date, and `committed by @user` otherwise, so\na missing date never renders as `undefined`. An `index.html` already on\na user's GitHub Pages branch is not regenerated, so existing pages show\n`undefined committed by` for such entries until the file is recreated.\n- **README.** A short caveat, \"Pull request commit date\", explains where\nthe date comes from and what the warning means. The warning links to it.\n\n@henrikingo's comment pointed to the merge-commit approach: take the\ndate from the locally checked-out merge commit of the PR.\n\nFixes #327",
          "timestamp": "2026-12-30T21:50:25+01:00",
          "tree_id": "826203a8b0b36796a6d4bcf8c112375956abc047",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/f072976f2753933d7231da24a1e01cbe4b004567"
        },
        "date": 1798663888044,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 2979513,
            "range": "±1.13%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "fib(20)",
            "value": 23493,
            "range": "±1.49%",
            "unit": "ops/sec",
            "extra": "97 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "110921f6f959c90e8facb7409ba551b8231c2b6e",
          "message": "ci: run the Blacksmith example jobs in parallel (#422)\n\n## What\n\nThe Blacksmith job in each example workflow no longer waits for the\nGitHub-hosted job (`needs: benchmark` removed). Its `if:` drops\n`!cancelled()`, which only existed so the job would still run after a\nfailed `needs` job, leaving `github.event_name != 'pull_request'`.\n\n## Why this is safe\n\n- The action already retries a rejected auto-push to gh-pages (fetch,\nre-apply, up to 10 attempts), so two jobs pushing at once are handled.\n- The two series write to separate `benchmark-data-dir-path` and `name`\nvalues, so they do not touch the same data.\n- No other job in these workflows depended on the chain.\n\n## Trade-offs\n\n- Concurrent pushes now exercise the retry path, so retry messages may\nshow up in the logs.\n- A push that fails all retries turns the job red.\n\n## Benefit\n\nWall time per workflow is the slower of the two jobs instead of their\nsum.\n\nThe Blacksmith jobs are skipped on `pull_request`, so the parallel push\npath only runs after merge.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801255867&installation_model_id=459970&pr_number=422&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F422&variant=prove_it_works&signature=410914da526648fbd64aef9c8d3f3a13ca5378fe4321ce297c46a8a54b185264\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/422?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T21:57:02+01:00",
          "tree_id": "a34ee416993b2efd3388aa5e5e7e6304ba46122d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/110921f6f959c90e8facb7409ba551b8231c2b6e"
        },
        "date": 1798664250458,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "fib(10)",
            "value": 3073083,
            "range": "±0.34%",
            "unit": "ops/sec",
            "extra": "99 samples"
          },
          {
            "name": "fib(20)",
            "value": 25569,
            "range": "±0.33%",
            "unit": "ops/sec",
            "extra": "98 samples"
          }
        ]
      }
    ],
    "C++ Benchmark (Blacksmith)": [
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b",
          "message": "ci: add a Blacksmith series to the benchmark example workflows (#392)\n\nRuns the benchmark example workflows on Blacksmith as well, stored as a\nseparate series, so run-to-run stability can be compared with the\nGitHub-hosted runners.\n\n**What runs where**\n\n- The existing jobs stay on `ubuntu-latest` with the same check names,\nseries names, data paths and alert settings.\n- Each example workflow gets a second job on\n`blacksmith-2vcpu-ubuntu-2404`, a fixed size. Unit tests, lint and the\nrest of CI are unchanged.\n- The Blacksmith jobs run on pushes to master only, never on pull\nrequests.\n\n**Separate series**\n\n- Series names get a ` (Blacksmith)` suffix, and the data goes to\n`dev/bench/blacksmith` on the same `gh-pages` branches, including the\nseparate results repository.\n- The examples that use a cache instead of `gh-pages` get their own\ncache key and path.\n- Alerts stay on the GitHub series only.\n\n**Trade-offs and risks**\n\n- **Prerequisite:** the Blacksmith GitHub app must be installed on the\n`benchmark-action` org with access to this repository. Otherwise these\njobs queue forever.\n- The Blacksmith job waits for the GitHub job, so the two do not race to\npush `gh-pages`. It still runs if the GitHub job fails, because skipping\nit after a noisy GitHub run would bias the comparison. Different\nworkflows can still collide, as they do today, and rely on the action's\npush retry.\n- Both series grow only when master moves, so it takes a number of\nmerges before the variation numbers mean much.\n- The cache-based examples use a fixed cache key, so their stored data\ndoes not grow after the first save. The stability comparison comes from\nthe `gh-pages` series.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136793&installation_model_id=459970&pr_number=392&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F392&variant=prove_it_works&signature=463e8b3a958ea0971bda236938b735819c72ba04ee40298374c18dafb9b5fc80\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/392?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T13:42:58+01:00",
          "tree_id": "1c81c6e1cb1726716c23c256c9b5cbd131ecf020",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b"
        },
        "date": 1798548288398,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 103.5738763099577,
            "unit": "ns/iter",
            "extra": "iterations: 6703272\ncpu: 103.56466066124128 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 12875.123463508948,
            "unit": "ns/iter",
            "extra": "iterations: 53287\ncpu: 12868.150017827988 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "08bae515c70f59db6213a534f030c63964540d6b",
          "message": "feat(config): add benchmark-commit input (#391)\n\n### Description\n\n**What changes for users**\n\n- New optional input `benchmark-commit`: the id of the commit that was\nbenchmarked, for when that is not the commit that triggered the\nworkflow. It works with every tool. Without it, nothing changes.\n- The id is stored in the benchmark data as `benchmarkCommit: { id }`,\nnext to `commit`.\n- The chart shows this id on the x-axis and as the tooltip title.\n- The previous result to compare with is the last one with a different\nbenchmarked commit. Results without `benchmarkCommit`, including all\nexisting data, use `commit`.\n- A value that is not 7 to 40 hexadecimal characters fails the run with\na clear error.\n\n```yaml\n- name: Read the benchmarked commit\n  id: benchmarked\n  run: echo \"commit=$(jq -r .commit_info.id output.json)\" >> \"$GITHUB_OUTPUT\"\n- name: Store benchmark result\n  uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    benchmark-commit: ${{ steps.benchmarked.outputs.commit }}\n```\n\n**Why**\n\nIn #227 the benchmarks run in a closed repository, which pushes\n`output.json` to a public one where this action runs. The action stored\nthe commit that added the file. `ref` cannot fix that: a push event\nignores it, and on `workflow_dispatch` it is looked up in the public\nrepository, where the benchmarked commit does not exist.\n\n**Decisions and trade-offs**\n\n- `commit` keeps its meaning, the triggering commit. Commit comments and\nchart links need a commit that exists in this repository.\n- An explicit input instead of reading the id from the pytest output: it\nworks for every tool, and stored ids do not change for existing pytest\nusers.\n- Comments and the job summary are unchanged, so their tables still show\nthe triggering commits. Two benchmarked commits stored from the same\ntriggering commit therefore show the same id in both columns.\n- The chart tooltip still shows the message, time and committer of the\ntriggering commit, because only the id of the benchmarked commit is\nknown.\n- Ids are compared exactly, apart from upper and lower case. A short and\na full id of the same commit count as different commits; the README says\nto always use the same length.\n\n**Worth checking**\n\n- The action never overwrites an existing `index.html`, so current users\nsee the new chart label only after deleting that file or changing their\nown version. The README explains this.\n- The condition in `addBenchmarkEntry.ts`, which decides which result\nalerts and comments compare with.\n\nPart of #227\nRelated: #93\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136488&installation_model_id=459970&pr_number=391&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F391&variant=show_it_working&signature=c73ca99637883be93c341a3a89c518ac1fa718fbbf199e56d77f4d82323706ff\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/391?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T14:01:59+01:00",
          "tree_id": "e2538bd4899a030d5b9159629d4d10a8af4f9f58",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/08bae515c70f59db6213a534f030c63964540d6b"
        },
        "date": 1798549374518,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 98.35098269989508,
            "unit": "ns/iter",
            "extra": "iterations: 7037703\ncpu: 98.19712752868374 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 12517.605438760142,
            "unit": "ns/iter",
            "extra": "iterations: 55748\ncpu: 12511.529005524862 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9188647ed74a2eb38233039b1b0191ddab0ba58d",
          "message": "chore(deps-dev): bump @babel/core from 7.23.9 to 7.29.7 (#369)\n\nBumps\n[@babel/core](https://github.com/babel/babel/tree/HEAD/packages/babel-core)\nfrom 7.23.9 to 7.29.7.\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/babel/babel/releases\">@​babel/core's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v7.29.7 (2026-05-25)</h2>\n<p>Re-release all packages with npm provenance attestations</p>\n<h2>v7.29.6 (2026-05-25)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18014\">#18014</a>\nCatchup source map position in preserveFormat (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18001\">#18001</a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>, <code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17998\">#17998</a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a href=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 3</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n<li>Mateusz Burzyński (<a\nhref=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n<li>Nicolò Ribaudo (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n<h2>v7.29.5 (2026-05-05)</h2>\n<h4>:house:  Internal</h4>\n<ul>\n<li><code>babel-preset-env</code>\n<ul>\n<li>Update <code>@babel/*</code> dependencies</li>\n</ul>\n</li>\n</ul>\n<h2>v7.29.4 (2026-05-05)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-plugin-transform-modules-systemjs</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17974\">#17974</a>\n[7.x backport]fix(systemjs): improve module string name support (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 1</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n<h2>v7.29.3 (2026-04-30)</h2>\n<h4>:eyeglasses: Spec Compliance</h4>\n<ul>\n<li><code>babel-parser</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17923\">#17923</a>\nSupport flow extends bound (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-helper-create-class-features-plugin</code>,\n<code>babel-plugin-proposal-decorators</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17931\">#17931</a>\nfix(decorators): replace super within all removed static elements (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-register</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17915\">#17915</a> Fix\nthread synchronization issues in <code>@babel/register</code> (<a\nhref=\"https://github.com/liuxingbaoyu\"><code>@​liuxingbaoyu</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-compat-data</code>,\n<code>babel-plugin-bugfix-safari-rest-destructuring-rhs-array</code>,\n<code>babel-preset-env</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17788\">#17788</a> Add\nbugfix plugin for Safari array rest destructuring bug (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:nail_care: Polish</h4>\n<ul>\n<li><code>babel-parser</code></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/babel/babel/commit/4fba7541180bf5f58256d8e358b544e3831ad090\"><code>4fba754</code></a>\nv7.29.7</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/04ea6b27fdac8f40c3481aec2080ac9678779509\"><code>04ea6b2</code></a>\nv7.29.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99f498a9b9fa0b900d603fbe8f6601bb3b9e42bb\"><code>99f498a</code></a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/18001\">#18001</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/feba0a3654c596bd369d1ef1231f5d56666d56dc\"><code>feba0a3</code></a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17998\">#17998</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/aa8394e454337d118ac3d40bfa3ee1a3cb3f3ed2\"><code>aa8394e</code></a>\nv7.29.0</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/ad0d03f0c92404a60ec6b1c12f15febd38e2397a\"><code>ad0d03f</code></a>\n[7.x backport] feat: Allow specifying startLine in code frame (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17739\">#17739</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/d7f400889567ae18ef9ac41b024b5120f6060e17\"><code>d7f4008</code></a>\nv7.28.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/e130225028e93e106135586f344cfa44c4aac847\"><code>e130225</code></a>\nPolish(standalone): improve message on invalid preset/plugin (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17606\">#17606</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99dcba5e71de3bd81ce14077cfa5b6df58e9b177\"><code>99dcba5</code></a>\nchore: enable some ts-eslint rules (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17592\">#17592</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/c92c4919771105140015167f25f7bacac77c90d9\"><code>c92c491</code></a>\nImprove Unicode handling in code-frame tokenizer (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17589\">#17589</a>)</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/babel/babel/commits/v7.29.7/packages/babel-core\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for <code>@​babel/core</code> since your current version.</p>\n</details>\n<br />\n\n\n[![Dependabot compatibility\nscore](https://dependabot-badges.githubapp.com/badges/compatibility_score?dependency-name=@babel/core&package-manager=npm_and_yarn&previous-version=7.23.9&new-version=7.29.7)](https://docs.github.com/en/github/managing-security-vulnerabilities/about-dependabot-security-updates#about-compatibility-scores)\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:41:35+01:00",
          "tree_id": "7d9b3beb4b7efa8b785dfdfaf77a13c5ebafb567",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/9188647ed74a2eb38233039b1b0191ddab0ba58d"
        },
        "date": 1798551742771,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 102.92790397048594,
            "unit": "ns/iter",
            "extra": "iterations: 6576978\ncpu: 102.87613444959068 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 13331.368373764584,
            "unit": "ns/iter",
            "extra": "iterations: 52311\ncpu: 13329.560474852324 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c679a8149489e87a4a23303529a90c8548c4efcb",
          "message": "chore(deps): bump esbuild and tsx (#356)\n\nBumps [esbuild](https://github.com/evanw/esbuild) to 0.28.1 and updates\nancestor dependency [tsx](https://github.com/privatenumber/tsx). These\ndependencies need to be updated together.\n\nUpdates `esbuild` from 0.27.7 to 0.28.1\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/releases\">esbuild's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();</p>\n<p></code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Changelog</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/blob/main/CHANGELOG.md\">esbuild's\nchangelog</a>.</em></p>\n<blockquote>\n<h2>0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();<br />\n</code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/bb9db84c02433fbe37b3509f53f9f3e3cc48725e\"><code>bb9db84</code></a>\npublish 0.28.1 to npm</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/9ff053e53b8eeb990f59355dbea365277ac45ee2\"><code>9ff053e</code></a>\nsecurity: add integrity checks to the Deno API</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/0a9bf2135b67c7e28989a5ba19f0f000805a5ab5\"><code>0a9bf21</code></a>\nenforce non-negative size in gzip parser</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/e2a1a7132058ee067fe736eac15f695861b8654e\"><code>e2a1a71</code></a>\nsecurity: forbid <code>\\\\</code> in local dev server requests</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/83a2cbfc35809f4fd5152da59572d7bed7739d78\"><code>83a2cbf</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>:\ndon't inline <code>using</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/308ad745d824c77bc607603451b257d0f2fd9a38\"><code>308ad74</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4471\">#4471</a>:\nrenaming of nested <code>var</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/f013f5f99a015bce92ec48d49181d4ad3177b29b\"><code>f013f5f</code></a>\nfix some typos</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/aafd6e48b1088336a5f5a17e930be7e840d43d8c\"><code>aafd6e4</code></a>\nchore: fix some minor issues in comments (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4462\">#4462</a>)</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/15300c30b5e22f7cfcbed850c246d35095658386\"><code>15300c3</code></a>\nfollow up: cjs evaluation fixes</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/1bda0c31d7697c0af44b3ab39b81e599e559a395\"><code>1bda0c3</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4467\">#4467</a>:\nesm evaluation fixes</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/evanw/esbuild/compare/v0.27.7...v0.28.1\">compare\nview</a></li>\n</ul>\n</details>\n<br />\n\nUpdates `tsx` from 4.21.0 to 4.22.4\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/privatenumber/tsx/releases\">tsx's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v4.22.4</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.3...v4.22.4\">4.22.4</a>\n(2026-05-31)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\">1ce8463</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.4\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.3</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.2...v4.22.3\">4.22.3</a>\n(2026-05-19)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>decode typed loader source (<a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\">dce02fc</a>)</li>\n<li>preserve entrypoint with TypeScript preload hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\">68f72f3</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.3\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.2</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.1...v4.22.2\">4.22.2</a>\n(2026-05-18)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>preserve CJS JSON require in ESM hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\">35b700b</a>)</li>\n<li>preserve named exports from CommonJS TypeScript (<a\nhref=\"https://github.com/privatenumber/tsx/commit/11de737dae1fb9dae28db3716df5b1a7e1a6a089\">11de737</a>)</li>\n<li>support module.exports require(esm) interop (<a\nhref=\"https://github.com/privatenumber/tsx/commit/cf8f19918e4e0a0dc5ee5c52d8cc15e5e22d7c49\">cf8f199</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.2\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.1</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.0...v4.22.1\">4.22.1</a>\n(2026-05-17)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve tsconfig path aliases containing a colon (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/780\">#780</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/6979f28810829dc79ec9baf406e162a18b65ab4b\">6979f28</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.1\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\"><code>1ce8463</code></a>\nfix: resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\"><code>dce02fc</code></a>\nfix: decode typed loader source</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\"><code>68f72f3</code></a>\nfix: preserve entrypoint with TypeScript preload hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/69455cfefbfe71100a3c58d3ce7cea42445d9113\"><code>69455cf</code></a>\ntest: cover package exports for ambiguous ESM reexports</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\"><code>35b700b</code></a>\nfix: preserve CJS JSON require in ESM hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/ef807dba6832260fb4cafd78d81f5469a733966b\"><code>ef807db</code></a>\nchore: update testing dependencies</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/3917090d4f61863ea6ea16e4a9a3722a112cc3f7\"><code>3917090</code></a>\ntest: document compatibility test taxonomy</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/de8113ffa8edbcd4e05fa218324c3e8c2a4afdbe\"><code>de8113f</code></a>\nrefactor: centralize Node capability facts</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/c1f62db45ada60b24ceb3dfdf7f64173d9a15396\"><code>c1f62db</code></a>\ntest: consolidate tsconfig path edge coverage</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/4e08174ec10276ac71c9a69eb28426ad702d0c76\"><code>4e08174</code></a>\ntest: consolidate loader hook coverage</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.21.0...v4.22.4\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for tsx since your current version.</p>\n</details>\n<br />\n\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:49:48+01:00",
          "tree_id": "27ba489d0b921fc96b665b73acb20e8e85fa6a1d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c679a8149489e87a4a23303529a90c8548c4efcb"
        },
        "date": 1798552250018,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 99.23124221025391,
            "unit": "ns/iter",
            "extra": "iterations: 7379894\ncpu: 99.19735527366653 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 12433.401094909905,
            "unit": "ns/iter",
            "extra": "iterations: 56443\ncpu: 12405.492355119322 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ffb619ef3cc67b7f01fd607a991f1888c309def",
          "message": "chore(deps): bump zod, markdown-it, brace-expansion, cross-spawn and js-yaml (#397)",
          "timestamp": "2026-12-29T15:02:29+01:00",
          "tree_id": "c0c351914e5e6dd1257d382c9484e062d028f517",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/8ffb619ef3cc67b7f01fd607a991f1888c309def"
        },
        "date": 1798552999809,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 95.84784190536276,
            "unit": "ns/iter",
            "extra": "iterations: 7055622\ncpu: 94.64590733460496 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 11794.365476887053,
            "unit": "ns/iter",
            "extra": "iterations: 59815\ncpu: 11793.66506729081 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d1a33ab636bc83327385b54237d23a68297beead",
          "message": "feat(config): add tool-options.pytest.use-commit-info (#393)\n\n### Description\n\n**What changes for users**\n\nNew opt-in option `use-commit-info` for the `pytest` tool, off by\ndefault. pytest-benchmark writes the id of the current commit and the\ntime the benchmarks ran to its JSON output. With the option on, the\naction stores:\n\n- `commit_info.id` as the benchmarked commit, so no extra step is needed\nto read it and pass it to `benchmark-commit`\n- `datetime` as the `date` of the result, instead of the time the action\nran\n\n```yaml\n- uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    tool-options: |\n      pytest:\n        use-commit-info: true\n```\n\n**Which commit is used**\n\n1. The `benchmark-commit` input, when it is set.\n2. `commit_info.id` from the pytest output, when the option is on and\nthe id is a full commit id of 40 hexadecimal characters.\n3. Otherwise no benchmarked commit is stored, as today.\n\n**Which date is used**\n\n1. `datetime` from the pytest output, when the option is on and the\nvalue is a full, valid timestamp. This also applies when\n`benchmark-commit` is set.\n2. Otherwise the time the action runs, as today.\n\nA `datetime` without a timezone is read as UTC, because older\npytest-benchmark versions write UTC without saying so.\n\n**What stays on the triggering commit**\n\nCommit comments, the job summary, chart links, and the message, time and\ncommitter in the chart tooltip. Only the id is read from `commit_info`,\nnot its commit times.\n\n**Trade-offs and risks**\n\n- **Do not enable it when the benchmarks run in a different repository\nor submodule from the code being tested.** `commit_info` then describes\nthe repository of the benchmarks, so every result gets the same commit\nuntil that repository changes. Results with the same commit are not\ncompared with each other, so comparisons and alerts silently stop. The\nREADME warns about this, and it is why the option is off by default.\n- An id that cannot be used, such as `unversioned`, `unknown` or a short\nid, is ignored without an error or a log message. An invalid\n`benchmark-commit` input still fails the run: that value was given on\npurpose, while pytest-benchmark writes these placeholders itself when it\nfinds no repository.\n- A missing or invalid `datetime` also falls back without an error or a\nlog message.\n- Results stay in the order in which they are stored. Storing an older\npytest output later gives it an earlier `date` than the result before\nit, but does not move it in the chart or change which result it is\ncompared with.\n\nCloses #227\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?claim=Prove+that+a+short+or+placeholder+commit+id+is+ignored&expires=1801138345&installation_model_id=459970&pr_number=393&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F393&variant=claim&signature=6361093010697e53188e91ff6d6fb26548e26f600c11048199d6dfd00d38d8ed\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/light.svg\"><img\nalt=\"Prove that a short or placeholder commit id is ignored\"\nsrc=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"\nwidth=\"380\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/393?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T15:16:05+01:00",
          "tree_id": "0d62db2ebaeef520ec418c0b5d653eff85b1bba8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d1a33ab636bc83327385b54237d23a68297beead"
        },
        "date": 1798553808329,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 91.05754565964855,
            "unit": "ns/iter",
            "extra": "iterations: 7705655\ncpu: 90.7311578314887 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 12435.99318436718,
            "unit": "ns/iter",
            "extra": "iterations: 57955\ncpu: 12377.0308687775 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d99160e9d42d6cf8542c12634580f75f473f38f5",
          "message": "chore(deps): bump @actions/github to 8.0.1 (#398)\n\n## Change\n\nBumps `@actions/github` from 5.1.1 to 8.0.1. This is a **runtime**\ndependency: `scripts/prepare-release.sh` ships production `node_modules`\non the release branch, so this changes what the action runs.\n\nReplaces #345, #341 and #340.\n\n## Why 8 and not 9\n\n`@actions/github` 9.x is ESM-only. This repo compiles to CommonJS, and\n`require('@actions/github')` on 9.x fails with\n`ERR_PACKAGE_PATH_NOT_EXPORTED`. 8.0.1 still ships a CommonJS entry. It\npulls in the ESM-only `@octokit/*` v7+ packages, and Node 24 (`using:\nnode24`) loads those through `require()` without problems.\n\nThis also clears the 6 moderate `@octokit/*` ReDoS advisories, so `npm\naudit --omit=dev` now reports 0 vulnerabilities.\n\n## Jest change\n\nJest's module loader cannot `require()` ESM, so any suite that loads the\nreal `@actions/github` broke. Today that is\n`test/extractGoResult.spec.ts`: it imports `src/extract.ts`, and\n`src/extract.ts` imports `@actions/github`. The other suites mock the\nmodule.\n\n`jest.config.js` now transforms only the ESM-only packages in that\ndependency chain (`@octokit/*`, `before-after-hook`,\n`universal-user-agent`, `json-with-bigint`, `content-type`) with\n`babel-jest` and `@babel/plugin-transform-modules-commonjs`. This adds\none devDependency, on 7.x to match the `@babel/core` 7 that Jest 29\nships with. TypeScript still goes through ts-jest with full\ntype-checking. The config moves from the deprecated `globals['ts-jest']`\nto the `transform` form.\n\nWhy not the alternatives:\n- **A second ts-jest entry for `.js`:** ts-jest caches one config per\nJest config, so a second entry silently reuses the first one's options.\n- **`isolatedModules` on the single ts-jest entry:** it works, but it\nwould turn off type-checking for every spec.\n- **Moving `extractGoResult` out of `extract.ts` to avoid the import:**\nit would only fix the one spec, and the next suite that loads the real\nmodule would break the same way.\n\nTrade-off: if a future `@actions/github` release adds a new ESM-only\ntransitive package, the list needs that package added. The failure is\nloud: \"Cannot use import statement outside a module\", naming the\npackage.\n\n## Source changes\n\nNone. `src/` compiles against the 8.x types unchanged.\n\n## Runtime checks (no network, dummy token)\n\nThese were run against the built `dist`, once with the full dev tree and\nonce with a fresh `npm ci --omit=dev` copy, which mirrors what is\nreleased:\n- `getOctokit('dummy').rest.repos.getCommit`,\n`repos.createCommitComment`, `pulls.listReviews`, `pulls.createReview`\nand `pulls.updateReview` are all functions.\n- Every built module that imports `@actions/github` loads through\n`require()`. These are `extract`, `write`, `git`,\n`comment/leavePRComment`, `comment/leaveCommitComment` and\n`comment/findExistingPRReviewId`.\n- With a stubbed `request` hook, `repos.getCommit` and\n`pulls.createReview` resolve to the expected routes. This exercises the\nrequest pipeline without sending anything.\n- `node dist/src/index.js` with no inputs gets past module loading and\nfails on input validation, as expected.\n\nCI's example jobs use a real token, and they exercise the commit comment\nand PR review calls end to end.",
          "timestamp": "2026-12-29T15:33:19+01:00",
          "tree_id": "29e0eef433a0f4a110dcbe2ae7d153bb9177b2d7",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d99160e9d42d6cf8542c12634580f75f473f38f5"
        },
        "date": 1798554850936,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 93.36624078119004,
            "unit": "ns/iter",
            "extra": "iterations: 7364969\ncpu: 92.39978158767539 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 12300.42280167352,
            "unit": "ns/iter",
            "extra": "iterations: 54496\ncpu: 12228.584978714032 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "moymoymox@gmail.com",
            "name": "Motoyuki Kimura",
            "username": "mox692"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ca7b1be96b34235866a2c9626e6d6b6279222aef",
          "message": "chore: update `gh-pages-branch` description (#313)\n\nBased on other examples in the README, this doesn't seem to be a\nrequired field.",
          "timestamp": "2026-12-29T15:41:51+01:00",
          "tree_id": "c221da3fcdd2a22ebe7702e0e918a296c3371c0e",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ca7b1be96b34235866a2c9626e6d6b6279222aef"
        },
        "date": 1798555355985,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 93.67362183527722,
            "unit": "ns/iter",
            "extra": "iterations: 7587355\ncpu: 93.58869961930081 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 12007.09740787494,
            "unit": "ns/iter",
            "extra": "iterations: 57829\ncpu: 11999.273634335714 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "epompeii@protonmail.com",
            "name": "Everett Pompeii",
            "username": "epompeii"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd624f1228ba60e5525920052902c31eadd5483f",
          "message": "docs: add Bencher to Related actions (#237)\n\nHey `github-action-benchmark` team,\nThank you for creating and maintaining this GitHub Action! \nA couple of years ago, I needed to track performance in CI.\nUnfortunately, I was not able to use GitHub, and it needed to work\non-prem. So I had to roll my own solution. This eventually grew to be a\ntool called [Bencher](https://github.com/bencherdev/bencher).\n\nThe backend for Bencher is an open source API server with auth, so it\ncan handle a couple of things that this action cannot, like safely\nbenchmarking pull requests from forks, tracking multiple branches\nside-by-side, etc.\n\nIf you all would prefer to not merge this PR, I would totally\nunderstand. Thank you again for all the hard work.\nYou all's test files have been super helpful for building out the\nbenchmark harness adapters in Bencher.\nI have a shoutout to you all [at the bottom of this\nsection](https://bencher.dev/docs/reference/prior-art/#benchmark-tracking-tools)\nas a thank you!",
          "timestamp": "2026-12-29T15:45:07+01:00",
          "tree_id": "bfaebd47c6668bba39c348021df214484feb3256",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/fd624f1228ba60e5525920052902c31eadd5483f"
        },
        "date": 1798555570513,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 91.211949330482,
            "unit": "ns/iter",
            "extra": "iterations: 7623992\ncpu: 91.20667545296482 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 11272.623111990773,
            "unit": "ns/iter",
            "extra": "iterations: 61639\ncpu: 11271.711400249842 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e",
          "message": "fix: decide bigger-is-better from the result unit (#365) (#410)\n\n## Problem\n\nThe direction of the comparison was fixed per tool. JMH and Go were\nalways treated as smaller-is-better, so JMH Throughput mode (`ops/s`,\n`ops/ms`, …) and Go rate metrics (`MB/s`) were judged backwards: alerts\nfired when throughput improved and stayed silent when it dropped.\n\nThis happened in our own CI: run 50800225224 failed on the JMH example\nbecause throughput doubled (1969458551 → 4084543212 ops/s) and was\nreported as \"2.07x worse\".\n\n## Change\n\nThe direction now comes from each result's unit, for every tool. The\nlogic lives in `src/direction/`, and `getRatio` in `write.ts` calls\n`isBiggerBetter(tool, current.unit)`. `getRatio` is the only place that\nuses the direction: the alert check, the PR/commit comment ratio column\nand the job summary all go through it. The chart page does not use it.\n\nRule, applied to the unit after `canonicalizeUnit` (trimmed, lowercased,\n`µs`/`μs` → `us`):\n\n- **Rate**: `<anything>/<time>` → bigger is better. Examples: `ops/s`,\n`ops/us`, `iter/sec`, `MB/s`, `req/s`.\n- **Time**: `<time>` or `<time>/<anything>` → smaller is better.\nExamples: `ns`, `ms`, `ns/iter`, `ns/op`, `s/op`.\n- The time units are `s`, `sec`, `second(s)`, `ms`, `us`, `ns`, `min`,\n`h`.\n\n## Exceptions and fallback\n\n- `customBiggerIsBetter` and `customSmallerIsBetter` ignore the unit.\nThe user picked the direction explicitly.\n- Any other unit (`B/op`, `allocs/op`, `cycles/iter`, empty, Go's\ncombined multi-metric strings) falls back to the tool's previous\ndefault. Everything that is not a rate or a time behaves exactly as\nbefore.\n\nThe ratio uses the current result's unit. `normalizeBenchmarkResult` has\nalready converted that result to the previous unit when the two are\nconvertible, so both values share a unit. Unit normalization itself is\nunchanged.\n\n## Behaviour change users may notice\n\n- Alerts for JMH throughput benchmarks and Go rate metrics (`MB/s` etc.)\nflip to the correct direction. A drop now alerts, and an improvement no\nlonger does.\n- A `pytest` or `benchmarkjs` result with a time unit would now be\nsmaller-is-better. Their extractors emit rate units, so nothing should\nchange in practice.\n- Risk: a unit that looks like a rate but is not meant to be\nbigger-is-better would flip. The custom tools remain the escape hatch.\n\nThe README gets a short \"Which direction is worse\" subsection under\n`alert-threshold`.\n\nFixes #365. Supersedes #366 and #374. Thanks to @lixiaoyong01 (#366) and\n@Boulea7 (#374) for the reports and the first fixes, which shaped this\none.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214565&installation_model_id=459970&pr_number=410&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F410&variant=prove_it_works&signature=57d2e94724ee13a39e5dae7be75f6862ff7cf5f98d3c49e3756b19ccdf86b648\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/410?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:38:14+01:00",
          "tree_id": "90757010265f1a35474165203d6c9d0b441a369b",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e"
        },
        "date": 1798627138279,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 95.52603740663493,
            "unit": "ns/iter",
            "extra": "iterations: 7193804\ncpu: 95.48981011993098 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 12319.558653812326,
            "unit": "ns/iter",
            "extra": "iterations: 56842\ncpu: 12317.694908694271 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "24475e853f4068f010f37c87c79dca282565ecbf",
          "message": "docs: add a contribution policy for AI-assisted pull requests (#413)\n\n## What\n\nAdds a short contribution policy in three places:\n\n- `CONTRIBUTING.md`: a \"Before you open a pull request\" section at the\ntop (link an accepted issue, you are responsible for AI-assisted code,\nno mass submissions).\n- `.github/pull_request_template.md`: a short template with a `Closes #`\nline and a checklist that restates the policy.\n- `AGENTS.md`: a first line pointing AI agents at `CONTRIBUTING.md`, so\nthe rules reach tools that only read agent instructions.\n\n## Why\n\nThe repo is getting a stream of mass-produced AI-generated PRs from\naccounts that open on the order of a hundred PRs a month across dozens\nof repos, racing to \"fix\" fresh issues. For example, #400 arrived about\n7 hours after issue #390 was opened. Maintainers currently have no\nwritten basis for closing these, and contributors have no written\nexpectation to meet.\n\nThe wording and structure follow TanStack/ai: a rule in\n`CONTRIBUTING.md`, a checklist item in the PR template, and a pointer at\nthe top of `AGENTS.md`.\n\n## Trade-offs\n\n- The policy is about responsibility, not a ban: AI tools are explicitly\nallowed as long as the author understands, tests and verifies the\nchange.\n- Requiring an accepted issue (`help wanted` label, or a maintainer's\nagreement) adds a step for drive-by contributors; unsolicited PRs may be\nclosed without review. That is the intended filter.\n- The `help wanted` label already exists in the repo. No code changes.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217828&installation_model_id=459970&pr_number=413&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F413&variant=show_it_working&signature=63fc8d5607a66a53bf9796a21635398f0e98fc5853370a9271a900a53e1abf94\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/413?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:45:41+01:00",
          "tree_id": "bc0200a81f118f81f8419cacc50d23e340f2b2a8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/24475e853f4068f010f37c87c79dca282565ecbf"
        },
        "date": 1798627588395,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 101.98377427886179,
            "unit": "ns/iter",
            "extra": "iterations: 6689564\ncpu: 101.91887378609428 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 13220.181597287623,
            "unit": "ns/iter",
            "extra": "iterations: 53090\ncpu: 13202.40533057073 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08",
          "message": "fix: report a missing external JSON file as a notice (#193) (#412)\n\nA missing `external-data-json-path` file is now reported with\n`core.notice` instead of `core.warning`. The message says the empty\nstart is expected on the first run and points at the input if it recurs.\nThe underlying error moves to `core.debug`. Behaviour is otherwise\nunchanged: the action still starts from empty data.\n\nWhy: the file is always absent on a first run, so a warning annotation\nis noise. It is a notice and not `core.info` so that it stays visible as\nan annotation. A wrong path therefore still surfaces on later runs.\n\nTrade-off: a notice is still an annotation on the run, just a less\nalarming one.\n\nFixes #193\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217228&installation_model_id=459970&pr_number=412&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F412&variant=prove_it_works&signature=3114fd9c10221fbb41ea5fb3a6d0c6a99b0b48d92bc78cede0b25998bdf38326\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/412?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T14:15:13+01:00",
          "tree_id": "4352c7632e11036f0ad2c9aa3783dbf3c0aaf827",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08"
        },
        "date": 1798636580767,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 91.20576102639171,
            "unit": "ns/iter",
            "extra": "iterations: 8046830\ncpu: 90.97866489039784 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 11416.86755090922,
            "unit": "ns/iter",
            "extra": "iterations: 58732\ncpu: 11403.621415923177 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c673e062078b14f66481365bd86639e24ff0bcf7",
          "message": "docs: fix stale and wrong statements in README and action.yml (#411)\n\nCorrects statements in the README and `action.yml` that no longer match\nthe code. Fixes only: no sections are moved or added beyond one missing\ninput entry, so a later restructure can be a pure move.\n\n## Fixes\n\n**Pull request support**\n- Comment features now say that on `pull_request` events the comment\ngoes on the pull request (a PR review, `src/write.ts` →\n`leavePRComment`), and that this needs `pull-requests: write`.\n- Removed \"Support pull requests\" from Future work.\n- The \"do not run on pull requests\" advice is narrowed to what matters:\nnever push the GitHub Pages branch (`auto-push` or a manual push) from a\npull request. Caveat heading is now \"Push only from your branches\".\n\n**Inputs**\n- Added the missing `summary-always` entry.\n- `name`, `gh-pages-branch`, `benchmark-data-dir-path` are no longer\nmarked Required, in the README and in `action.yml`. They all have\ndefaults; the action reads them with `core.getInput` without `required`,\nand the runner does not enforce `required`, so behaviour does not\nchange.\n- `name` must be *unique* per benchmark suite, not \"identical\" (README\nand `action.yml`).\n- `github-token`: says when it is required (`auto-push`,\n`comment-always`, `comment-on-alert`, `gh-repository`, and events\nwithout a `head_commit`/`pull_request` payload such as `schedule`),\nmatching `src/config.ts` and `getCommit` in `src/extract.ts`.\n- `gh-repository`: `gh-token` → `github-token`, and dropped the claim\nthat the token can be omitted; `src/config.ts` rejects `gh-repository`\nwithout it.\n- `auto-push` now points to \"Charts on GitHub Pages\", not \"Commit\ncomment\".\n- `action.yml`: `tool` list adds `jmh` and `benchmarkluau` (already in\n`action-types.yml` and the code); `github-token` no longer claims a PAT\nis needed for public repositories. Both show on the Marketplace.\n\n**Examples**\n- Cache example and `minimal.yml`: the static key `${{ runner.os\n}}-benchmark` is written once and never updated, because `actions/cache`\ndoes not overwrite an existing key. Now a per-commit key with\n`restore-keys`, so each run restores the latest data and saves a new\nentry. Removed the trailing comment announcing a step that did not\nexist.\n- `actions/checkout@v7`, `actions/setup-go@v7`, `actions/cache@v6` in\nthe examples, matching the repo's workflows and the current releases.\n- Manual push uses `git push origin gh-pages:gh-pages` with the checkout\ncredentials instead of putting the token in a URL.\n- Units typo: \"iter/ns\" → \"ns/iter\".\n- Custom tool names written as `customBiggerIsBetter` /\n`customSmallerIsBetter`.\n- `@rhysd` → `@ktrz` as the example cc user.\n\n**Links**\n- Luau: link moved to `luau-lang/luau`; \"Coming soon\" and the `#` link\nreplaced by \"supported, no example yet\".\n- Catch2 setup link → `examples/catch2/README.md`; added Catch2 v2 and\nCriterion.rs, which have example READMEs (JMH has none, so no link).\n- `[BenchmarkTools.jl]` → `JuliaCI/BenchmarkTools.jl` (was\n`BaseBenchmarks.jl`).\n- Benchmark.Net workflow link → `benchmark-action`.\n\n## Not changed on purpose\n- Which tools are bigger- or smaller-is-better and the alert-direction\nwording: being rewritten in #365.\n- Screenshots hosted in `rhysd/ss`: separate PR.\n\n## Risks\n- `minimal.yml` cache keys change, so the first run after merge restores\nnothing for the minimal example. The old entry had not been updated\nsince its first save, so no real history is lost.\n- `required: false` on three inputs only changes metadata shown on the\nMarketplace and in editors.\n\nThanks to @miparnisari (#198: per-commit cache key, `@ktrz` example\nuser).\n\n**When squash-merging, keep the `Co-authored-by` trailers in the commit\nmessage.**\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214570&installation_model_id=459970&pr_number=411&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F411&variant=show_it_working&signature=8950e670b8129d44ca746a63b8d622c29b6d67db816773fcb454ab63882b41b7\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/411?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->\n\nCo-authored-by: Maria Ines Parnisari <maria.inesparnisari@okta.com>",
          "timestamp": "2026-12-30T14:52:41+01:00",
          "tree_id": "468afde8544c5401522aacd6798c237c57b60e5c",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c673e062078b14f66481365bd86639e24ff0bcf7"
        },
        "date": 1798638828183,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 103.5724955782275,
            "unit": "ns/iter",
            "extra": "iterations: 6770475\ncpu: 103.49411717789373 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 12846.299043018105,
            "unit": "ns/iter",
            "extra": "iterations: 54233\ncpu: 12845.045820810206 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798641453825,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 95.64191802923018,
            "unit": "ns/iter",
            "extra": "iterations: 7291526\ncpu: 95.606930154264 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 11561.453071686856,
            "unit": "ns/iter",
            "extra": "iterations: 58909\ncpu: 11559.164270315234 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f072976f2753933d7231da24a1e01cbe4b004567",
          "message": "fix: take the pull request commit date from the checked-out commit (#327) (#343)\n\n## The bug\n\nFor `pull_request` events the action built the commit from\n`pull_request.head` and took its timestamp from\n`pr.head.repo.updated_at`. That is the time the repository's metadata\nlast changed, not the time of any commit. For a PR from a fork it can be\nmonths old, so the tooltip showed a date that had nothing to do with the\nbenchmarked code.\n\nThe `pull_request` payload carries no commit date at all: `head` has\nonly the sha, ref, user and repository. The other repository timestamps\n(`pushed_at`, `created_at`) describe the whole fork, not this PR;\n`pushed_at` changes when any branch of the fork is pushed.\n\n## The fix\n\nThe commit that was actually benchmarked is the one checked out. With\nthe default `actions/checkout` on `pull_request` that is the merge\ncommit of the PR, and with a head-ref checkout it is `pr.head.sha`\nitself. So for `pull_request` and `pull_request_target` payloads:\n\n- HEAD is `pr.head.sha`, or a merge commit with `pr.head.sha` as a\nparent → the committer date of HEAD (`git log -1 --format=%cI HEAD`).\n- Anything else → the timestamp is left undefined.\n\nUndefined rather than a guess, because the timestamp is display-only: it\nis shown in the chart tooltip and nothing sorts or compares by it. The\ntime of the run is already stored separately in each entry's `date`. A\nmade-up value (the current time, `updated_at`, `pushed_at`) would look\nauthoritative while being wrong. `Commit.timestamp` was already\noptional.\n\nThere is no GitHub API call and `github-token` is no longer used for\nthis.\n\nThe check lives in `src/commit/classifyHeadCommit.ts` and returns one of\nthree states, so the timestamp and the warning come from the same check:\n\n- `pull-request`: HEAD is the head or merge commit → date.\n- `other`: git works but HEAD is something else → no date, plus a\nwarning.\n- `unknown`: git cannot answer (not a repository, a command fails) → no\ndate, `core.debug` only.\n\n## The warning\n\nWhen HEAD is a different commit, the results are still recorded under\n`pr.head.sha`, although that is not what was benchmarked. That is worth\ntelling the user, so the action logs once:\n\n> The checked-out commit (1111111) is neither this pull request's head\ncommit (abcdef0) nor its merge commit, so the benchmark results are\nrecorded under the pull request's head commit without a commit date. See\nhttps://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date\n\nIt is a warning and not a failure: the run still produced valid results,\nand the common cause is `pull_request_target`, where checking out the\nbase branch is the safe default. The text deliberately does not tell\nusers to check out the PR head, because under `pull_request_target` that\nis the unsafe pattern.\n\n## Things worth a look\n\n- **Committer date, not author date.** A rebased or amended commit keeps\nits old author date. The committer date is when the commit took its\ncurrent form.\n- **Shallow clones.** In a depth-1 checkout, `git log --format=%P` shows\nno parents for HEAD, because the merge commit is the shallow boundary.\nThe parent check reads `git cat-file -p HEAD`, which still lists them.\n- **Tooltip.** `default_index_html.ts` now shows `<date> committed by\n@user` only when there is a date, and `committed by @user` otherwise, so\na missing date never renders as `undefined`. An `index.html` already on\na user's GitHub Pages branch is not regenerated, so existing pages show\n`undefined committed by` for such entries until the file is recreated.\n- **README.** A short caveat, \"Pull request commit date\", explains where\nthe date comes from and what the warning means. The warning links to it.\n\n@henrikingo's comment pointed to the merge-commit approach: take the\ndate from the locally checked-out merge commit of the PR.\n\nFixes #327",
          "timestamp": "2026-12-30T21:50:25+01:00",
          "tree_id": "826203a8b0b36796a6d4bcf8c112375956abc047",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/f072976f2753933d7231da24a1e01cbe4b004567"
        },
        "date": 1798663869777,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 91.98129319872545,
            "unit": "ns/iter",
            "extra": "iterations: 7561421\ncpu: 91.89851206539089 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 11624.201510956957,
            "unit": "ns/iter",
            "extra": "iterations: 59962\ncpu: 11622.63775391081 ns\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "110921f6f959c90e8facb7409ba551b8231c2b6e",
          "message": "ci: run the Blacksmith example jobs in parallel (#422)\n\n## What\n\nThe Blacksmith job in each example workflow no longer waits for the\nGitHub-hosted job (`needs: benchmark` removed). Its `if:` drops\n`!cancelled()`, which only existed so the job would still run after a\nfailed `needs` job, leaving `github.event_name != 'pull_request'`.\n\n## Why this is safe\n\n- The action already retries a rejected auto-push to gh-pages (fetch,\nre-apply, up to 10 attempts), so two jobs pushing at once are handled.\n- The two series write to separate `benchmark-data-dir-path` and `name`\nvalues, so they do not touch the same data.\n- No other job in these workflows depended on the chain.\n\n## Trade-offs\n\n- Concurrent pushes now exercise the retry path, so retry messages may\nshow up in the logs.\n- A push that fails all retries turns the job red.\n\n## Benefit\n\nWall time per workflow is the slower of the two jobs instead of their\nsum.\n\nThe Blacksmith jobs are skipped on `pull_request`, so the parallel push\npath only runs after merge.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801255867&installation_model_id=459970&pr_number=422&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F422&variant=prove_it_works&signature=410914da526648fbd64aef9c8d3f3a13ca5378fe4321ce297c46a8a54b185264\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/422?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T21:57:02+01:00",
          "tree_id": "a34ee416993b2efd3388aa5e5e7e6304ba46122d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/110921f6f959c90e8facb7409ba551b8231c2b6e"
        },
        "date": 1798664239926,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "fib_10",
            "value": 93.46027648385103,
            "unit": "ns/iter",
            "extra": "iterations: 7575777\ncpu: 92.94073439595701 ns\nthreads: 1"
          },
          {
            "name": "fib_20",
            "value": 11989.560057936453,
            "unit": "ns/iter",
            "extra": "iterations: 58685\ncpu: 11984.033978018233 ns\nthreads: 1"
          }
        ]
      }
    ],
    "JMH Benchmark (Blacksmith)": [
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b",
          "message": "ci: add a Blacksmith series to the benchmark example workflows (#392)\n\nRuns the benchmark example workflows on Blacksmith as well, stored as a\nseparate series, so run-to-run stability can be compared with the\nGitHub-hosted runners.\n\n**What runs where**\n\n- The existing jobs stay on `ubuntu-latest` with the same check names,\nseries names, data paths and alert settings.\n- Each example workflow gets a second job on\n`blacksmith-2vcpu-ubuntu-2404`, a fixed size. Unit tests, lint and the\nrest of CI are unchanged.\n- The Blacksmith jobs run on pushes to master only, never on pull\nrequests.\n\n**Separate series**\n\n- Series names get a ` (Blacksmith)` suffix, and the data goes to\n`dev/bench/blacksmith` on the same `gh-pages` branches, including the\nseparate results repository.\n- The examples that use a cache instead of `gh-pages` get their own\ncache key and path.\n- Alerts stay on the GitHub series only.\n\n**Trade-offs and risks**\n\n- **Prerequisite:** the Blacksmith GitHub app must be installed on the\n`benchmark-action` org with access to this repository. Otherwise these\njobs queue forever.\n- The Blacksmith job waits for the GitHub job, so the two do not race to\npush `gh-pages`. It still runs if the GitHub job fails, because skipping\nit after a noisy GitHub run would bias the comparison. Different\nworkflows can still collide, as they do today, and rely on the action's\npush retry.\n- Both series grow only when master moves, so it takes a number of\nmerges before the variation numbers mean much.\n- The cache-based examples use a fixed cache key, so their stored data\ndoes not grow after the first save. The stability comparison comes from\nthe `gh-pages` series.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136793&installation_model_id=459970&pr_number=392&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F392&variant=prove_it_works&signature=463e8b3a958ea0971bda236938b735819c72ba04ee40298374c18dafb9b5fc80\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/392?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T13:42:58+01:00",
          "tree_id": "1c81c6e1cb1726716c23c256c9b5cbd131ecf020",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b"
        },
        "date": 1798548322904,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4735099008.551063,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "08bae515c70f59db6213a534f030c63964540d6b",
          "message": "feat(config): add benchmark-commit input (#391)\n\n### Description\n\n**What changes for users**\n\n- New optional input `benchmark-commit`: the id of the commit that was\nbenchmarked, for when that is not the commit that triggered the\nworkflow. It works with every tool. Without it, nothing changes.\n- The id is stored in the benchmark data as `benchmarkCommit: { id }`,\nnext to `commit`.\n- The chart shows this id on the x-axis and as the tooltip title.\n- The previous result to compare with is the last one with a different\nbenchmarked commit. Results without `benchmarkCommit`, including all\nexisting data, use `commit`.\n- A value that is not 7 to 40 hexadecimal characters fails the run with\na clear error.\n\n```yaml\n- name: Read the benchmarked commit\n  id: benchmarked\n  run: echo \"commit=$(jq -r .commit_info.id output.json)\" >> \"$GITHUB_OUTPUT\"\n- name: Store benchmark result\n  uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    benchmark-commit: ${{ steps.benchmarked.outputs.commit }}\n```\n\n**Why**\n\nIn #227 the benchmarks run in a closed repository, which pushes\n`output.json` to a public one where this action runs. The action stored\nthe commit that added the file. `ref` cannot fix that: a push event\nignores it, and on `workflow_dispatch` it is looked up in the public\nrepository, where the benchmarked commit does not exist.\n\n**Decisions and trade-offs**\n\n- `commit` keeps its meaning, the triggering commit. Commit comments and\nchart links need a commit that exists in this repository.\n- An explicit input instead of reading the id from the pytest output: it\nworks for every tool, and stored ids do not change for existing pytest\nusers.\n- Comments and the job summary are unchanged, so their tables still show\nthe triggering commits. Two benchmarked commits stored from the same\ntriggering commit therefore show the same id in both columns.\n- The chart tooltip still shows the message, time and committer of the\ntriggering commit, because only the id of the benchmarked commit is\nknown.\n- Ids are compared exactly, apart from upper and lower case. A short and\na full id of the same commit count as different commits; the README says\nto always use the same length.\n\n**Worth checking**\n\n- The action never overwrites an existing `index.html`, so current users\nsee the new chart label only after deleting that file or changing their\nown version. The README explains this.\n- The condition in `addBenchmarkEntry.ts`, which decides which result\nalerts and comments compare with.\n\nPart of #227\nRelated: #93\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136488&installation_model_id=459970&pr_number=391&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F391&variant=show_it_working&signature=c73ca99637883be93c341a3a89c518ac1fa718fbbf199e56d77f4d82323706ff\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/391?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T14:01:59+01:00",
          "tree_id": "e2538bd4899a030d5b9159629d4d10a8af4f9f58",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/08bae515c70f59db6213a534f030c63964540d6b"
        },
        "date": 1798549497980,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 5178710011.653585,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9188647ed74a2eb38233039b1b0191ddab0ba58d",
          "message": "chore(deps-dev): bump @babel/core from 7.23.9 to 7.29.7 (#369)\n\nBumps\n[@babel/core](https://github.com/babel/babel/tree/HEAD/packages/babel-core)\nfrom 7.23.9 to 7.29.7.\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/babel/babel/releases\">@​babel/core's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v7.29.7 (2026-05-25)</h2>\n<p>Re-release all packages with npm provenance attestations</p>\n<h2>v7.29.6 (2026-05-25)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18014\">#18014</a>\nCatchup source map position in preserveFormat (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18001\">#18001</a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>, <code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17998\">#17998</a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a href=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 3</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n<li>Mateusz Burzyński (<a\nhref=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n<li>Nicolò Ribaudo (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n<h2>v7.29.5 (2026-05-05)</h2>\n<h4>:house:  Internal</h4>\n<ul>\n<li><code>babel-preset-env</code>\n<ul>\n<li>Update <code>@babel/*</code> dependencies</li>\n</ul>\n</li>\n</ul>\n<h2>v7.29.4 (2026-05-05)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-plugin-transform-modules-systemjs</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17974\">#17974</a>\n[7.x backport]fix(systemjs): improve module string name support (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 1</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n<h2>v7.29.3 (2026-04-30)</h2>\n<h4>:eyeglasses: Spec Compliance</h4>\n<ul>\n<li><code>babel-parser</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17923\">#17923</a>\nSupport flow extends bound (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-helper-create-class-features-plugin</code>,\n<code>babel-plugin-proposal-decorators</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17931\">#17931</a>\nfix(decorators): replace super within all removed static elements (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-register</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17915\">#17915</a> Fix\nthread synchronization issues in <code>@babel/register</code> (<a\nhref=\"https://github.com/liuxingbaoyu\"><code>@​liuxingbaoyu</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-compat-data</code>,\n<code>babel-plugin-bugfix-safari-rest-destructuring-rhs-array</code>,\n<code>babel-preset-env</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17788\">#17788</a> Add\nbugfix plugin for Safari array rest destructuring bug (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:nail_care: Polish</h4>\n<ul>\n<li><code>babel-parser</code></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/babel/babel/commit/4fba7541180bf5f58256d8e358b544e3831ad090\"><code>4fba754</code></a>\nv7.29.7</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/04ea6b27fdac8f40c3481aec2080ac9678779509\"><code>04ea6b2</code></a>\nv7.29.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99f498a9b9fa0b900d603fbe8f6601bb3b9e42bb\"><code>99f498a</code></a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/18001\">#18001</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/feba0a3654c596bd369d1ef1231f5d56666d56dc\"><code>feba0a3</code></a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17998\">#17998</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/aa8394e454337d118ac3d40bfa3ee1a3cb3f3ed2\"><code>aa8394e</code></a>\nv7.29.0</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/ad0d03f0c92404a60ec6b1c12f15febd38e2397a\"><code>ad0d03f</code></a>\n[7.x backport] feat: Allow specifying startLine in code frame (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17739\">#17739</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/d7f400889567ae18ef9ac41b024b5120f6060e17\"><code>d7f4008</code></a>\nv7.28.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/e130225028e93e106135586f344cfa44c4aac847\"><code>e130225</code></a>\nPolish(standalone): improve message on invalid preset/plugin (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17606\">#17606</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99dcba5e71de3bd81ce14077cfa5b6df58e9b177\"><code>99dcba5</code></a>\nchore: enable some ts-eslint rules (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17592\">#17592</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/c92c4919771105140015167f25f7bacac77c90d9\"><code>c92c491</code></a>\nImprove Unicode handling in code-frame tokenizer (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17589\">#17589</a>)</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/babel/babel/commits/v7.29.7/packages/babel-core\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for <code>@​babel/core</code> since your current version.</p>\n</details>\n<br />\n\n\n[![Dependabot compatibility\nscore](https://dependabot-badges.githubapp.com/badges/compatibility_score?dependency-name=@babel/core&package-manager=npm_and_yarn&previous-version=7.23.9&new-version=7.29.7)](https://docs.github.com/en/github/managing-security-vulnerabilities/about-dependabot-security-updates#about-compatibility-scores)\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:41:35+01:00",
          "tree_id": "7d9b3beb4b7efa8b785dfdfaf77a13c5ebafb567",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/9188647ed74a2eb38233039b1b0191ddab0ba58d"
        },
        "date": 1798551837424,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4876435529.095891,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c679a8149489e87a4a23303529a90c8548c4efcb",
          "message": "chore(deps): bump esbuild and tsx (#356)\n\nBumps [esbuild](https://github.com/evanw/esbuild) to 0.28.1 and updates\nancestor dependency [tsx](https://github.com/privatenumber/tsx). These\ndependencies need to be updated together.\n\nUpdates `esbuild` from 0.27.7 to 0.28.1\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/releases\">esbuild's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();</p>\n<p></code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Changelog</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/blob/main/CHANGELOG.md\">esbuild's\nchangelog</a>.</em></p>\n<blockquote>\n<h2>0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();<br />\n</code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/bb9db84c02433fbe37b3509f53f9f3e3cc48725e\"><code>bb9db84</code></a>\npublish 0.28.1 to npm</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/9ff053e53b8eeb990f59355dbea365277ac45ee2\"><code>9ff053e</code></a>\nsecurity: add integrity checks to the Deno API</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/0a9bf2135b67c7e28989a5ba19f0f000805a5ab5\"><code>0a9bf21</code></a>\nenforce non-negative size in gzip parser</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/e2a1a7132058ee067fe736eac15f695861b8654e\"><code>e2a1a71</code></a>\nsecurity: forbid <code>\\\\</code> in local dev server requests</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/83a2cbfc35809f4fd5152da59572d7bed7739d78\"><code>83a2cbf</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>:\ndon't inline <code>using</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/308ad745d824c77bc607603451b257d0f2fd9a38\"><code>308ad74</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4471\">#4471</a>:\nrenaming of nested <code>var</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/f013f5f99a015bce92ec48d49181d4ad3177b29b\"><code>f013f5f</code></a>\nfix some typos</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/aafd6e48b1088336a5f5a17e930be7e840d43d8c\"><code>aafd6e4</code></a>\nchore: fix some minor issues in comments (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4462\">#4462</a>)</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/15300c30b5e22f7cfcbed850c246d35095658386\"><code>15300c3</code></a>\nfollow up: cjs evaluation fixes</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/1bda0c31d7697c0af44b3ab39b81e599e559a395\"><code>1bda0c3</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4467\">#4467</a>:\nesm evaluation fixes</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/evanw/esbuild/compare/v0.27.7...v0.28.1\">compare\nview</a></li>\n</ul>\n</details>\n<br />\n\nUpdates `tsx` from 4.21.0 to 4.22.4\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/privatenumber/tsx/releases\">tsx's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v4.22.4</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.3...v4.22.4\">4.22.4</a>\n(2026-05-31)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\">1ce8463</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.4\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.3</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.2...v4.22.3\">4.22.3</a>\n(2026-05-19)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>decode typed loader source (<a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\">dce02fc</a>)</li>\n<li>preserve entrypoint with TypeScript preload hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\">68f72f3</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.3\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.2</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.1...v4.22.2\">4.22.2</a>\n(2026-05-18)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>preserve CJS JSON require in ESM hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\">35b700b</a>)</li>\n<li>preserve named exports from CommonJS TypeScript (<a\nhref=\"https://github.com/privatenumber/tsx/commit/11de737dae1fb9dae28db3716df5b1a7e1a6a089\">11de737</a>)</li>\n<li>support module.exports require(esm) interop (<a\nhref=\"https://github.com/privatenumber/tsx/commit/cf8f19918e4e0a0dc5ee5c52d8cc15e5e22d7c49\">cf8f199</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.2\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.1</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.0...v4.22.1\">4.22.1</a>\n(2026-05-17)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve tsconfig path aliases containing a colon (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/780\">#780</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/6979f28810829dc79ec9baf406e162a18b65ab4b\">6979f28</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.1\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\"><code>1ce8463</code></a>\nfix: resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\"><code>dce02fc</code></a>\nfix: decode typed loader source</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\"><code>68f72f3</code></a>\nfix: preserve entrypoint with TypeScript preload hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/69455cfefbfe71100a3c58d3ce7cea42445d9113\"><code>69455cf</code></a>\ntest: cover package exports for ambiguous ESM reexports</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\"><code>35b700b</code></a>\nfix: preserve CJS JSON require in ESM hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/ef807dba6832260fb4cafd78d81f5469a733966b\"><code>ef807db</code></a>\nchore: update testing dependencies</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/3917090d4f61863ea6ea16e4a9a3722a112cc3f7\"><code>3917090</code></a>\ntest: document compatibility test taxonomy</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/de8113ffa8edbcd4e05fa218324c3e8c2a4afdbe\"><code>de8113f</code></a>\nrefactor: centralize Node capability facts</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/c1f62db45ada60b24ceb3dfdf7f64173d9a15396\"><code>c1f62db</code></a>\ntest: consolidate tsconfig path edge coverage</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/4e08174ec10276ac71c9a69eb28426ad702d0c76\"><code>4e08174</code></a>\ntest: consolidate loader hook coverage</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.21.0...v4.22.4\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for tsx since your current version.</p>\n</details>\n<br />\n\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:49:48+01:00",
          "tree_id": "27ba489d0b921fc96b665b73acb20e8e85fa6a1d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c679a8149489e87a4a23303529a90c8548c4efcb"
        },
        "date": 1798552337496,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4941938829.2725525,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ffb619ef3cc67b7f01fd607a991f1888c309def",
          "message": "chore(deps): bump zod, markdown-it, brace-expansion, cross-spawn and js-yaml (#397)",
          "timestamp": "2026-12-29T15:02:29+01:00",
          "tree_id": "c0c351914e5e6dd1257d382c9484e062d028f517",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/8ffb619ef3cc67b7f01fd607a991f1888c309def"
        },
        "date": 1798553088639,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4549399812.168131,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d1a33ab636bc83327385b54237d23a68297beead",
          "message": "feat(config): add tool-options.pytest.use-commit-info (#393)\n\n### Description\n\n**What changes for users**\n\nNew opt-in option `use-commit-info` for the `pytest` tool, off by\ndefault. pytest-benchmark writes the id of the current commit and the\ntime the benchmarks ran to its JSON output. With the option on, the\naction stores:\n\n- `commit_info.id` as the benchmarked commit, so no extra step is needed\nto read it and pass it to `benchmark-commit`\n- `datetime` as the `date` of the result, instead of the time the action\nran\n\n```yaml\n- uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    tool-options: |\n      pytest:\n        use-commit-info: true\n```\n\n**Which commit is used**\n\n1. The `benchmark-commit` input, when it is set.\n2. `commit_info.id` from the pytest output, when the option is on and\nthe id is a full commit id of 40 hexadecimal characters.\n3. Otherwise no benchmarked commit is stored, as today.\n\n**Which date is used**\n\n1. `datetime` from the pytest output, when the option is on and the\nvalue is a full, valid timestamp. This also applies when\n`benchmark-commit` is set.\n2. Otherwise the time the action runs, as today.\n\nA `datetime` without a timezone is read as UTC, because older\npytest-benchmark versions write UTC without saying so.\n\n**What stays on the triggering commit**\n\nCommit comments, the job summary, chart links, and the message, time and\ncommitter in the chart tooltip. Only the id is read from `commit_info`,\nnot its commit times.\n\n**Trade-offs and risks**\n\n- **Do not enable it when the benchmarks run in a different repository\nor submodule from the code being tested.** `commit_info` then describes\nthe repository of the benchmarks, so every result gets the same commit\nuntil that repository changes. Results with the same commit are not\ncompared with each other, so comparisons and alerts silently stop. The\nREADME warns about this, and it is why the option is off by default.\n- An id that cannot be used, such as `unversioned`, `unknown` or a short\nid, is ignored without an error or a log message. An invalid\n`benchmark-commit` input still fails the run: that value was given on\npurpose, while pytest-benchmark writes these placeholders itself when it\nfinds no repository.\n- A missing or invalid `datetime` also falls back without an error or a\nlog message.\n- Results stay in the order in which they are stored. Storing an older\npytest output later gives it an earlier `date` than the result before\nit, but does not move it in the chart or change which result it is\ncompared with.\n\nCloses #227\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?claim=Prove+that+a+short+or+placeholder+commit+id+is+ignored&expires=1801138345&installation_model_id=459970&pr_number=393&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F393&variant=claim&signature=6361093010697e53188e91ff6d6fb26548e26f600c11048199d6dfd00d38d8ed\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/light.svg\"><img\nalt=\"Prove that a short or placeholder commit id is ignored\"\nsrc=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"\nwidth=\"380\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/393?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T15:16:05+01:00",
          "tree_id": "0d62db2ebaeef520ec418c0b5d653eff85b1bba8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d1a33ab636bc83327385b54237d23a68297beead"
        },
        "date": 1798553908483,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4965004462.652943,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d99160e9d42d6cf8542c12634580f75f473f38f5",
          "message": "chore(deps): bump @actions/github to 8.0.1 (#398)\n\n## Change\n\nBumps `@actions/github` from 5.1.1 to 8.0.1. This is a **runtime**\ndependency: `scripts/prepare-release.sh` ships production `node_modules`\non the release branch, so this changes what the action runs.\n\nReplaces #345, #341 and #340.\n\n## Why 8 and not 9\n\n`@actions/github` 9.x is ESM-only. This repo compiles to CommonJS, and\n`require('@actions/github')` on 9.x fails with\n`ERR_PACKAGE_PATH_NOT_EXPORTED`. 8.0.1 still ships a CommonJS entry. It\npulls in the ESM-only `@octokit/*` v7+ packages, and Node 24 (`using:\nnode24`) loads those through `require()` without problems.\n\nThis also clears the 6 moderate `@octokit/*` ReDoS advisories, so `npm\naudit --omit=dev` now reports 0 vulnerabilities.\n\n## Jest change\n\nJest's module loader cannot `require()` ESM, so any suite that loads the\nreal `@actions/github` broke. Today that is\n`test/extractGoResult.spec.ts`: it imports `src/extract.ts`, and\n`src/extract.ts` imports `@actions/github`. The other suites mock the\nmodule.\n\n`jest.config.js` now transforms only the ESM-only packages in that\ndependency chain (`@octokit/*`, `before-after-hook`,\n`universal-user-agent`, `json-with-bigint`, `content-type`) with\n`babel-jest` and `@babel/plugin-transform-modules-commonjs`. This adds\none devDependency, on 7.x to match the `@babel/core` 7 that Jest 29\nships with. TypeScript still goes through ts-jest with full\ntype-checking. The config moves from the deprecated `globals['ts-jest']`\nto the `transform` form.\n\nWhy not the alternatives:\n- **A second ts-jest entry for `.js`:** ts-jest caches one config per\nJest config, so a second entry silently reuses the first one's options.\n- **`isolatedModules` on the single ts-jest entry:** it works, but it\nwould turn off type-checking for every spec.\n- **Moving `extractGoResult` out of `extract.ts` to avoid the import:**\nit would only fix the one spec, and the next suite that loads the real\nmodule would break the same way.\n\nTrade-off: if a future `@actions/github` release adds a new ESM-only\ntransitive package, the list needs that package added. The failure is\nloud: \"Cannot use import statement outside a module\", naming the\npackage.\n\n## Source changes\n\nNone. `src/` compiles against the 8.x types unchanged.\n\n## Runtime checks (no network, dummy token)\n\nThese were run against the built `dist`, once with the full dev tree and\nonce with a fresh `npm ci --omit=dev` copy, which mirrors what is\nreleased:\n- `getOctokit('dummy').rest.repos.getCommit`,\n`repos.createCommitComment`, `pulls.listReviews`, `pulls.createReview`\nand `pulls.updateReview` are all functions.\n- Every built module that imports `@actions/github` loads through\n`require()`. These are `extract`, `write`, `git`,\n`comment/leavePRComment`, `comment/leaveCommitComment` and\n`comment/findExistingPRReviewId`.\n- With a stubbed `request` hook, `repos.getCommit` and\n`pulls.createReview` resolve to the expected routes. This exercises the\nrequest pipeline without sending anything.\n- `node dist/src/index.js` with no inputs gets past module loading and\nfails on input validation, as expected.\n\nCI's example jobs use a real token, and they exercise the commit comment\nand PR review calls end to end.",
          "timestamp": "2026-12-29T15:33:19+01:00",
          "tree_id": "29e0eef433a0f4a110dcbe2ae7d153bb9177b2d7",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d99160e9d42d6cf8542c12634580f75f473f38f5"
        },
        "date": 1798554953773,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 5120959590.5272665,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d99160e9d42d6cf8542c12634580f75f473f38f5",
          "message": "chore(deps): bump @actions/github to 8.0.1 (#398)\n\n## Change\n\nBumps `@actions/github` from 5.1.1 to 8.0.1. This is a **runtime**\ndependency: `scripts/prepare-release.sh` ships production `node_modules`\non the release branch, so this changes what the action runs.\n\nReplaces #345, #341 and #340.\n\n## Why 8 and not 9\n\n`@actions/github` 9.x is ESM-only. This repo compiles to CommonJS, and\n`require('@actions/github')` on 9.x fails with\n`ERR_PACKAGE_PATH_NOT_EXPORTED`. 8.0.1 still ships a CommonJS entry. It\npulls in the ESM-only `@octokit/*` v7+ packages, and Node 24 (`using:\nnode24`) loads those through `require()` without problems.\n\nThis also clears the 6 moderate `@octokit/*` ReDoS advisories, so `npm\naudit --omit=dev` now reports 0 vulnerabilities.\n\n## Jest change\n\nJest's module loader cannot `require()` ESM, so any suite that loads the\nreal `@actions/github` broke. Today that is\n`test/extractGoResult.spec.ts`: it imports `src/extract.ts`, and\n`src/extract.ts` imports `@actions/github`. The other suites mock the\nmodule.\n\n`jest.config.js` now transforms only the ESM-only packages in that\ndependency chain (`@octokit/*`, `before-after-hook`,\n`universal-user-agent`, `json-with-bigint`, `content-type`) with\n`babel-jest` and `@babel/plugin-transform-modules-commonjs`. This adds\none devDependency, on 7.x to match the `@babel/core` 7 that Jest 29\nships with. TypeScript still goes through ts-jest with full\ntype-checking. The config moves from the deprecated `globals['ts-jest']`\nto the `transform` form.\n\nWhy not the alternatives:\n- **A second ts-jest entry for `.js`:** ts-jest caches one config per\nJest config, so a second entry silently reuses the first one's options.\n- **`isolatedModules` on the single ts-jest entry:** it works, but it\nwould turn off type-checking for every spec.\n- **Moving `extractGoResult` out of `extract.ts` to avoid the import:**\nit would only fix the one spec, and the next suite that loads the real\nmodule would break the same way.\n\nTrade-off: if a future `@actions/github` release adds a new ESM-only\ntransitive package, the list needs that package added. The failure is\nloud: \"Cannot use import statement outside a module\", naming the\npackage.\n\n## Source changes\n\nNone. `src/` compiles against the 8.x types unchanged.\n\n## Runtime checks (no network, dummy token)\n\nThese were run against the built `dist`, once with the full dev tree and\nonce with a fresh `npm ci --omit=dev` copy, which mirrors what is\nreleased:\n- `getOctokit('dummy').rest.repos.getCommit`,\n`repos.createCommitComment`, `pulls.listReviews`, `pulls.createReview`\nand `pulls.updateReview` are all functions.\n- Every built module that imports `@actions/github` loads through\n`require()`. These are `extract`, `write`, `git`,\n`comment/leavePRComment`, `comment/leaveCommitComment` and\n`comment/findExistingPRReviewId`.\n- With a stubbed `request` hook, `repos.getCommit` and\n`pulls.createReview` resolve to the expected routes. This exercises the\nrequest pipeline without sending anything.\n- `node dist/src/index.js` with no inputs gets past module loading and\nfails on input validation, as expected.\n\nCI's example jobs use a real token, and they exercise the commit comment\nand PR review calls end to end.",
          "timestamp": "2026-12-29T15:33:19+01:00",
          "tree_id": "29e0eef433a0f4a110dcbe2ae7d153bb9177b2d7",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d99160e9d42d6cf8542c12634580f75f473f38f5"
        },
        "date": 1798555221508,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4676105767.575725,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "moymoymox@gmail.com",
            "name": "Motoyuki Kimura",
            "username": "mox692"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ca7b1be96b34235866a2c9626e6d6b6279222aef",
          "message": "chore: update `gh-pages-branch` description (#313)\n\nBased on other examples in the README, this doesn't seem to be a\nrequired field.",
          "timestamp": "2026-12-29T15:41:51+01:00",
          "tree_id": "c221da3fcdd2a22ebe7702e0e918a296c3371c0e",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ca7b1be96b34235866a2c9626e6d6b6279222aef"
        },
        "date": 1798555454220,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4147481366.195686,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "epompeii@protonmail.com",
            "name": "Everett Pompeii",
            "username": "epompeii"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd624f1228ba60e5525920052902c31eadd5483f",
          "message": "docs: add Bencher to Related actions (#237)\n\nHey `github-action-benchmark` team,\nThank you for creating and maintaining this GitHub Action! \nA couple of years ago, I needed to track performance in CI.\nUnfortunately, I was not able to use GitHub, and it needed to work\non-prem. So I had to roll my own solution. This eventually grew to be a\ntool called [Bencher](https://github.com/bencherdev/bencher).\n\nThe backend for Bencher is an open source API server with auth, so it\ncan handle a couple of things that this action cannot, like safely\nbenchmarking pull requests from forks, tracking multiple branches\nside-by-side, etc.\n\nIf you all would prefer to not merge this PR, I would totally\nunderstand. Thank you again for all the hard work.\nYou all's test files have been super helpful for building out the\nbenchmark harness adapters in Bencher.\nI have a shoutout to you all [at the bottom of this\nsection](https://bencher.dev/docs/reference/prior-art/#benchmark-tracking-tools)\nas a thank you!",
          "timestamp": "2026-12-29T15:45:07+01:00",
          "tree_id": "bfaebd47c6668bba39c348021df214484feb3256",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/fd624f1228ba60e5525920052902c31eadd5483f"
        },
        "date": 1798555662566,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4693416272.975902,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e",
          "message": "fix: decide bigger-is-better from the result unit (#365) (#410)\n\n## Problem\n\nThe direction of the comparison was fixed per tool. JMH and Go were\nalways treated as smaller-is-better, so JMH Throughput mode (`ops/s`,\n`ops/ms`, …) and Go rate metrics (`MB/s`) were judged backwards: alerts\nfired when throughput improved and stayed silent when it dropped.\n\nThis happened in our own CI: run 50800225224 failed on the JMH example\nbecause throughput doubled (1969458551 → 4084543212 ops/s) and was\nreported as \"2.07x worse\".\n\n## Change\n\nThe direction now comes from each result's unit, for every tool. The\nlogic lives in `src/direction/`, and `getRatio` in `write.ts` calls\n`isBiggerBetter(tool, current.unit)`. `getRatio` is the only place that\nuses the direction: the alert check, the PR/commit comment ratio column\nand the job summary all go through it. The chart page does not use it.\n\nRule, applied to the unit after `canonicalizeUnit` (trimmed, lowercased,\n`µs`/`μs` → `us`):\n\n- **Rate**: `<anything>/<time>` → bigger is better. Examples: `ops/s`,\n`ops/us`, `iter/sec`, `MB/s`, `req/s`.\n- **Time**: `<time>` or `<time>/<anything>` → smaller is better.\nExamples: `ns`, `ms`, `ns/iter`, `ns/op`, `s/op`.\n- The time units are `s`, `sec`, `second(s)`, `ms`, `us`, `ns`, `min`,\n`h`.\n\n## Exceptions and fallback\n\n- `customBiggerIsBetter` and `customSmallerIsBetter` ignore the unit.\nThe user picked the direction explicitly.\n- Any other unit (`B/op`, `allocs/op`, `cycles/iter`, empty, Go's\ncombined multi-metric strings) falls back to the tool's previous\ndefault. Everything that is not a rate or a time behaves exactly as\nbefore.\n\nThe ratio uses the current result's unit. `normalizeBenchmarkResult` has\nalready converted that result to the previous unit when the two are\nconvertible, so both values share a unit. Unit normalization itself is\nunchanged.\n\n## Behaviour change users may notice\n\n- Alerts for JMH throughput benchmarks and Go rate metrics (`MB/s` etc.)\nflip to the correct direction. A drop now alerts, and an improvement no\nlonger does.\n- A `pytest` or `benchmarkjs` result with a time unit would now be\nsmaller-is-better. Their extractors emit rate units, so nothing should\nchange in practice.\n- Risk: a unit that looks like a rate but is not meant to be\nbigger-is-better would flip. The custom tools remain the escape hatch.\n\nThe README gets a short \"Which direction is worse\" subsection under\n`alert-threshold`.\n\nFixes #365. Supersedes #366 and #374. Thanks to @lixiaoyong01 (#366) and\n@Boulea7 (#374) for the reports and the first fixes, which shaped this\none.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214565&installation_model_id=459970&pr_number=410&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F410&variant=prove_it_works&signature=57d2e94724ee13a39e5dae7be75f6862ff7cf5f98d3c49e3756b19ccdf86b648\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/410?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:38:14+01:00",
          "tree_id": "90757010265f1a35474165203d6c9d0b441a369b",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e"
        },
        "date": 1798627271699,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 5188609971.597821,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "24475e853f4068f010f37c87c79dca282565ecbf",
          "message": "docs: add a contribution policy for AI-assisted pull requests (#413)\n\n## What\n\nAdds a short contribution policy in three places:\n\n- `CONTRIBUTING.md`: a \"Before you open a pull request\" section at the\ntop (link an accepted issue, you are responsible for AI-assisted code,\nno mass submissions).\n- `.github/pull_request_template.md`: a short template with a `Closes #`\nline and a checklist that restates the policy.\n- `AGENTS.md`: a first line pointing AI agents at `CONTRIBUTING.md`, so\nthe rules reach tools that only read agent instructions.\n\n## Why\n\nThe repo is getting a stream of mass-produced AI-generated PRs from\naccounts that open on the order of a hundred PRs a month across dozens\nof repos, racing to \"fix\" fresh issues. For example, #400 arrived about\n7 hours after issue #390 was opened. Maintainers currently have no\nwritten basis for closing these, and contributors have no written\nexpectation to meet.\n\nThe wording and structure follow TanStack/ai: a rule in\n`CONTRIBUTING.md`, a checklist item in the PR template, and a pointer at\nthe top of `AGENTS.md`.\n\n## Trade-offs\n\n- The policy is about responsibility, not a ban: AI tools are explicitly\nallowed as long as the author understands, tests and verifies the\nchange.\n- Requiring an accepted issue (`help wanted` label, or a maintainer's\nagreement) adds a step for drive-by contributors; unsolicited PRs may be\nclosed without review. That is the intended filter.\n- The `help wanted` label already exists in the repo. No code changes.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217828&installation_model_id=459970&pr_number=413&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F413&variant=show_it_working&signature=63fc8d5607a66a53bf9796a21635398f0e98fc5853370a9271a900a53e1abf94\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/413?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:45:41+01:00",
          "tree_id": "bc0200a81f118f81f8419cacc50d23e340f2b2a8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/24475e853f4068f010f37c87c79dca282565ecbf"
        },
        "date": 1798627677640,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4110346555.7124953,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08",
          "message": "fix: report a missing external JSON file as a notice (#193) (#412)\n\nA missing `external-data-json-path` file is now reported with\n`core.notice` instead of `core.warning`. The message says the empty\nstart is expected on the first run and points at the input if it recurs.\nThe underlying error moves to `core.debug`. Behaviour is otherwise\nunchanged: the action still starts from empty data.\n\nWhy: the file is always absent on a first run, so a warning annotation\nis noise. It is a notice and not `core.info` so that it stays visible as\nan annotation. A wrong path therefore still surfaces on later runs.\n\nTrade-off: a notice is still an annotation on the run, just a less\nalarming one.\n\nFixes #193\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217228&installation_model_id=459970&pr_number=412&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F412&variant=prove_it_works&signature=3114fd9c10221fbb41ea5fb3a6d0c6a99b0b48d92bc78cede0b25998bdf38326\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/412?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T14:15:13+01:00",
          "tree_id": "4352c7632e11036f0ad2c9aa3783dbf3c0aaf827",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08"
        },
        "date": 1798636663297,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4727697022.370603,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c673e062078b14f66481365bd86639e24ff0bcf7",
          "message": "docs: fix stale and wrong statements in README and action.yml (#411)\n\nCorrects statements in the README and `action.yml` that no longer match\nthe code. Fixes only: no sections are moved or added beyond one missing\ninput entry, so a later restructure can be a pure move.\n\n## Fixes\n\n**Pull request support**\n- Comment features now say that on `pull_request` events the comment\ngoes on the pull request (a PR review, `src/write.ts` →\n`leavePRComment`), and that this needs `pull-requests: write`.\n- Removed \"Support pull requests\" from Future work.\n- The \"do not run on pull requests\" advice is narrowed to what matters:\nnever push the GitHub Pages branch (`auto-push` or a manual push) from a\npull request. Caveat heading is now \"Push only from your branches\".\n\n**Inputs**\n- Added the missing `summary-always` entry.\n- `name`, `gh-pages-branch`, `benchmark-data-dir-path` are no longer\nmarked Required, in the README and in `action.yml`. They all have\ndefaults; the action reads them with `core.getInput` without `required`,\nand the runner does not enforce `required`, so behaviour does not\nchange.\n- `name` must be *unique* per benchmark suite, not \"identical\" (README\nand `action.yml`).\n- `github-token`: says when it is required (`auto-push`,\n`comment-always`, `comment-on-alert`, `gh-repository`, and events\nwithout a `head_commit`/`pull_request` payload such as `schedule`),\nmatching `src/config.ts` and `getCommit` in `src/extract.ts`.\n- `gh-repository`: `gh-token` → `github-token`, and dropped the claim\nthat the token can be omitted; `src/config.ts` rejects `gh-repository`\nwithout it.\n- `auto-push` now points to \"Charts on GitHub Pages\", not \"Commit\ncomment\".\n- `action.yml`: `tool` list adds `jmh` and `benchmarkluau` (already in\n`action-types.yml` and the code); `github-token` no longer claims a PAT\nis needed for public repositories. Both show on the Marketplace.\n\n**Examples**\n- Cache example and `minimal.yml`: the static key `${{ runner.os\n}}-benchmark` is written once and never updated, because `actions/cache`\ndoes not overwrite an existing key. Now a per-commit key with\n`restore-keys`, so each run restores the latest data and saves a new\nentry. Removed the trailing comment announcing a step that did not\nexist.\n- `actions/checkout@v7`, `actions/setup-go@v7`, `actions/cache@v6` in\nthe examples, matching the repo's workflows and the current releases.\n- Manual push uses `git push origin gh-pages:gh-pages` with the checkout\ncredentials instead of putting the token in a URL.\n- Units typo: \"iter/ns\" → \"ns/iter\".\n- Custom tool names written as `customBiggerIsBetter` /\n`customSmallerIsBetter`.\n- `@rhysd` → `@ktrz` as the example cc user.\n\n**Links**\n- Luau: link moved to `luau-lang/luau`; \"Coming soon\" and the `#` link\nreplaced by \"supported, no example yet\".\n- Catch2 setup link → `examples/catch2/README.md`; added Catch2 v2 and\nCriterion.rs, which have example READMEs (JMH has none, so no link).\n- `[BenchmarkTools.jl]` → `JuliaCI/BenchmarkTools.jl` (was\n`BaseBenchmarks.jl`).\n- Benchmark.Net workflow link → `benchmark-action`.\n\n## Not changed on purpose\n- Which tools are bigger- or smaller-is-better and the alert-direction\nwording: being rewritten in #365.\n- Screenshots hosted in `rhysd/ss`: separate PR.\n\n## Risks\n- `minimal.yml` cache keys change, so the first run after merge restores\nnothing for the minimal example. The old entry had not been updated\nsince its first save, so no real history is lost.\n- `required: false` on three inputs only changes metadata shown on the\nMarketplace and in editors.\n\nThanks to @miparnisari (#198: per-commit cache key, `@ktrz` example\nuser).\n\n**When squash-merging, keep the `Co-authored-by` trailers in the commit\nmessage.**\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214570&installation_model_id=459970&pr_number=411&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F411&variant=show_it_working&signature=8950e670b8129d44ca746a63b8d622c29b6d67db816773fcb454ab63882b41b7\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/411?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->\n\nCo-authored-by: Maria Ines Parnisari <maria.inesparnisari@okta.com>",
          "timestamp": "2026-12-30T14:52:41+01:00",
          "tree_id": "468afde8544c5401522aacd6798c237c57b60e5c",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c673e062078b14f66481365bd86639e24ff0bcf7"
        },
        "date": 1798638901501,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4824418120.373482,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798641570494,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4662347753.120466,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f072976f2753933d7231da24a1e01cbe4b004567",
          "message": "fix: take the pull request commit date from the checked-out commit (#327) (#343)\n\n## The bug\n\nFor `pull_request` events the action built the commit from\n`pull_request.head` and took its timestamp from\n`pr.head.repo.updated_at`. That is the time the repository's metadata\nlast changed, not the time of any commit. For a PR from a fork it can be\nmonths old, so the tooltip showed a date that had nothing to do with the\nbenchmarked code.\n\nThe `pull_request` payload carries no commit date at all: `head` has\nonly the sha, ref, user and repository. The other repository timestamps\n(`pushed_at`, `created_at`) describe the whole fork, not this PR;\n`pushed_at` changes when any branch of the fork is pushed.\n\n## The fix\n\nThe commit that was actually benchmarked is the one checked out. With\nthe default `actions/checkout` on `pull_request` that is the merge\ncommit of the PR, and with a head-ref checkout it is `pr.head.sha`\nitself. So for `pull_request` and `pull_request_target` payloads:\n\n- HEAD is `pr.head.sha`, or a merge commit with `pr.head.sha` as a\nparent → the committer date of HEAD (`git log -1 --format=%cI HEAD`).\n- Anything else → the timestamp is left undefined.\n\nUndefined rather than a guess, because the timestamp is display-only: it\nis shown in the chart tooltip and nothing sorts or compares by it. The\ntime of the run is already stored separately in each entry's `date`. A\nmade-up value (the current time, `updated_at`, `pushed_at`) would look\nauthoritative while being wrong. `Commit.timestamp` was already\noptional.\n\nThere is no GitHub API call and `github-token` is no longer used for\nthis.\n\nThe check lives in `src/commit/classifyHeadCommit.ts` and returns one of\nthree states, so the timestamp and the warning come from the same check:\n\n- `pull-request`: HEAD is the head or merge commit → date.\n- `other`: git works but HEAD is something else → no date, plus a\nwarning.\n- `unknown`: git cannot answer (not a repository, a command fails) → no\ndate, `core.debug` only.\n\n## The warning\n\nWhen HEAD is a different commit, the results are still recorded under\n`pr.head.sha`, although that is not what was benchmarked. That is worth\ntelling the user, so the action logs once:\n\n> The checked-out commit (1111111) is neither this pull request's head\ncommit (abcdef0) nor its merge commit, so the benchmark results are\nrecorded under the pull request's head commit without a commit date. See\nhttps://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date\n\nIt is a warning and not a failure: the run still produced valid results,\nand the common cause is `pull_request_target`, where checking out the\nbase branch is the safe default. The text deliberately does not tell\nusers to check out the PR head, because under `pull_request_target` that\nis the unsafe pattern.\n\n## Things worth a look\n\n- **Committer date, not author date.** A rebased or amended commit keeps\nits old author date. The committer date is when the commit took its\ncurrent form.\n- **Shallow clones.** In a depth-1 checkout, `git log --format=%P` shows\nno parents for HEAD, because the merge commit is the shallow boundary.\nThe parent check reads `git cat-file -p HEAD`, which still lists them.\n- **Tooltip.** `default_index_html.ts` now shows `<date> committed by\n@user` only when there is a date, and `committed by @user` otherwise, so\na missing date never renders as `undefined`. An `index.html` already on\na user's GitHub Pages branch is not regenerated, so existing pages show\n`undefined committed by` for such entries until the file is recreated.\n- **README.** A short caveat, \"Pull request commit date\", explains where\nthe date comes from and what the warning means. The warning links to it.\n\n@henrikingo's comment pointed to the merge-commit approach: take the\ndate from the locally checked-out merge commit of the PR.\n\nFixes #327",
          "timestamp": "2026-12-30T21:50:25+01:00",
          "tree_id": "826203a8b0b36796a6d4bcf8c112375956abc047",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/f072976f2753933d7231da24a1e01cbe4b004567"
        },
        "date": 1798663994284,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4800377431.1192665,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "110921f6f959c90e8facb7409ba551b8231c2b6e",
          "message": "ci: run the Blacksmith example jobs in parallel (#422)\n\n## What\n\nThe Blacksmith job in each example workflow no longer waits for the\nGitHub-hosted job (`needs: benchmark` removed). Its `if:` drops\n`!cancelled()`, which only existed so the job would still run after a\nfailed `needs` job, leaving `github.event_name != 'pull_request'`.\n\n## Why this is safe\n\n- The action already retries a rejected auto-push to gh-pages (fetch,\nre-apply, up to 10 attempts), so two jobs pushing at once are handled.\n- The two series write to separate `benchmark-data-dir-path` and `name`\nvalues, so they do not touch the same data.\n- No other job in these workflows depended on the chain.\n\n## Trade-offs\n\n- Concurrent pushes now exercise the retry path, so retry messages may\nshow up in the logs.\n- A push that fails all retries turns the job red.\n\n## Benefit\n\nWall time per workflow is the slower of the two jobs instead of their\nsum.\n\nThe Blacksmith jobs are skipped on `pull_request`, so the parallel push\npath only runs after merge.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801255867&installation_model_id=459970&pr_number=422&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F422&variant=prove_it_works&signature=410914da526648fbd64aef9c8d3f3a13ca5378fe4321ce297c46a8a54b185264\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/422?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T21:57:02+01:00",
          "tree_id": "a34ee416993b2efd3388aa5e5e7e6304ba46122d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/110921f6f959c90e8facb7409ba551b8231c2b6e"
        },
        "date": 1798664291535,
        "tool": "jmh",
        "benches": [
          {
            "name": "org.openjdk.jmh.samples.JMHSample_01_HelloWorld.wellHelloThere",
            "value": 4636000599.380979,
            "unit": "ops/s",
            "extra": "iterations: 3\nforks: 1\nthreads: 1"
          }
        ]
      }
    ],
    "Benchmark.Net Benchmark (Blacksmith)": [
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b",
          "message": "ci: add a Blacksmith series to the benchmark example workflows (#392)\n\nRuns the benchmark example workflows on Blacksmith as well, stored as a\nseparate series, so run-to-run stability can be compared with the\nGitHub-hosted runners.\n\n**What runs where**\n\n- The existing jobs stay on `ubuntu-latest` with the same check names,\nseries names, data paths and alert settings.\n- Each example workflow gets a second job on\n`blacksmith-2vcpu-ubuntu-2404`, a fixed size. Unit tests, lint and the\nrest of CI are unchanged.\n- The Blacksmith jobs run on pushes to master only, never on pull\nrequests.\n\n**Separate series**\n\n- Series names get a ` (Blacksmith)` suffix, and the data goes to\n`dev/bench/blacksmith` on the same `gh-pages` branches, including the\nseparate results repository.\n- The examples that use a cache instead of `gh-pages` get their own\ncache key and path.\n- Alerts stay on the GitHub series only.\n\n**Trade-offs and risks**\n\n- **Prerequisite:** the Blacksmith GitHub app must be installed on the\n`benchmark-action` org with access to this repository. Otherwise these\njobs queue forever.\n- The Blacksmith job waits for the GitHub job, so the two do not race to\npush `gh-pages`. It still runs if the GitHub job fails, because skipping\nit after a noisy GitHub run would bias the comparison. Different\nworkflows can still collide, as they do today, and rely on the action's\npush retry.\n- Both series grow only when master moves, so it takes a number of\nmerges before the variation numbers mean much.\n- The cache-based examples use a fixed cache key, so their stored data\ndoes not grow after the first save. The stability comparison comes from\nthe `gh-pages` series.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136793&installation_model_id=459970&pr_number=392&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F392&variant=prove_it_works&signature=463e8b3a958ea0971bda236938b735819c72ba04ee40298374c18dafb9b5fc80\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/392?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T13:42:58+01:00",
          "tree_id": "1c81c6e1cb1726716c23c256c9b5cbd131ecf020",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b"
        },
        "date": 1798548367713,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 12.811951990860203,
            "unit": "ns",
            "range": "± 0.5430240096340845"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 29.049814390284673,
            "unit": "ns",
            "range": "± 0.2903697160548708"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "08bae515c70f59db6213a534f030c63964540d6b",
          "message": "feat(config): add benchmark-commit input (#391)\n\n### Description\n\n**What changes for users**\n\n- New optional input `benchmark-commit`: the id of the commit that was\nbenchmarked, for when that is not the commit that triggered the\nworkflow. It works with every tool. Without it, nothing changes.\n- The id is stored in the benchmark data as `benchmarkCommit: { id }`,\nnext to `commit`.\n- The chart shows this id on the x-axis and as the tooltip title.\n- The previous result to compare with is the last one with a different\nbenchmarked commit. Results without `benchmarkCommit`, including all\nexisting data, use `commit`.\n- A value that is not 7 to 40 hexadecimal characters fails the run with\na clear error.\n\n```yaml\n- name: Read the benchmarked commit\n  id: benchmarked\n  run: echo \"commit=$(jq -r .commit_info.id output.json)\" >> \"$GITHUB_OUTPUT\"\n- name: Store benchmark result\n  uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    benchmark-commit: ${{ steps.benchmarked.outputs.commit }}\n```\n\n**Why**\n\nIn #227 the benchmarks run in a closed repository, which pushes\n`output.json` to a public one where this action runs. The action stored\nthe commit that added the file. `ref` cannot fix that: a push event\nignores it, and on `workflow_dispatch` it is looked up in the public\nrepository, where the benchmarked commit does not exist.\n\n**Decisions and trade-offs**\n\n- `commit` keeps its meaning, the triggering commit. Commit comments and\nchart links need a commit that exists in this repository.\n- An explicit input instead of reading the id from the pytest output: it\nworks for every tool, and stored ids do not change for existing pytest\nusers.\n- Comments and the job summary are unchanged, so their tables still show\nthe triggering commits. Two benchmarked commits stored from the same\ntriggering commit therefore show the same id in both columns.\n- The chart tooltip still shows the message, time and committer of the\ntriggering commit, because only the id of the benchmarked commit is\nknown.\n- Ids are compared exactly, apart from upper and lower case. A short and\na full id of the same commit count as different commits; the README says\nto always use the same length.\n\n**Worth checking**\n\n- The action never overwrites an existing `index.html`, so current users\nsee the new chart label only after deleting that file or changing their\nown version. The README explains this.\n- The condition in `addBenchmarkEntry.ts`, which decides which result\nalerts and comments compare with.\n\nPart of #227\nRelated: #93\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136488&installation_model_id=459970&pr_number=391&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F391&variant=show_it_working&signature=c73ca99637883be93c341a3a89c518ac1fa718fbbf199e56d77f4d82323706ff\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/391?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T14:01:59+01:00",
          "tree_id": "e2538bd4899a030d5b9159629d4d10a8af4f9f58",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/08bae515c70f59db6213a534f030c63964540d6b"
        },
        "date": 1798549507582,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 13.356631178941045,
            "unit": "ns",
            "range": "± 0.2507260853125763"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 25.560713042472972,
            "unit": "ns",
            "range": "± 1.153996935683065"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9188647ed74a2eb38233039b1b0191ddab0ba58d",
          "message": "chore(deps-dev): bump @babel/core from 7.23.9 to 7.29.7 (#369)\n\nBumps\n[@babel/core](https://github.com/babel/babel/tree/HEAD/packages/babel-core)\nfrom 7.23.9 to 7.29.7.\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/babel/babel/releases\">@​babel/core's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v7.29.7 (2026-05-25)</h2>\n<p>Re-release all packages with npm provenance attestations</p>\n<h2>v7.29.6 (2026-05-25)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18014\">#18014</a>\nCatchup source map position in preserveFormat (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18001\">#18001</a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>, <code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17998\">#17998</a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a href=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 3</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n<li>Mateusz Burzyński (<a\nhref=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n<li>Nicolò Ribaudo (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n<h2>v7.29.5 (2026-05-05)</h2>\n<h4>:house:  Internal</h4>\n<ul>\n<li><code>babel-preset-env</code>\n<ul>\n<li>Update <code>@babel/*</code> dependencies</li>\n</ul>\n</li>\n</ul>\n<h2>v7.29.4 (2026-05-05)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-plugin-transform-modules-systemjs</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17974\">#17974</a>\n[7.x backport]fix(systemjs): improve module string name support (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 1</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n<h2>v7.29.3 (2026-04-30)</h2>\n<h4>:eyeglasses: Spec Compliance</h4>\n<ul>\n<li><code>babel-parser</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17923\">#17923</a>\nSupport flow extends bound (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-helper-create-class-features-plugin</code>,\n<code>babel-plugin-proposal-decorators</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17931\">#17931</a>\nfix(decorators): replace super within all removed static elements (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-register</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17915\">#17915</a> Fix\nthread synchronization issues in <code>@babel/register</code> (<a\nhref=\"https://github.com/liuxingbaoyu\"><code>@​liuxingbaoyu</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-compat-data</code>,\n<code>babel-plugin-bugfix-safari-rest-destructuring-rhs-array</code>,\n<code>babel-preset-env</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17788\">#17788</a> Add\nbugfix plugin for Safari array rest destructuring bug (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:nail_care: Polish</h4>\n<ul>\n<li><code>babel-parser</code></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/babel/babel/commit/4fba7541180bf5f58256d8e358b544e3831ad090\"><code>4fba754</code></a>\nv7.29.7</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/04ea6b27fdac8f40c3481aec2080ac9678779509\"><code>04ea6b2</code></a>\nv7.29.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99f498a9b9fa0b900d603fbe8f6601bb3b9e42bb\"><code>99f498a</code></a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/18001\">#18001</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/feba0a3654c596bd369d1ef1231f5d56666d56dc\"><code>feba0a3</code></a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17998\">#17998</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/aa8394e454337d118ac3d40bfa3ee1a3cb3f3ed2\"><code>aa8394e</code></a>\nv7.29.0</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/ad0d03f0c92404a60ec6b1c12f15febd38e2397a\"><code>ad0d03f</code></a>\n[7.x backport] feat: Allow specifying startLine in code frame (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17739\">#17739</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/d7f400889567ae18ef9ac41b024b5120f6060e17\"><code>d7f4008</code></a>\nv7.28.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/e130225028e93e106135586f344cfa44c4aac847\"><code>e130225</code></a>\nPolish(standalone): improve message on invalid preset/plugin (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17606\">#17606</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99dcba5e71de3bd81ce14077cfa5b6df58e9b177\"><code>99dcba5</code></a>\nchore: enable some ts-eslint rules (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17592\">#17592</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/c92c4919771105140015167f25f7bacac77c90d9\"><code>c92c491</code></a>\nImprove Unicode handling in code-frame tokenizer (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17589\">#17589</a>)</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/babel/babel/commits/v7.29.7/packages/babel-core\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for <code>@​babel/core</code> since your current version.</p>\n</details>\n<br />\n\n\n[![Dependabot compatibility\nscore](https://dependabot-badges.githubapp.com/badges/compatibility_score?dependency-name=@babel/core&package-manager=npm_and_yarn&previous-version=7.23.9&new-version=7.29.7)](https://docs.github.com/en/github/managing-security-vulnerabilities/about-dependabot-security-updates#about-compatibility-scores)\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:41:35+01:00",
          "tree_id": "7d9b3beb4b7efa8b785dfdfaf77a13c5ebafb567",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/9188647ed74a2eb38233039b1b0191ddab0ba58d"
        },
        "date": 1798551942242,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 13.177332035303117,
            "unit": "ns",
            "range": "± 0.37705307693938706"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 24.4062588763237,
            "unit": "ns",
            "range": "± 1.022074975645316"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c679a8149489e87a4a23303529a90c8548c4efcb",
          "message": "chore(deps): bump esbuild and tsx (#356)\n\nBumps [esbuild](https://github.com/evanw/esbuild) to 0.28.1 and updates\nancestor dependency [tsx](https://github.com/privatenumber/tsx). These\ndependencies need to be updated together.\n\nUpdates `esbuild` from 0.27.7 to 0.28.1\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/releases\">esbuild's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();</p>\n<p></code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Changelog</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/blob/main/CHANGELOG.md\">esbuild's\nchangelog</a>.</em></p>\n<blockquote>\n<h2>0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();<br />\n</code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/bb9db84c02433fbe37b3509f53f9f3e3cc48725e\"><code>bb9db84</code></a>\npublish 0.28.1 to npm</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/9ff053e53b8eeb990f59355dbea365277ac45ee2\"><code>9ff053e</code></a>\nsecurity: add integrity checks to the Deno API</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/0a9bf2135b67c7e28989a5ba19f0f000805a5ab5\"><code>0a9bf21</code></a>\nenforce non-negative size in gzip parser</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/e2a1a7132058ee067fe736eac15f695861b8654e\"><code>e2a1a71</code></a>\nsecurity: forbid <code>\\\\</code> in local dev server requests</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/83a2cbfc35809f4fd5152da59572d7bed7739d78\"><code>83a2cbf</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>:\ndon't inline <code>using</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/308ad745d824c77bc607603451b257d0f2fd9a38\"><code>308ad74</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4471\">#4471</a>:\nrenaming of nested <code>var</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/f013f5f99a015bce92ec48d49181d4ad3177b29b\"><code>f013f5f</code></a>\nfix some typos</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/aafd6e48b1088336a5f5a17e930be7e840d43d8c\"><code>aafd6e4</code></a>\nchore: fix some minor issues in comments (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4462\">#4462</a>)</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/15300c30b5e22f7cfcbed850c246d35095658386\"><code>15300c3</code></a>\nfollow up: cjs evaluation fixes</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/1bda0c31d7697c0af44b3ab39b81e599e559a395\"><code>1bda0c3</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4467\">#4467</a>:\nesm evaluation fixes</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/evanw/esbuild/compare/v0.27.7...v0.28.1\">compare\nview</a></li>\n</ul>\n</details>\n<br />\n\nUpdates `tsx` from 4.21.0 to 4.22.4\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/privatenumber/tsx/releases\">tsx's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v4.22.4</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.3...v4.22.4\">4.22.4</a>\n(2026-05-31)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\">1ce8463</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.4\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.3</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.2...v4.22.3\">4.22.3</a>\n(2026-05-19)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>decode typed loader source (<a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\">dce02fc</a>)</li>\n<li>preserve entrypoint with TypeScript preload hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\">68f72f3</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.3\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.2</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.1...v4.22.2\">4.22.2</a>\n(2026-05-18)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>preserve CJS JSON require in ESM hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\">35b700b</a>)</li>\n<li>preserve named exports from CommonJS TypeScript (<a\nhref=\"https://github.com/privatenumber/tsx/commit/11de737dae1fb9dae28db3716df5b1a7e1a6a089\">11de737</a>)</li>\n<li>support module.exports require(esm) interop (<a\nhref=\"https://github.com/privatenumber/tsx/commit/cf8f19918e4e0a0dc5ee5c52d8cc15e5e22d7c49\">cf8f199</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.2\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.1</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.0...v4.22.1\">4.22.1</a>\n(2026-05-17)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve tsconfig path aliases containing a colon (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/780\">#780</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/6979f28810829dc79ec9baf406e162a18b65ab4b\">6979f28</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.1\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\"><code>1ce8463</code></a>\nfix: resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\"><code>dce02fc</code></a>\nfix: decode typed loader source</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\"><code>68f72f3</code></a>\nfix: preserve entrypoint with TypeScript preload hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/69455cfefbfe71100a3c58d3ce7cea42445d9113\"><code>69455cf</code></a>\ntest: cover package exports for ambiguous ESM reexports</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\"><code>35b700b</code></a>\nfix: preserve CJS JSON require in ESM hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/ef807dba6832260fb4cafd78d81f5469a733966b\"><code>ef807db</code></a>\nchore: update testing dependencies</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/3917090d4f61863ea6ea16e4a9a3722a112cc3f7\"><code>3917090</code></a>\ntest: document compatibility test taxonomy</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/de8113ffa8edbcd4e05fa218324c3e8c2a4afdbe\"><code>de8113f</code></a>\nrefactor: centralize Node capability facts</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/c1f62db45ada60b24ceb3dfdf7f64173d9a15396\"><code>c1f62db</code></a>\ntest: consolidate tsconfig path edge coverage</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/4e08174ec10276ac71c9a69eb28426ad702d0c76\"><code>4e08174</code></a>\ntest: consolidate loader hook coverage</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.21.0...v4.22.4\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for tsx since your current version.</p>\n</details>\n<br />\n\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:49:48+01:00",
          "tree_id": "27ba489d0b921fc96b665b73acb20e8e85fa6a1d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c679a8149489e87a4a23303529a90c8548c4efcb"
        },
        "date": 1798552370691,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 13.252102253648141,
            "unit": "ns",
            "range": "± 0.5648662945531762"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 23.403662409633398,
            "unit": "ns",
            "range": "± 0.45561612253307526"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ffb619ef3cc67b7f01fd607a991f1888c309def",
          "message": "chore(deps): bump zod, markdown-it, brace-expansion, cross-spawn and js-yaml (#397)",
          "timestamp": "2026-12-29T15:02:29+01:00",
          "tree_id": "c0c351914e5e6dd1257d382c9484e062d028f517",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/8ffb619ef3cc67b7f01fd607a991f1888c309def"
        },
        "date": 1798553181101,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 12.898095508416494,
            "unit": "ns",
            "range": "± 0.27761812022993904"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 23.780696655827008,
            "unit": "ns",
            "range": "± 1.354927800875685"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d1a33ab636bc83327385b54237d23a68297beead",
          "message": "feat(config): add tool-options.pytest.use-commit-info (#393)\n\n### Description\n\n**What changes for users**\n\nNew opt-in option `use-commit-info` for the `pytest` tool, off by\ndefault. pytest-benchmark writes the id of the current commit and the\ntime the benchmarks ran to its JSON output. With the option on, the\naction stores:\n\n- `commit_info.id` as the benchmarked commit, so no extra step is needed\nto read it and pass it to `benchmark-commit`\n- `datetime` as the `date` of the result, instead of the time the action\nran\n\n```yaml\n- uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    tool-options: |\n      pytest:\n        use-commit-info: true\n```\n\n**Which commit is used**\n\n1. The `benchmark-commit` input, when it is set.\n2. `commit_info.id` from the pytest output, when the option is on and\nthe id is a full commit id of 40 hexadecimal characters.\n3. Otherwise no benchmarked commit is stored, as today.\n\n**Which date is used**\n\n1. `datetime` from the pytest output, when the option is on and the\nvalue is a full, valid timestamp. This also applies when\n`benchmark-commit` is set.\n2. Otherwise the time the action runs, as today.\n\nA `datetime` without a timezone is read as UTC, because older\npytest-benchmark versions write UTC without saying so.\n\n**What stays on the triggering commit**\n\nCommit comments, the job summary, chart links, and the message, time and\ncommitter in the chart tooltip. Only the id is read from `commit_info`,\nnot its commit times.\n\n**Trade-offs and risks**\n\n- **Do not enable it when the benchmarks run in a different repository\nor submodule from the code being tested.** `commit_info` then describes\nthe repository of the benchmarks, so every result gets the same commit\nuntil that repository changes. Results with the same commit are not\ncompared with each other, so comparisons and alerts silently stop. The\nREADME warns about this, and it is why the option is off by default.\n- An id that cannot be used, such as `unversioned`, `unknown` or a short\nid, is ignored without an error or a log message. An invalid\n`benchmark-commit` input still fails the run: that value was given on\npurpose, while pytest-benchmark writes these placeholders itself when it\nfinds no repository.\n- A missing or invalid `datetime` also falls back without an error or a\nlog message.\n- Results stay in the order in which they are stored. Storing an older\npytest output later gives it an earlier `date` than the result before\nit, but does not move it in the chart or change which result it is\ncompared with.\n\nCloses #227\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?claim=Prove+that+a+short+or+placeholder+commit+id+is+ignored&expires=1801138345&installation_model_id=459970&pr_number=393&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F393&variant=claim&signature=6361093010697e53188e91ff6d6fb26548e26f600c11048199d6dfd00d38d8ed\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/light.svg\"><img\nalt=\"Prove that a short or placeholder commit id is ignored\"\nsrc=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"\nwidth=\"380\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/393?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T15:16:05+01:00",
          "tree_id": "0d62db2ebaeef520ec418c0b5d653eff85b1bba8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d1a33ab636bc83327385b54237d23a68297beead"
        },
        "date": 1798553932059,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 12.958177440489331,
            "unit": "ns",
            "range": "± 0.3592395142585003"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 24.450138019397855,
            "unit": "ns",
            "range": "± 0.49921572225567257"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d99160e9d42d6cf8542c12634580f75f473f38f5",
          "message": "chore(deps): bump @actions/github to 8.0.1 (#398)\n\n## Change\n\nBumps `@actions/github` from 5.1.1 to 8.0.1. This is a **runtime**\ndependency: `scripts/prepare-release.sh` ships production `node_modules`\non the release branch, so this changes what the action runs.\n\nReplaces #345, #341 and #340.\n\n## Why 8 and not 9\n\n`@actions/github` 9.x is ESM-only. This repo compiles to CommonJS, and\n`require('@actions/github')` on 9.x fails with\n`ERR_PACKAGE_PATH_NOT_EXPORTED`. 8.0.1 still ships a CommonJS entry. It\npulls in the ESM-only `@octokit/*` v7+ packages, and Node 24 (`using:\nnode24`) loads those through `require()` without problems.\n\nThis also clears the 6 moderate `@octokit/*` ReDoS advisories, so `npm\naudit --omit=dev` now reports 0 vulnerabilities.\n\n## Jest change\n\nJest's module loader cannot `require()` ESM, so any suite that loads the\nreal `@actions/github` broke. Today that is\n`test/extractGoResult.spec.ts`: it imports `src/extract.ts`, and\n`src/extract.ts` imports `@actions/github`. The other suites mock the\nmodule.\n\n`jest.config.js` now transforms only the ESM-only packages in that\ndependency chain (`@octokit/*`, `before-after-hook`,\n`universal-user-agent`, `json-with-bigint`, `content-type`) with\n`babel-jest` and `@babel/plugin-transform-modules-commonjs`. This adds\none devDependency, on 7.x to match the `@babel/core` 7 that Jest 29\nships with. TypeScript still goes through ts-jest with full\ntype-checking. The config moves from the deprecated `globals['ts-jest']`\nto the `transform` form.\n\nWhy not the alternatives:\n- **A second ts-jest entry for `.js`:** ts-jest caches one config per\nJest config, so a second entry silently reuses the first one's options.\n- **`isolatedModules` on the single ts-jest entry:** it works, but it\nwould turn off type-checking for every spec.\n- **Moving `extractGoResult` out of `extract.ts` to avoid the import:**\nit would only fix the one spec, and the next suite that loads the real\nmodule would break the same way.\n\nTrade-off: if a future `@actions/github` release adds a new ESM-only\ntransitive package, the list needs that package added. The failure is\nloud: \"Cannot use import statement outside a module\", naming the\npackage.\n\n## Source changes\n\nNone. `src/` compiles against the 8.x types unchanged.\n\n## Runtime checks (no network, dummy token)\n\nThese were run against the built `dist`, once with the full dev tree and\nonce with a fresh `npm ci --omit=dev` copy, which mirrors what is\nreleased:\n- `getOctokit('dummy').rest.repos.getCommit`,\n`repos.createCommitComment`, `pulls.listReviews`, `pulls.createReview`\nand `pulls.updateReview` are all functions.\n- Every built module that imports `@actions/github` loads through\n`require()`. These are `extract`, `write`, `git`,\n`comment/leavePRComment`, `comment/leaveCommitComment` and\n`comment/findExistingPRReviewId`.\n- With a stubbed `request` hook, `repos.getCommit` and\n`pulls.createReview` resolve to the expected routes. This exercises the\nrequest pipeline without sending anything.\n- `node dist/src/index.js` with no inputs gets past module loading and\nfails on input validation, as expected.\n\nCI's example jobs use a real token, and they exercise the commit comment\nand PR review calls end to end.",
          "timestamp": "2026-12-29T15:33:19+01:00",
          "tree_id": "29e0eef433a0f4a110dcbe2ae7d153bb9177b2d7",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d99160e9d42d6cf8542c12634580f75f473f38f5"
        },
        "date": 1798555023442,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 11.689963806668917,
            "unit": "ns",
            "range": "± 0.22866827345738877"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 26.895365960068172,
            "unit": "ns",
            "range": "± 0.7750177836039648"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "moymoymox@gmail.com",
            "name": "Motoyuki Kimura",
            "username": "mox692"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ca7b1be96b34235866a2c9626e6d6b6279222aef",
          "message": "chore: update `gh-pages-branch` description (#313)\n\nBased on other examples in the README, this doesn't seem to be a\nrequired field.",
          "timestamp": "2026-12-29T15:41:51+01:00",
          "tree_id": "c221da3fcdd2a22ebe7702e0e918a296c3371c0e",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ca7b1be96b34235866a2c9626e6d6b6279222aef"
        },
        "date": 1798555466901,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 12.934306207456087,
            "unit": "ns",
            "range": "± 0.29721064119440793"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 25.901923005282878,
            "unit": "ns",
            "range": "± 0.600085215586022"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "epompeii@protonmail.com",
            "name": "Everett Pompeii",
            "username": "epompeii"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd624f1228ba60e5525920052902c31eadd5483f",
          "message": "docs: add Bencher to Related actions (#237)\n\nHey `github-action-benchmark` team,\nThank you for creating and maintaining this GitHub Action! \nA couple of years ago, I needed to track performance in CI.\nUnfortunately, I was not able to use GitHub, and it needed to work\non-prem. So I had to roll my own solution. This eventually grew to be a\ntool called [Bencher](https://github.com/bencherdev/bencher).\n\nThe backend for Bencher is an open source API server with auth, so it\ncan handle a couple of things that this action cannot, like safely\nbenchmarking pull requests from forks, tracking multiple branches\nside-by-side, etc.\n\nIf you all would prefer to not merge this PR, I would totally\nunderstand. Thank you again for all the hard work.\nYou all's test files have been super helpful for building out the\nbenchmark harness adapters in Bencher.\nI have a shoutout to you all [at the bottom of this\nsection](https://bencher.dev/docs/reference/prior-art/#benchmark-tracking-tools)\nas a thank you!",
          "timestamp": "2026-12-29T15:45:07+01:00",
          "tree_id": "bfaebd47c6668bba39c348021df214484feb3256",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/fd624f1228ba60e5525920052902c31eadd5483f"
        },
        "date": 1798555793702,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 12.226934699635757,
            "unit": "ns",
            "range": "± 0.29347732848264063"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 25.777193837932177,
            "unit": "ns",
            "range": "± 1.1489991292078567"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e",
          "message": "fix: decide bigger-is-better from the result unit (#365) (#410)\n\n## Problem\n\nThe direction of the comparison was fixed per tool. JMH and Go were\nalways treated as smaller-is-better, so JMH Throughput mode (`ops/s`,\n`ops/ms`, …) and Go rate metrics (`MB/s`) were judged backwards: alerts\nfired when throughput improved and stayed silent when it dropped.\n\nThis happened in our own CI: run 50800225224 failed on the JMH example\nbecause throughput doubled (1969458551 → 4084543212 ops/s) and was\nreported as \"2.07x worse\".\n\n## Change\n\nThe direction now comes from each result's unit, for every tool. The\nlogic lives in `src/direction/`, and `getRatio` in `write.ts` calls\n`isBiggerBetter(tool, current.unit)`. `getRatio` is the only place that\nuses the direction: the alert check, the PR/commit comment ratio column\nand the job summary all go through it. The chart page does not use it.\n\nRule, applied to the unit after `canonicalizeUnit` (trimmed, lowercased,\n`µs`/`μs` → `us`):\n\n- **Rate**: `<anything>/<time>` → bigger is better. Examples: `ops/s`,\n`ops/us`, `iter/sec`, `MB/s`, `req/s`.\n- **Time**: `<time>` or `<time>/<anything>` → smaller is better.\nExamples: `ns`, `ms`, `ns/iter`, `ns/op`, `s/op`.\n- The time units are `s`, `sec`, `second(s)`, `ms`, `us`, `ns`, `min`,\n`h`.\n\n## Exceptions and fallback\n\n- `customBiggerIsBetter` and `customSmallerIsBetter` ignore the unit.\nThe user picked the direction explicitly.\n- Any other unit (`B/op`, `allocs/op`, `cycles/iter`, empty, Go's\ncombined multi-metric strings) falls back to the tool's previous\ndefault. Everything that is not a rate or a time behaves exactly as\nbefore.\n\nThe ratio uses the current result's unit. `normalizeBenchmarkResult` has\nalready converted that result to the previous unit when the two are\nconvertible, so both values share a unit. Unit normalization itself is\nunchanged.\n\n## Behaviour change users may notice\n\n- Alerts for JMH throughput benchmarks and Go rate metrics (`MB/s` etc.)\nflip to the correct direction. A drop now alerts, and an improvement no\nlonger does.\n- A `pytest` or `benchmarkjs` result with a time unit would now be\nsmaller-is-better. Their extractors emit rate units, so nothing should\nchange in practice.\n- Risk: a unit that looks like a rate but is not meant to be\nbigger-is-better would flip. The custom tools remain the escape hatch.\n\nThe README gets a short \"Which direction is worse\" subsection under\n`alert-threshold`.\n\nFixes #365. Supersedes #366 and #374. Thanks to @lixiaoyong01 (#366) and\n@Boulea7 (#374) for the reports and the first fixes, which shaped this\none.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214565&installation_model_id=459970&pr_number=410&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F410&variant=prove_it_works&signature=57d2e94724ee13a39e5dae7be75f6862ff7cf5f98d3c49e3756b19ccdf86b648\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/410?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:38:14+01:00",
          "tree_id": "90757010265f1a35474165203d6c9d0b441a369b",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e"
        },
        "date": 1798627313244,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 13.131110379206282,
            "unit": "ns",
            "range": "± 0.3977680390992414"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 23.41366041302681,
            "unit": "ns",
            "range": "± 0.3100802748131968"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "24475e853f4068f010f37c87c79dca282565ecbf",
          "message": "docs: add a contribution policy for AI-assisted pull requests (#413)\n\n## What\n\nAdds a short contribution policy in three places:\n\n- `CONTRIBUTING.md`: a \"Before you open a pull request\" section at the\ntop (link an accepted issue, you are responsible for AI-assisted code,\nno mass submissions).\n- `.github/pull_request_template.md`: a short template with a `Closes #`\nline and a checklist that restates the policy.\n- `AGENTS.md`: a first line pointing AI agents at `CONTRIBUTING.md`, so\nthe rules reach tools that only read agent instructions.\n\n## Why\n\nThe repo is getting a stream of mass-produced AI-generated PRs from\naccounts that open on the order of a hundred PRs a month across dozens\nof repos, racing to \"fix\" fresh issues. For example, #400 arrived about\n7 hours after issue #390 was opened. Maintainers currently have no\nwritten basis for closing these, and contributors have no written\nexpectation to meet.\n\nThe wording and structure follow TanStack/ai: a rule in\n`CONTRIBUTING.md`, a checklist item in the PR template, and a pointer at\nthe top of `AGENTS.md`.\n\n## Trade-offs\n\n- The policy is about responsibility, not a ban: AI tools are explicitly\nallowed as long as the author understands, tests and verifies the\nchange.\n- Requiring an accepted issue (`help wanted` label, or a maintainer's\nagreement) adds a step for drive-by contributors; unsolicited PRs may be\nclosed without review. That is the intended filter.\n- The `help wanted` label already exists in the repo. No code changes.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217828&installation_model_id=459970&pr_number=413&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F413&variant=show_it_working&signature=63fc8d5607a66a53bf9796a21635398f0e98fc5853370a9271a900a53e1abf94\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/413?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:45:41+01:00",
          "tree_id": "bc0200a81f118f81f8419cacc50d23e340f2b2a8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/24475e853f4068f010f37c87c79dca282565ecbf"
        },
        "date": 1798627722001,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 10.807768208139082,
            "unit": "ns",
            "range": "± 0.21364378622959287"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 21.257700003110447,
            "unit": "ns",
            "range": "± 0.2838308391077342"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08",
          "message": "fix: report a missing external JSON file as a notice (#193) (#412)\n\nA missing `external-data-json-path` file is now reported with\n`core.notice` instead of `core.warning`. The message says the empty\nstart is expected on the first run and points at the input if it recurs.\nThe underlying error moves to `core.debug`. Behaviour is otherwise\nunchanged: the action still starts from empty data.\n\nWhy: the file is always absent on a first run, so a warning annotation\nis noise. It is a notice and not `core.info` so that it stays visible as\nan annotation. A wrong path therefore still surfaces on later runs.\n\nTrade-off: a notice is still an annotation on the run, just a less\nalarming one.\n\nFixes #193\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217228&installation_model_id=459970&pr_number=412&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F412&variant=prove_it_works&signature=3114fd9c10221fbb41ea5fb3a6d0c6a99b0b48d92bc78cede0b25998bdf38326\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/412?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T14:15:13+01:00",
          "tree_id": "4352c7632e11036f0ad2c9aa3783dbf3c0aaf827",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08"
        },
        "date": 1798636704262,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 11.14382140155022,
            "unit": "ns",
            "range": "± 0.5610237450603788"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 22.664430709679923,
            "unit": "ns",
            "range": "± 0.4074716877979371"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c673e062078b14f66481365bd86639e24ff0bcf7",
          "message": "docs: fix stale and wrong statements in README and action.yml (#411)\n\nCorrects statements in the README and `action.yml` that no longer match\nthe code. Fixes only: no sections are moved or added beyond one missing\ninput entry, so a later restructure can be a pure move.\n\n## Fixes\n\n**Pull request support**\n- Comment features now say that on `pull_request` events the comment\ngoes on the pull request (a PR review, `src/write.ts` →\n`leavePRComment`), and that this needs `pull-requests: write`.\n- Removed \"Support pull requests\" from Future work.\n- The \"do not run on pull requests\" advice is narrowed to what matters:\nnever push the GitHub Pages branch (`auto-push` or a manual push) from a\npull request. Caveat heading is now \"Push only from your branches\".\n\n**Inputs**\n- Added the missing `summary-always` entry.\n- `name`, `gh-pages-branch`, `benchmark-data-dir-path` are no longer\nmarked Required, in the README and in `action.yml`. They all have\ndefaults; the action reads them with `core.getInput` without `required`,\nand the runner does not enforce `required`, so behaviour does not\nchange.\n- `name` must be *unique* per benchmark suite, not \"identical\" (README\nand `action.yml`).\n- `github-token`: says when it is required (`auto-push`,\n`comment-always`, `comment-on-alert`, `gh-repository`, and events\nwithout a `head_commit`/`pull_request` payload such as `schedule`),\nmatching `src/config.ts` and `getCommit` in `src/extract.ts`.\n- `gh-repository`: `gh-token` → `github-token`, and dropped the claim\nthat the token can be omitted; `src/config.ts` rejects `gh-repository`\nwithout it.\n- `auto-push` now points to \"Charts on GitHub Pages\", not \"Commit\ncomment\".\n- `action.yml`: `tool` list adds `jmh` and `benchmarkluau` (already in\n`action-types.yml` and the code); `github-token` no longer claims a PAT\nis needed for public repositories. Both show on the Marketplace.\n\n**Examples**\n- Cache example and `minimal.yml`: the static key `${{ runner.os\n}}-benchmark` is written once and never updated, because `actions/cache`\ndoes not overwrite an existing key. Now a per-commit key with\n`restore-keys`, so each run restores the latest data and saves a new\nentry. Removed the trailing comment announcing a step that did not\nexist.\n- `actions/checkout@v7`, `actions/setup-go@v7`, `actions/cache@v6` in\nthe examples, matching the repo's workflows and the current releases.\n- Manual push uses `git push origin gh-pages:gh-pages` with the checkout\ncredentials instead of putting the token in a URL.\n- Units typo: \"iter/ns\" → \"ns/iter\".\n- Custom tool names written as `customBiggerIsBetter` /\n`customSmallerIsBetter`.\n- `@rhysd` → `@ktrz` as the example cc user.\n\n**Links**\n- Luau: link moved to `luau-lang/luau`; \"Coming soon\" and the `#` link\nreplaced by \"supported, no example yet\".\n- Catch2 setup link → `examples/catch2/README.md`; added Catch2 v2 and\nCriterion.rs, which have example READMEs (JMH has none, so no link).\n- `[BenchmarkTools.jl]` → `JuliaCI/BenchmarkTools.jl` (was\n`BaseBenchmarks.jl`).\n- Benchmark.Net workflow link → `benchmark-action`.\n\n## Not changed on purpose\n- Which tools are bigger- or smaller-is-better and the alert-direction\nwording: being rewritten in #365.\n- Screenshots hosted in `rhysd/ss`: separate PR.\n\n## Risks\n- `minimal.yml` cache keys change, so the first run after merge restores\nnothing for the minimal example. The old entry had not been updated\nsince its first save, so no real history is lost.\n- `required: false` on three inputs only changes metadata shown on the\nMarketplace and in editors.\n\nThanks to @miparnisari (#198: per-commit cache key, `@ktrz` example\nuser).\n\n**When squash-merging, keep the `Co-authored-by` trailers in the commit\nmessage.**\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214570&installation_model_id=459970&pr_number=411&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F411&variant=show_it_working&signature=8950e670b8129d44ca746a63b8d622c29b6d67db816773fcb454ab63882b41b7\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/411?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->\n\nCo-authored-by: Maria Ines Parnisari <maria.inesparnisari@okta.com>",
          "timestamp": "2026-12-30T14:52:41+01:00",
          "tree_id": "468afde8544c5401522aacd6798c237c57b60e5c",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c673e062078b14f66481365bd86639e24ff0bcf7"
        },
        "date": 1798638924328,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 10.788908075292905,
            "unit": "ns",
            "range": "± 0.2016934647396441"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 22.392028747797013,
            "unit": "ns",
            "range": "± 0.5699224206007556"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798641598303,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 13.460174674573151,
            "unit": "ns",
            "range": "± 0.35530099445366026"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 28.3371970026921,
            "unit": "ns",
            "range": "± 0.9950766838692685"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f072976f2753933d7231da24a1e01cbe4b004567",
          "message": "fix: take the pull request commit date from the checked-out commit (#327) (#343)\n\n## The bug\n\nFor `pull_request` events the action built the commit from\n`pull_request.head` and took its timestamp from\n`pr.head.repo.updated_at`. That is the time the repository's metadata\nlast changed, not the time of any commit. For a PR from a fork it can be\nmonths old, so the tooltip showed a date that had nothing to do with the\nbenchmarked code.\n\nThe `pull_request` payload carries no commit date at all: `head` has\nonly the sha, ref, user and repository. The other repository timestamps\n(`pushed_at`, `created_at`) describe the whole fork, not this PR;\n`pushed_at` changes when any branch of the fork is pushed.\n\n## The fix\n\nThe commit that was actually benchmarked is the one checked out. With\nthe default `actions/checkout` on `pull_request` that is the merge\ncommit of the PR, and with a head-ref checkout it is `pr.head.sha`\nitself. So for `pull_request` and `pull_request_target` payloads:\n\n- HEAD is `pr.head.sha`, or a merge commit with `pr.head.sha` as a\nparent → the committer date of HEAD (`git log -1 --format=%cI HEAD`).\n- Anything else → the timestamp is left undefined.\n\nUndefined rather than a guess, because the timestamp is display-only: it\nis shown in the chart tooltip and nothing sorts or compares by it. The\ntime of the run is already stored separately in each entry's `date`. A\nmade-up value (the current time, `updated_at`, `pushed_at`) would look\nauthoritative while being wrong. `Commit.timestamp` was already\noptional.\n\nThere is no GitHub API call and `github-token` is no longer used for\nthis.\n\nThe check lives in `src/commit/classifyHeadCommit.ts` and returns one of\nthree states, so the timestamp and the warning come from the same check:\n\n- `pull-request`: HEAD is the head or merge commit → date.\n- `other`: git works but HEAD is something else → no date, plus a\nwarning.\n- `unknown`: git cannot answer (not a repository, a command fails) → no\ndate, `core.debug` only.\n\n## The warning\n\nWhen HEAD is a different commit, the results are still recorded under\n`pr.head.sha`, although that is not what was benchmarked. That is worth\ntelling the user, so the action logs once:\n\n> The checked-out commit (1111111) is neither this pull request's head\ncommit (abcdef0) nor its merge commit, so the benchmark results are\nrecorded under the pull request's head commit without a commit date. See\nhttps://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date\n\nIt is a warning and not a failure: the run still produced valid results,\nand the common cause is `pull_request_target`, where checking out the\nbase branch is the safe default. The text deliberately does not tell\nusers to check out the PR head, because under `pull_request_target` that\nis the unsafe pattern.\n\n## Things worth a look\n\n- **Committer date, not author date.** A rebased or amended commit keeps\nits old author date. The committer date is when the commit took its\ncurrent form.\n- **Shallow clones.** In a depth-1 checkout, `git log --format=%P` shows\nno parents for HEAD, because the merge commit is the shallow boundary.\nThe parent check reads `git cat-file -p HEAD`, which still lists them.\n- **Tooltip.** `default_index_html.ts` now shows `<date> committed by\n@user` only when there is a date, and `committed by @user` otherwise, so\na missing date never renders as `undefined`. An `index.html` already on\na user's GitHub Pages branch is not regenerated, so existing pages show\n`undefined committed by` for such entries until the file is recreated.\n- **README.** A short caveat, \"Pull request commit date\", explains where\nthe date comes from and what the warning means. The warning links to it.\n\n@henrikingo's comment pointed to the merge-commit approach: take the\ndate from the locally checked-out merge commit of the PR.\n\nFixes #327",
          "timestamp": "2026-12-30T21:50:25+01:00",
          "tree_id": "826203a8b0b36796a6d4bcf8c112375956abc047",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/f072976f2753933d7231da24a1e01cbe4b004567"
        },
        "date": 1798664080668,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 14.216603486181853,
            "unit": "ns",
            "range": "± 0.7801787098660766"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 25.921021167309053,
            "unit": "ns",
            "range": "± 1.1285076414354367"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "110921f6f959c90e8facb7409ba551b8231c2b6e",
          "message": "ci: run the Blacksmith example jobs in parallel (#422)\n\n## What\n\nThe Blacksmith job in each example workflow no longer waits for the\nGitHub-hosted job (`needs: benchmark` removed). Its `if:` drops\n`!cancelled()`, which only existed so the job would still run after a\nfailed `needs` job, leaving `github.event_name != 'pull_request'`.\n\n## Why this is safe\n\n- The action already retries a rejected auto-push to gh-pages (fetch,\nre-apply, up to 10 attempts), so two jobs pushing at once are handled.\n- The two series write to separate `benchmark-data-dir-path` and `name`\nvalues, so they do not touch the same data.\n- No other job in these workflows depended on the chain.\n\n## Trade-offs\n\n- Concurrent pushes now exercise the retry path, so retry messages may\nshow up in the logs.\n- A push that fails all retries turns the job red.\n\n## Benefit\n\nWall time per workflow is the slower of the two jobs instead of their\nsum.\n\nThe Blacksmith jobs are skipped on `pull_request`, so the parallel push\npath only runs after merge.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801255867&installation_model_id=459970&pr_number=422&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F422&variant=prove_it_works&signature=410914da526648fbd64aef9c8d3f3a13ca5378fe4321ce297c46a8a54b185264\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/422?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T21:57:02+01:00",
          "tree_id": "a34ee416993b2efd3388aa5e5e7e6304ba46122d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/110921f6f959c90e8facb7409ba551b8231c2b6e"
        },
        "date": 1798664370123,
        "tool": "benchmarkdotnet",
        "benches": [
          {
            "name": "Sample.Benchmarks.Fib10",
            "value": 12.493897906134999,
            "unit": "ns",
            "range": "± 0.6218351145658813"
          },
          {
            "name": "Sample.Benchmarks.Fib20",
            "value": 26.600633105327343,
            "unit": "ns",
            "range": "± 0.7878604614046805"
          }
        ]
      }
    ],
    "Catch2 Benchmark (v3) (Blacksmith)": [
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b",
          "message": "ci: add a Blacksmith series to the benchmark example workflows (#392)\n\nRuns the benchmark example workflows on Blacksmith as well, stored as a\nseparate series, so run-to-run stability can be compared with the\nGitHub-hosted runners.\n\n**What runs where**\n\n- The existing jobs stay on `ubuntu-latest` with the same check names,\nseries names, data paths and alert settings.\n- Each example workflow gets a second job on\n`blacksmith-2vcpu-ubuntu-2404`, a fixed size. Unit tests, lint and the\nrest of CI are unchanged.\n- The Blacksmith jobs run on pushes to master only, never on pull\nrequests.\n\n**Separate series**\n\n- Series names get a ` (Blacksmith)` suffix, and the data goes to\n`dev/bench/blacksmith` on the same `gh-pages` branches, including the\nseparate results repository.\n- The examples that use a cache instead of `gh-pages` get their own\ncache key and path.\n- Alerts stay on the GitHub series only.\n\n**Trade-offs and risks**\n\n- **Prerequisite:** the Blacksmith GitHub app must be installed on the\n`benchmark-action` org with access to this repository. Otherwise these\njobs queue forever.\n- The Blacksmith job waits for the GitHub job, so the two do not race to\npush `gh-pages`. It still runs if the GitHub job fails, because skipping\nit after a noisy GitHub run would bias the comparison. Different\nworkflows can still collide, as they do today, and rely on the action's\npush retry.\n- Both series grow only when master moves, so it takes a number of\nmerges before the variation numbers mean much.\n- The cache-based examples use a fixed cache key, so their stored data\ndoes not grow after the first save. The stability comparison comes from\nthe `gh-pages` series.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136793&installation_model_id=459970&pr_number=392&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F392&variant=prove_it_works&signature=463e8b3a958ea0971bda236938b735819c72ba04ee40298374c18dafb9b5fc80\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/392?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T13:42:58+01:00",
          "tree_id": "1c81c6e1cb1726716c23c256c9b5cbd131ecf020",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b"
        },
        "date": 1798548371232,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 43.5246,
            "range": "± 1.46253",
            "unit": "ns",
            "extra": "100 samples\n424 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.74002,
            "range": "± 130.883",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "08bae515c70f59db6213a534f030c63964540d6b",
          "message": "feat(config): add benchmark-commit input (#391)\n\n### Description\n\n**What changes for users**\n\n- New optional input `benchmark-commit`: the id of the commit that was\nbenchmarked, for when that is not the commit that triggered the\nworkflow. It works with every tool. Without it, nothing changes.\n- The id is stored in the benchmark data as `benchmarkCommit: { id }`,\nnext to `commit`.\n- The chart shows this id on the x-axis and as the tooltip title.\n- The previous result to compare with is the last one with a different\nbenchmarked commit. Results without `benchmarkCommit`, including all\nexisting data, use `commit`.\n- A value that is not 7 to 40 hexadecimal characters fails the run with\na clear error.\n\n```yaml\n- name: Read the benchmarked commit\n  id: benchmarked\n  run: echo \"commit=$(jq -r .commit_info.id output.json)\" >> \"$GITHUB_OUTPUT\"\n- name: Store benchmark result\n  uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    benchmark-commit: ${{ steps.benchmarked.outputs.commit }}\n```\n\n**Why**\n\nIn #227 the benchmarks run in a closed repository, which pushes\n`output.json` to a public one where this action runs. The action stored\nthe commit that added the file. `ref` cannot fix that: a push event\nignores it, and on `workflow_dispatch` it is looked up in the public\nrepository, where the benchmarked commit does not exist.\n\n**Decisions and trade-offs**\n\n- `commit` keeps its meaning, the triggering commit. Commit comments and\nchart links need a commit that exists in this repository.\n- An explicit input instead of reading the id from the pytest output: it\nworks for every tool, and stored ids do not change for existing pytest\nusers.\n- Comments and the job summary are unchanged, so their tables still show\nthe triggering commits. Two benchmarked commits stored from the same\ntriggering commit therefore show the same id in both columns.\n- The chart tooltip still shows the message, time and committer of the\ntriggering commit, because only the id of the benchmarked commit is\nknown.\n- Ids are compared exactly, apart from upper and lower case. A short and\na full id of the same commit count as different commits; the README says\nto always use the same length.\n\n**Worth checking**\n\n- The action never overwrites an existing `index.html`, so current users\nsee the new chart label only after deleting that file or changing their\nown version. The README explains this.\n- The condition in `addBenchmarkEntry.ts`, which decides which result\nalerts and comments compare with.\n\nPart of #227\nRelated: #93\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136488&installation_model_id=459970&pr_number=391&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F391&variant=show_it_working&signature=c73ca99637883be93c341a3a89c518ac1fa718fbbf199e56d77f4d82323706ff\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/391?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T14:01:59+01:00",
          "tree_id": "e2538bd4899a030d5b9159629d4d10a8af4f9f58",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/08bae515c70f59db6213a534f030c63964540d6b"
        },
        "date": 1798549458867,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 43.7473,
            "range": "± 7.39637",
            "unit": "ns",
            "extra": "100 samples\n465 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.48491,
            "range": "± 350.091",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9188647ed74a2eb38233039b1b0191ddab0ba58d",
          "message": "chore(deps-dev): bump @babel/core from 7.23.9 to 7.29.7 (#369)\n\nBumps\n[@babel/core](https://github.com/babel/babel/tree/HEAD/packages/babel-core)\nfrom 7.23.9 to 7.29.7.\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/babel/babel/releases\">@​babel/core's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v7.29.7 (2026-05-25)</h2>\n<p>Re-release all packages with npm provenance attestations</p>\n<h2>v7.29.6 (2026-05-25)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18014\">#18014</a>\nCatchup source map position in preserveFormat (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18001\">#18001</a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>, <code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17998\">#17998</a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a href=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 3</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n<li>Mateusz Burzyński (<a\nhref=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n<li>Nicolò Ribaudo (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n<h2>v7.29.5 (2026-05-05)</h2>\n<h4>:house:  Internal</h4>\n<ul>\n<li><code>babel-preset-env</code>\n<ul>\n<li>Update <code>@babel/*</code> dependencies</li>\n</ul>\n</li>\n</ul>\n<h2>v7.29.4 (2026-05-05)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-plugin-transform-modules-systemjs</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17974\">#17974</a>\n[7.x backport]fix(systemjs): improve module string name support (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 1</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n<h2>v7.29.3 (2026-04-30)</h2>\n<h4>:eyeglasses: Spec Compliance</h4>\n<ul>\n<li><code>babel-parser</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17923\">#17923</a>\nSupport flow extends bound (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-helper-create-class-features-plugin</code>,\n<code>babel-plugin-proposal-decorators</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17931\">#17931</a>\nfix(decorators): replace super within all removed static elements (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-register</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17915\">#17915</a> Fix\nthread synchronization issues in <code>@babel/register</code> (<a\nhref=\"https://github.com/liuxingbaoyu\"><code>@​liuxingbaoyu</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-compat-data</code>,\n<code>babel-plugin-bugfix-safari-rest-destructuring-rhs-array</code>,\n<code>babel-preset-env</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17788\">#17788</a> Add\nbugfix plugin for Safari array rest destructuring bug (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:nail_care: Polish</h4>\n<ul>\n<li><code>babel-parser</code></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/babel/babel/commit/4fba7541180bf5f58256d8e358b544e3831ad090\"><code>4fba754</code></a>\nv7.29.7</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/04ea6b27fdac8f40c3481aec2080ac9678779509\"><code>04ea6b2</code></a>\nv7.29.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99f498a9b9fa0b900d603fbe8f6601bb3b9e42bb\"><code>99f498a</code></a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/18001\">#18001</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/feba0a3654c596bd369d1ef1231f5d56666d56dc\"><code>feba0a3</code></a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17998\">#17998</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/aa8394e454337d118ac3d40bfa3ee1a3cb3f3ed2\"><code>aa8394e</code></a>\nv7.29.0</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/ad0d03f0c92404a60ec6b1c12f15febd38e2397a\"><code>ad0d03f</code></a>\n[7.x backport] feat: Allow specifying startLine in code frame (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17739\">#17739</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/d7f400889567ae18ef9ac41b024b5120f6060e17\"><code>d7f4008</code></a>\nv7.28.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/e130225028e93e106135586f344cfa44c4aac847\"><code>e130225</code></a>\nPolish(standalone): improve message on invalid preset/plugin (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17606\">#17606</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99dcba5e71de3bd81ce14077cfa5b6df58e9b177\"><code>99dcba5</code></a>\nchore: enable some ts-eslint rules (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17592\">#17592</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/c92c4919771105140015167f25f7bacac77c90d9\"><code>c92c491</code></a>\nImprove Unicode handling in code-frame tokenizer (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17589\">#17589</a>)</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/babel/babel/commits/v7.29.7/packages/babel-core\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for <code>@​babel/core</code> since your current version.</p>\n</details>\n<br />\n\n\n[![Dependabot compatibility\nscore](https://dependabot-badges.githubapp.com/badges/compatibility_score?dependency-name=@babel/core&package-manager=npm_and_yarn&previous-version=7.23.9&new-version=7.29.7)](https://docs.github.com/en/github/managing-security-vulnerabilities/about-dependabot-security-updates#about-compatibility-scores)\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:41:35+01:00",
          "tree_id": "7d9b3beb4b7efa8b785dfdfaf77a13c5ebafb567",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/9188647ed74a2eb38233039b1b0191ddab0ba58d"
        },
        "date": 1798551836303,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 53.4016,
            "range": "± 3.09778",
            "unit": "ns",
            "extra": "100 samples\n278 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 4.76397,
            "range": "± 312.105",
            "unit": "us",
            "extra": "100 samples\n4 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c679a8149489e87a4a23303529a90c8548c4efcb",
          "message": "chore(deps): bump esbuild and tsx (#356)\n\nBumps [esbuild](https://github.com/evanw/esbuild) to 0.28.1 and updates\nancestor dependency [tsx](https://github.com/privatenumber/tsx). These\ndependencies need to be updated together.\n\nUpdates `esbuild` from 0.27.7 to 0.28.1\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/releases\">esbuild's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();</p>\n<p></code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Changelog</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/blob/main/CHANGELOG.md\">esbuild's\nchangelog</a>.</em></p>\n<blockquote>\n<h2>0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();<br />\n</code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/bb9db84c02433fbe37b3509f53f9f3e3cc48725e\"><code>bb9db84</code></a>\npublish 0.28.1 to npm</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/9ff053e53b8eeb990f59355dbea365277ac45ee2\"><code>9ff053e</code></a>\nsecurity: add integrity checks to the Deno API</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/0a9bf2135b67c7e28989a5ba19f0f000805a5ab5\"><code>0a9bf21</code></a>\nenforce non-negative size in gzip parser</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/e2a1a7132058ee067fe736eac15f695861b8654e\"><code>e2a1a71</code></a>\nsecurity: forbid <code>\\\\</code> in local dev server requests</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/83a2cbfc35809f4fd5152da59572d7bed7739d78\"><code>83a2cbf</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>:\ndon't inline <code>using</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/308ad745d824c77bc607603451b257d0f2fd9a38\"><code>308ad74</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4471\">#4471</a>:\nrenaming of nested <code>var</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/f013f5f99a015bce92ec48d49181d4ad3177b29b\"><code>f013f5f</code></a>\nfix some typos</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/aafd6e48b1088336a5f5a17e930be7e840d43d8c\"><code>aafd6e4</code></a>\nchore: fix some minor issues in comments (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4462\">#4462</a>)</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/15300c30b5e22f7cfcbed850c246d35095658386\"><code>15300c3</code></a>\nfollow up: cjs evaluation fixes</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/1bda0c31d7697c0af44b3ab39b81e599e559a395\"><code>1bda0c3</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4467\">#4467</a>:\nesm evaluation fixes</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/evanw/esbuild/compare/v0.27.7...v0.28.1\">compare\nview</a></li>\n</ul>\n</details>\n<br />\n\nUpdates `tsx` from 4.21.0 to 4.22.4\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/privatenumber/tsx/releases\">tsx's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v4.22.4</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.3...v4.22.4\">4.22.4</a>\n(2026-05-31)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\">1ce8463</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.4\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.3</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.2...v4.22.3\">4.22.3</a>\n(2026-05-19)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>decode typed loader source (<a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\">dce02fc</a>)</li>\n<li>preserve entrypoint with TypeScript preload hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\">68f72f3</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.3\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.2</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.1...v4.22.2\">4.22.2</a>\n(2026-05-18)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>preserve CJS JSON require in ESM hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\">35b700b</a>)</li>\n<li>preserve named exports from CommonJS TypeScript (<a\nhref=\"https://github.com/privatenumber/tsx/commit/11de737dae1fb9dae28db3716df5b1a7e1a6a089\">11de737</a>)</li>\n<li>support module.exports require(esm) interop (<a\nhref=\"https://github.com/privatenumber/tsx/commit/cf8f19918e4e0a0dc5ee5c52d8cc15e5e22d7c49\">cf8f199</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.2\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.1</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.0...v4.22.1\">4.22.1</a>\n(2026-05-17)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve tsconfig path aliases containing a colon (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/780\">#780</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/6979f28810829dc79ec9baf406e162a18b65ab4b\">6979f28</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.1\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\"><code>1ce8463</code></a>\nfix: resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\"><code>dce02fc</code></a>\nfix: decode typed loader source</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\"><code>68f72f3</code></a>\nfix: preserve entrypoint with TypeScript preload hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/69455cfefbfe71100a3c58d3ce7cea42445d9113\"><code>69455cf</code></a>\ntest: cover package exports for ambiguous ESM reexports</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\"><code>35b700b</code></a>\nfix: preserve CJS JSON require in ESM hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/ef807dba6832260fb4cafd78d81f5469a733966b\"><code>ef807db</code></a>\nchore: update testing dependencies</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/3917090d4f61863ea6ea16e4a9a3722a112cc3f7\"><code>3917090</code></a>\ntest: document compatibility test taxonomy</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/de8113ffa8edbcd4e05fa218324c3e8c2a4afdbe\"><code>de8113f</code></a>\nrefactor: centralize Node capability facts</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/c1f62db45ada60b24ceb3dfdf7f64173d9a15396\"><code>c1f62db</code></a>\ntest: consolidate tsconfig path edge coverage</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/4e08174ec10276ac71c9a69eb28426ad702d0c76\"><code>4e08174</code></a>\ntest: consolidate loader hook coverage</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.21.0...v4.22.4\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for tsx since your current version.</p>\n</details>\n<br />\n\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:49:48+01:00",
          "tree_id": "27ba489d0b921fc96b665b73acb20e8e85fa6a1d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c679a8149489e87a4a23303529a90c8548c4efcb"
        },
        "date": 1798552334032,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 42.8061,
            "range": "± 0.723178",
            "unit": "ns",
            "extra": "100 samples\n447 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.62711,
            "range": "± 149.441",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ffb619ef3cc67b7f01fd607a991f1888c309def",
          "message": "chore(deps): bump zod, markdown-it, brace-expansion, cross-spawn and js-yaml (#397)",
          "timestamp": "2026-12-29T15:02:29+01:00",
          "tree_id": "c0c351914e5e6dd1257d382c9484e062d028f517",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/8ffb619ef3cc67b7f01fd607a991f1888c309def"
        },
        "date": 1798553084866,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 40.898,
            "range": "± 0.859118",
            "unit": "ns",
            "extra": "100 samples\n461 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.36021,
            "range": "± 183.723",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d1a33ab636bc83327385b54237d23a68297beead",
          "message": "feat(config): add tool-options.pytest.use-commit-info (#393)\n\n### Description\n\n**What changes for users**\n\nNew opt-in option `use-commit-info` for the `pytest` tool, off by\ndefault. pytest-benchmark writes the id of the current commit and the\ntime the benchmarks ran to its JSON output. With the option on, the\naction stores:\n\n- `commit_info.id` as the benchmarked commit, so no extra step is needed\nto read it and pass it to `benchmark-commit`\n- `datetime` as the `date` of the result, instead of the time the action\nran\n\n```yaml\n- uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    tool-options: |\n      pytest:\n        use-commit-info: true\n```\n\n**Which commit is used**\n\n1. The `benchmark-commit` input, when it is set.\n2. `commit_info.id` from the pytest output, when the option is on and\nthe id is a full commit id of 40 hexadecimal characters.\n3. Otherwise no benchmarked commit is stored, as today.\n\n**Which date is used**\n\n1. `datetime` from the pytest output, when the option is on and the\nvalue is a full, valid timestamp. This also applies when\n`benchmark-commit` is set.\n2. Otherwise the time the action runs, as today.\n\nA `datetime` without a timezone is read as UTC, because older\npytest-benchmark versions write UTC without saying so.\n\n**What stays on the triggering commit**\n\nCommit comments, the job summary, chart links, and the message, time and\ncommitter in the chart tooltip. Only the id is read from `commit_info`,\nnot its commit times.\n\n**Trade-offs and risks**\n\n- **Do not enable it when the benchmarks run in a different repository\nor submodule from the code being tested.** `commit_info` then describes\nthe repository of the benchmarks, so every result gets the same commit\nuntil that repository changes. Results with the same commit are not\ncompared with each other, so comparisons and alerts silently stop. The\nREADME warns about this, and it is why the option is off by default.\n- An id that cannot be used, such as `unversioned`, `unknown` or a short\nid, is ignored without an error or a log message. An invalid\n`benchmark-commit` input still fails the run: that value was given on\npurpose, while pytest-benchmark writes these placeholders itself when it\nfinds no repository.\n- A missing or invalid `datetime` also falls back without an error or a\nlog message.\n- Results stay in the order in which they are stored. Storing an older\npytest output later gives it an earlier `date` than the result before\nit, but does not move it in the chart or change which result it is\ncompared with.\n\nCloses #227\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?claim=Prove+that+a+short+or+placeholder+commit+id+is+ignored&expires=1801138345&installation_model_id=459970&pr_number=393&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F393&variant=claim&signature=6361093010697e53188e91ff6d6fb26548e26f600c11048199d6dfd00d38d8ed\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/light.svg\"><img\nalt=\"Prove that a short or placeholder commit id is ignored\"\nsrc=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"\nwidth=\"380\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/393?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T15:16:05+01:00",
          "tree_id": "0d62db2ebaeef520ec418c0b5d653eff85b1bba8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d1a33ab636bc83327385b54237d23a68297beead"
        },
        "date": 1798553908958,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 40.3713,
            "range": "± 1.32794",
            "unit": "ns",
            "extra": "100 samples\n445 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.44954,
            "range": "± 132.763",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d99160e9d42d6cf8542c12634580f75f473f38f5",
          "message": "chore(deps): bump @actions/github to 8.0.1 (#398)\n\n## Change\n\nBumps `@actions/github` from 5.1.1 to 8.0.1. This is a **runtime**\ndependency: `scripts/prepare-release.sh` ships production `node_modules`\non the release branch, so this changes what the action runs.\n\nReplaces #345, #341 and #340.\n\n## Why 8 and not 9\n\n`@actions/github` 9.x is ESM-only. This repo compiles to CommonJS, and\n`require('@actions/github')` on 9.x fails with\n`ERR_PACKAGE_PATH_NOT_EXPORTED`. 8.0.1 still ships a CommonJS entry. It\npulls in the ESM-only `@octokit/*` v7+ packages, and Node 24 (`using:\nnode24`) loads those through `require()` without problems.\n\nThis also clears the 6 moderate `@octokit/*` ReDoS advisories, so `npm\naudit --omit=dev` now reports 0 vulnerabilities.\n\n## Jest change\n\nJest's module loader cannot `require()` ESM, so any suite that loads the\nreal `@actions/github` broke. Today that is\n`test/extractGoResult.spec.ts`: it imports `src/extract.ts`, and\n`src/extract.ts` imports `@actions/github`. The other suites mock the\nmodule.\n\n`jest.config.js` now transforms only the ESM-only packages in that\ndependency chain (`@octokit/*`, `before-after-hook`,\n`universal-user-agent`, `json-with-bigint`, `content-type`) with\n`babel-jest` and `@babel/plugin-transform-modules-commonjs`. This adds\none devDependency, on 7.x to match the `@babel/core` 7 that Jest 29\nships with. TypeScript still goes through ts-jest with full\ntype-checking. The config moves from the deprecated `globals['ts-jest']`\nto the `transform` form.\n\nWhy not the alternatives:\n- **A second ts-jest entry for `.js`:** ts-jest caches one config per\nJest config, so a second entry silently reuses the first one's options.\n- **`isolatedModules` on the single ts-jest entry:** it works, but it\nwould turn off type-checking for every spec.\n- **Moving `extractGoResult` out of `extract.ts` to avoid the import:**\nit would only fix the one spec, and the next suite that loads the real\nmodule would break the same way.\n\nTrade-off: if a future `@actions/github` release adds a new ESM-only\ntransitive package, the list needs that package added. The failure is\nloud: \"Cannot use import statement outside a module\", naming the\npackage.\n\n## Source changes\n\nNone. `src/` compiles against the 8.x types unchanged.\n\n## Runtime checks (no network, dummy token)\n\nThese were run against the built `dist`, once with the full dev tree and\nonce with a fresh `npm ci --omit=dev` copy, which mirrors what is\nreleased:\n- `getOctokit('dummy').rest.repos.getCommit`,\n`repos.createCommitComment`, `pulls.listReviews`, `pulls.createReview`\nand `pulls.updateReview` are all functions.\n- Every built module that imports `@actions/github` loads through\n`require()`. These are `extract`, `write`, `git`,\n`comment/leavePRComment`, `comment/leaveCommitComment` and\n`comment/findExistingPRReviewId`.\n- With a stubbed `request` hook, `repos.getCommit` and\n`pulls.createReview` resolve to the expected routes. This exercises the\nrequest pipeline without sending anything.\n- `node dist/src/index.js` with no inputs gets past module loading and\nfails on input validation, as expected.\n\nCI's example jobs use a real token, and they exercise the commit comment\nand PR review calls end to end.",
          "timestamp": "2026-12-29T15:33:19+01:00",
          "tree_id": "29e0eef433a0f4a110dcbe2ae7d153bb9177b2d7",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d99160e9d42d6cf8542c12634580f75f473f38f5"
        },
        "date": 1798554957672,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 42.7098,
            "range": "± 0.988239",
            "unit": "ns",
            "extra": "100 samples\n432 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.51749,
            "range": "± 167.163",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "moymoymox@gmail.com",
            "name": "Motoyuki Kimura",
            "username": "mox692"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ca7b1be96b34235866a2c9626e6d6b6279222aef",
          "message": "chore: update `gh-pages-branch` description (#313)\n\nBased on other examples in the README, this doesn't seem to be a\nrequired field.",
          "timestamp": "2026-12-29T15:41:51+01:00",
          "tree_id": "c221da3fcdd2a22ebe7702e0e918a296c3371c0e",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ca7b1be96b34235866a2c9626e6d6b6279222aef"
        },
        "date": 1798555466233,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 41.1712,
            "range": "± 1.22349",
            "unit": "ns",
            "extra": "100 samples\n443 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.65493,
            "range": "± 309.427",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "epompeii@protonmail.com",
            "name": "Everett Pompeii",
            "username": "epompeii"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd624f1228ba60e5525920052902c31eadd5483f",
          "message": "docs: add Bencher to Related actions (#237)\n\nHey `github-action-benchmark` team,\nThank you for creating and maintaining this GitHub Action! \nA couple of years ago, I needed to track performance in CI.\nUnfortunately, I was not able to use GitHub, and it needed to work\non-prem. So I had to roll my own solution. This eventually grew to be a\ntool called [Bencher](https://github.com/bencherdev/bencher).\n\nThe backend for Bencher is an open source API server with auth, so it\ncan handle a couple of things that this action cannot, like safely\nbenchmarking pull requests from forks, tracking multiple branches\nside-by-side, etc.\n\nIf you all would prefer to not merge this PR, I would totally\nunderstand. Thank you again for all the hard work.\nYou all's test files have been super helpful for building out the\nbenchmark harness adapters in Bencher.\nI have a shoutout to you all [at the bottom of this\nsection](https://bencher.dev/docs/reference/prior-art/#benchmark-tracking-tools)\nas a thank you!",
          "timestamp": "2026-12-29T15:45:07+01:00",
          "tree_id": "bfaebd47c6668bba39c348021df214484feb3256",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/fd624f1228ba60e5525920052902c31eadd5483f"
        },
        "date": 1798555649406,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 42.2494,
            "range": "± 1.02629",
            "unit": "ns",
            "extra": "100 samples\n450 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.5028,
            "range": "± 201.891",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e",
          "message": "fix: decide bigger-is-better from the result unit (#365) (#410)\n\n## Problem\n\nThe direction of the comparison was fixed per tool. JMH and Go were\nalways treated as smaller-is-better, so JMH Throughput mode (`ops/s`,\n`ops/ms`, …) and Go rate metrics (`MB/s`) were judged backwards: alerts\nfired when throughput improved and stayed silent when it dropped.\n\nThis happened in our own CI: run 50800225224 failed on the JMH example\nbecause throughput doubled (1969458551 → 4084543212 ops/s) and was\nreported as \"2.07x worse\".\n\n## Change\n\nThe direction now comes from each result's unit, for every tool. The\nlogic lives in `src/direction/`, and `getRatio` in `write.ts` calls\n`isBiggerBetter(tool, current.unit)`. `getRatio` is the only place that\nuses the direction: the alert check, the PR/commit comment ratio column\nand the job summary all go through it. The chart page does not use it.\n\nRule, applied to the unit after `canonicalizeUnit` (trimmed, lowercased,\n`µs`/`μs` → `us`):\n\n- **Rate**: `<anything>/<time>` → bigger is better. Examples: `ops/s`,\n`ops/us`, `iter/sec`, `MB/s`, `req/s`.\n- **Time**: `<time>` or `<time>/<anything>` → smaller is better.\nExamples: `ns`, `ms`, `ns/iter`, `ns/op`, `s/op`.\n- The time units are `s`, `sec`, `second(s)`, `ms`, `us`, `ns`, `min`,\n`h`.\n\n## Exceptions and fallback\n\n- `customBiggerIsBetter` and `customSmallerIsBetter` ignore the unit.\nThe user picked the direction explicitly.\n- Any other unit (`B/op`, `allocs/op`, `cycles/iter`, empty, Go's\ncombined multi-metric strings) falls back to the tool's previous\ndefault. Everything that is not a rate or a time behaves exactly as\nbefore.\n\nThe ratio uses the current result's unit. `normalizeBenchmarkResult` has\nalready converted that result to the previous unit when the two are\nconvertible, so both values share a unit. Unit normalization itself is\nunchanged.\n\n## Behaviour change users may notice\n\n- Alerts for JMH throughput benchmarks and Go rate metrics (`MB/s` etc.)\nflip to the correct direction. A drop now alerts, and an improvement no\nlonger does.\n- A `pytest` or `benchmarkjs` result with a time unit would now be\nsmaller-is-better. Their extractors emit rate units, so nothing should\nchange in practice.\n- Risk: a unit that looks like a rate but is not meant to be\nbigger-is-better would flip. The custom tools remain the escape hatch.\n\nThe README gets a short \"Which direction is worse\" subsection under\n`alert-threshold`.\n\nFixes #365. Supersedes #366 and #374. Thanks to @lixiaoyong01 (#366) and\n@Boulea7 (#374) for the reports and the first fixes, which shaped this\none.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214565&installation_model_id=459970&pr_number=410&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F410&variant=prove_it_works&signature=57d2e94724ee13a39e5dae7be75f6862ff7cf5f98d3c49e3756b19ccdf86b648\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/410?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:38:14+01:00",
          "tree_id": "90757010265f1a35474165203d6c9d0b441a369b",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e"
        },
        "date": 1798627214524,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 38.8184,
            "range": "± 0.793099",
            "unit": "ns",
            "extra": "100 samples\n438 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.11189,
            "range": "± 114.997",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "24475e853f4068f010f37c87c79dca282565ecbf",
          "message": "docs: add a contribution policy for AI-assisted pull requests (#413)\n\n## What\n\nAdds a short contribution policy in three places:\n\n- `CONTRIBUTING.md`: a \"Before you open a pull request\" section at the\ntop (link an accepted issue, you are responsible for AI-assisted code,\nno mass submissions).\n- `.github/pull_request_template.md`: a short template with a `Closes #`\nline and a checklist that restates the policy.\n- `AGENTS.md`: a first line pointing AI agents at `CONTRIBUTING.md`, so\nthe rules reach tools that only read agent instructions.\n\n## Why\n\nThe repo is getting a stream of mass-produced AI-generated PRs from\naccounts that open on the order of a hundred PRs a month across dozens\nof repos, racing to \"fix\" fresh issues. For example, #400 arrived about\n7 hours after issue #390 was opened. Maintainers currently have no\nwritten basis for closing these, and contributors have no written\nexpectation to meet.\n\nThe wording and structure follow TanStack/ai: a rule in\n`CONTRIBUTING.md`, a checklist item in the PR template, and a pointer at\nthe top of `AGENTS.md`.\n\n## Trade-offs\n\n- The policy is about responsibility, not a ban: AI tools are explicitly\nallowed as long as the author understands, tests and verifies the\nchange.\n- Requiring an accepted issue (`help wanted` label, or a maintainer's\nagreement) adds a step for drive-by contributors; unsolicited PRs may be\nclosed without review. That is the intended filter.\n- The `help wanted` label already exists in the repo. No code changes.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217828&installation_model_id=459970&pr_number=413&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F413&variant=show_it_working&signature=63fc8d5607a66a53bf9796a21635398f0e98fc5853370a9271a900a53e1abf94\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/413?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:45:41+01:00",
          "tree_id": "bc0200a81f118f81f8419cacc50d23e340f2b2a8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/24475e853f4068f010f37c87c79dca282565ecbf"
        },
        "date": 1798627677826,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 38.6613,
            "range": "± 0.902106",
            "unit": "ns",
            "extra": "100 samples\n445 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.34179,
            "range": "± 136.481",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08",
          "message": "fix: report a missing external JSON file as a notice (#193) (#412)\n\nA missing `external-data-json-path` file is now reported with\n`core.notice` instead of `core.warning`. The message says the empty\nstart is expected on the first run and points at the input if it recurs.\nThe underlying error moves to `core.debug`. Behaviour is otherwise\nunchanged: the action still starts from empty data.\n\nWhy: the file is always absent on a first run, so a warning annotation\nis noise. It is a notice and not `core.info` so that it stays visible as\nan annotation. A wrong path therefore still surfaces on later runs.\n\nTrade-off: a notice is still an annotation on the run, just a less\nalarming one.\n\nFixes #193\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217228&installation_model_id=459970&pr_number=412&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F412&variant=prove_it_works&signature=3114fd9c10221fbb41ea5fb3a6d0c6a99b0b48d92bc78cede0b25998bdf38326\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/412?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T14:15:13+01:00",
          "tree_id": "4352c7632e11036f0ad2c9aa3783dbf3c0aaf827",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08"
        },
        "date": 1798636634034,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 44.3287,
            "range": "± 0.978987",
            "unit": "ns",
            "extra": "100 samples\n404 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.37982,
            "range": "± 93.4566",
            "unit": "us",
            "extra": "100 samples\n5 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c673e062078b14f66481365bd86639e24ff0bcf7",
          "message": "docs: fix stale and wrong statements in README and action.yml (#411)\n\nCorrects statements in the README and `action.yml` that no longer match\nthe code. Fixes only: no sections are moved or added beyond one missing\ninput entry, so a later restructure can be a pure move.\n\n## Fixes\n\n**Pull request support**\n- Comment features now say that on `pull_request` events the comment\ngoes on the pull request (a PR review, `src/write.ts` →\n`leavePRComment`), and that this needs `pull-requests: write`.\n- Removed \"Support pull requests\" from Future work.\n- The \"do not run on pull requests\" advice is narrowed to what matters:\nnever push the GitHub Pages branch (`auto-push` or a manual push) from a\npull request. Caveat heading is now \"Push only from your branches\".\n\n**Inputs**\n- Added the missing `summary-always` entry.\n- `name`, `gh-pages-branch`, `benchmark-data-dir-path` are no longer\nmarked Required, in the README and in `action.yml`. They all have\ndefaults; the action reads them with `core.getInput` without `required`,\nand the runner does not enforce `required`, so behaviour does not\nchange.\n- `name` must be *unique* per benchmark suite, not \"identical\" (README\nand `action.yml`).\n- `github-token`: says when it is required (`auto-push`,\n`comment-always`, `comment-on-alert`, `gh-repository`, and events\nwithout a `head_commit`/`pull_request` payload such as `schedule`),\nmatching `src/config.ts` and `getCommit` in `src/extract.ts`.\n- `gh-repository`: `gh-token` → `github-token`, and dropped the claim\nthat the token can be omitted; `src/config.ts` rejects `gh-repository`\nwithout it.\n- `auto-push` now points to \"Charts on GitHub Pages\", not \"Commit\ncomment\".\n- `action.yml`: `tool` list adds `jmh` and `benchmarkluau` (already in\n`action-types.yml` and the code); `github-token` no longer claims a PAT\nis needed for public repositories. Both show on the Marketplace.\n\n**Examples**\n- Cache example and `minimal.yml`: the static key `${{ runner.os\n}}-benchmark` is written once and never updated, because `actions/cache`\ndoes not overwrite an existing key. Now a per-commit key with\n`restore-keys`, so each run restores the latest data and saves a new\nentry. Removed the trailing comment announcing a step that did not\nexist.\n- `actions/checkout@v7`, `actions/setup-go@v7`, `actions/cache@v6` in\nthe examples, matching the repo's workflows and the current releases.\n- Manual push uses `git push origin gh-pages:gh-pages` with the checkout\ncredentials instead of putting the token in a URL.\n- Units typo: \"iter/ns\" → \"ns/iter\".\n- Custom tool names written as `customBiggerIsBetter` /\n`customSmallerIsBetter`.\n- `@rhysd` → `@ktrz` as the example cc user.\n\n**Links**\n- Luau: link moved to `luau-lang/luau`; \"Coming soon\" and the `#` link\nreplaced by \"supported, no example yet\".\n- Catch2 setup link → `examples/catch2/README.md`; added Catch2 v2 and\nCriterion.rs, which have example READMEs (JMH has none, so no link).\n- `[BenchmarkTools.jl]` → `JuliaCI/BenchmarkTools.jl` (was\n`BaseBenchmarks.jl`).\n- Benchmark.Net workflow link → `benchmark-action`.\n\n## Not changed on purpose\n- Which tools are bigger- or smaller-is-better and the alert-direction\nwording: being rewritten in #365.\n- Screenshots hosted in `rhysd/ss`: separate PR.\n\n## Risks\n- `minimal.yml` cache keys change, so the first run after merge restores\nnothing for the minimal example. The old entry had not been updated\nsince its first save, so no real history is lost.\n- `required: false` on three inputs only changes metadata shown on the\nMarketplace and in editors.\n\nThanks to @miparnisari (#198: per-commit cache key, `@ktrz` example\nuser).\n\n**When squash-merging, keep the `Co-authored-by` trailers in the commit\nmessage.**\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214570&installation_model_id=459970&pr_number=411&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F411&variant=show_it_working&signature=8950e670b8129d44ca746a63b8d622c29b6d67db816773fcb454ab63882b41b7\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/411?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->\n\nCo-authored-by: Maria Ines Parnisari <maria.inesparnisari@okta.com>",
          "timestamp": "2026-12-30T14:52:41+01:00",
          "tree_id": "468afde8544c5401522aacd6798c237c57b60e5c",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c673e062078b14f66481365bd86639e24ff0bcf7"
        },
        "date": 1798638880220,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 38.4272,
            "range": "± 0.693706",
            "unit": "ns",
            "extra": "100 samples\n438 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.30152,
            "range": "± 245.088",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798641563912,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 37.9503,
            "range": "± 1.13662",
            "unit": "ns",
            "extra": "100 samples\n453 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.1439,
            "range": "± 123.982",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798663647716,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 39.2466,
            "range": "± 8.68466",
            "unit": "ns",
            "extra": "100 samples\n456 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.13053,
            "range": "± 100.467",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f072976f2753933d7231da24a1e01cbe4b004567",
          "message": "fix: take the pull request commit date from the checked-out commit (#327) (#343)\n\n## The bug\n\nFor `pull_request` events the action built the commit from\n`pull_request.head` and took its timestamp from\n`pr.head.repo.updated_at`. That is the time the repository's metadata\nlast changed, not the time of any commit. For a PR from a fork it can be\nmonths old, so the tooltip showed a date that had nothing to do with the\nbenchmarked code.\n\nThe `pull_request` payload carries no commit date at all: `head` has\nonly the sha, ref, user and repository. The other repository timestamps\n(`pushed_at`, `created_at`) describe the whole fork, not this PR;\n`pushed_at` changes when any branch of the fork is pushed.\n\n## The fix\n\nThe commit that was actually benchmarked is the one checked out. With\nthe default `actions/checkout` on `pull_request` that is the merge\ncommit of the PR, and with a head-ref checkout it is `pr.head.sha`\nitself. So for `pull_request` and `pull_request_target` payloads:\n\n- HEAD is `pr.head.sha`, or a merge commit with `pr.head.sha` as a\nparent → the committer date of HEAD (`git log -1 --format=%cI HEAD`).\n- Anything else → the timestamp is left undefined.\n\nUndefined rather than a guess, because the timestamp is display-only: it\nis shown in the chart tooltip and nothing sorts or compares by it. The\ntime of the run is already stored separately in each entry's `date`. A\nmade-up value (the current time, `updated_at`, `pushed_at`) would look\nauthoritative while being wrong. `Commit.timestamp` was already\noptional.\n\nThere is no GitHub API call and `github-token` is no longer used for\nthis.\n\nThe check lives in `src/commit/classifyHeadCommit.ts` and returns one of\nthree states, so the timestamp and the warning come from the same check:\n\n- `pull-request`: HEAD is the head or merge commit → date.\n- `other`: git works but HEAD is something else → no date, plus a\nwarning.\n- `unknown`: git cannot answer (not a repository, a command fails) → no\ndate, `core.debug` only.\n\n## The warning\n\nWhen HEAD is a different commit, the results are still recorded under\n`pr.head.sha`, although that is not what was benchmarked. That is worth\ntelling the user, so the action logs once:\n\n> The checked-out commit (1111111) is neither this pull request's head\ncommit (abcdef0) nor its merge commit, so the benchmark results are\nrecorded under the pull request's head commit without a commit date. See\nhttps://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date\n\nIt is a warning and not a failure: the run still produced valid results,\nand the common cause is `pull_request_target`, where checking out the\nbase branch is the safe default. The text deliberately does not tell\nusers to check out the PR head, because under `pull_request_target` that\nis the unsafe pattern.\n\n## Things worth a look\n\n- **Committer date, not author date.** A rebased or amended commit keeps\nits old author date. The committer date is when the commit took its\ncurrent form.\n- **Shallow clones.** In a depth-1 checkout, `git log --format=%P` shows\nno parents for HEAD, because the merge commit is the shallow boundary.\nThe parent check reads `git cat-file -p HEAD`, which still lists them.\n- **Tooltip.** `default_index_html.ts` now shows `<date> committed by\n@user` only when there is a date, and `committed by @user` otherwise, so\na missing date never renders as `undefined`. An `index.html` already on\na user's GitHub Pages branch is not regenerated, so existing pages show\n`undefined committed by` for such entries until the file is recreated.\n- **README.** A short caveat, \"Pull request commit date\", explains where\nthe date comes from and what the warning means. The warning links to it.\n\n@henrikingo's comment pointed to the merge-commit approach: take the\ndate from the locally checked-out merge commit of the PR.\n\nFixes #327",
          "timestamp": "2026-12-30T21:50:25+01:00",
          "tree_id": "826203a8b0b36796a6d4bcf8c112375956abc047",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/f072976f2753933d7231da24a1e01cbe4b004567"
        },
        "date": 1798664100582,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 42.5465,
            "range": "± 1.15351",
            "unit": "ns",
            "extra": "100 samples\n440 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.55539,
            "range": "± 110.209",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "110921f6f959c90e8facb7409ba551b8231c2b6e",
          "message": "ci: run the Blacksmith example jobs in parallel (#422)\n\n## What\n\nThe Blacksmith job in each example workflow no longer waits for the\nGitHub-hosted job (`needs: benchmark` removed). Its `if:` drops\n`!cancelled()`, which only existed so the job would still run after a\nfailed `needs` job, leaving `github.event_name != 'pull_request'`.\n\n## Why this is safe\n\n- The action already retries a rejected auto-push to gh-pages (fetch,\nre-apply, up to 10 attempts), so two jobs pushing at once are handled.\n- The two series write to separate `benchmark-data-dir-path` and `name`\nvalues, so they do not touch the same data.\n- No other job in these workflows depended on the chain.\n\n## Trade-offs\n\n- Concurrent pushes now exercise the retry path, so retry messages may\nshow up in the logs.\n- A push that fails all retries turns the job red.\n\n## Benefit\n\nWall time per workflow is the slower of the two jobs instead of their\nsum.\n\nThe Blacksmith jobs are skipped on `pull_request`, so the parallel push\npath only runs after merge.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801255867&installation_model_id=459970&pr_number=422&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F422&variant=prove_it_works&signature=410914da526648fbd64aef9c8d3f3a13ca5378fe4321ce297c46a8a54b185264\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/422?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T21:57:02+01:00",
          "tree_id": "a34ee416993b2efd3388aa5e5e7e6304ba46122d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/110921f6f959c90e8facb7409ba551b8231c2b6e"
        },
        "date": 1798664274172,
        "tool": "catch2",
        "benches": [
          {
            "name": "Fibonacci 10",
            "value": 38.7526,
            "range": "± 0.977918",
            "unit": "ns",
            "extra": "100 samples\n466 iterations"
          },
          {
            "name": "Fibonacci 20",
            "value": 3.6168,
            "range": "± 258.087",
            "unit": "us",
            "extra": "100 samples\n6 iterations"
          }
        ]
      }
    ],
    "Criterion.rs Benchmark (Blacksmith)": [
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b",
          "message": "ci: add a Blacksmith series to the benchmark example workflows (#392)\n\nRuns the benchmark example workflows on Blacksmith as well, stored as a\nseparate series, so run-to-run stability can be compared with the\nGitHub-hosted runners.\n\n**What runs where**\n\n- The existing jobs stay on `ubuntu-latest` with the same check names,\nseries names, data paths and alert settings.\n- Each example workflow gets a second job on\n`blacksmith-2vcpu-ubuntu-2404`, a fixed size. Unit tests, lint and the\nrest of CI are unchanged.\n- The Blacksmith jobs run on pushes to master only, never on pull\nrequests.\n\n**Separate series**\n\n- Series names get a ` (Blacksmith)` suffix, and the data goes to\n`dev/bench/blacksmith` on the same `gh-pages` branches, including the\nseparate results repository.\n- The examples that use a cache instead of `gh-pages` get their own\ncache key and path.\n- Alerts stay on the GitHub series only.\n\n**Trade-offs and risks**\n\n- **Prerequisite:** the Blacksmith GitHub app must be installed on the\n`benchmark-action` org with access to this repository. Otherwise these\njobs queue forever.\n- The Blacksmith job waits for the GitHub job, so the two do not race to\npush `gh-pages`. It still runs if the GitHub job fails, because skipping\nit after a noisy GitHub run would bias the comparison. Different\nworkflows can still collide, as they do today, and rely on the action's\npush retry.\n- Both series grow only when master moves, so it takes a number of\nmerges before the variation numbers mean much.\n- The cache-based examples use a fixed cache key, so their stored data\ndoes not grow after the first save. The stability comparison comes from\nthe `gh-pages` series.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136793&installation_model_id=459970&pr_number=392&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F392&variant=prove_it_works&signature=463e8b3a958ea0971bda236938b735819c72ba04ee40298374c18dafb9b5fc80\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/392?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T13:42:58+01:00",
          "tree_id": "1c81c6e1cb1726716c23c256c9b5cbd131ecf020",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b"
        },
        "date": 1798548422157,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 101,
            "range": "± 3",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 13377,
            "range": "± 595",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 13812,
            "range": "± 1031",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 22366,
            "range": "± 1237",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b",
          "message": "ci: add a Blacksmith series to the benchmark example workflows (#392)\n\nRuns the benchmark example workflows on Blacksmith as well, stored as a\nseparate series, so run-to-run stability can be compared with the\nGitHub-hosted runners.\n\n**What runs where**\n\n- The existing jobs stay on `ubuntu-latest` with the same check names,\nseries names, data paths and alert settings.\n- Each example workflow gets a second job on\n`blacksmith-2vcpu-ubuntu-2404`, a fixed size. Unit tests, lint and the\nrest of CI are unchanged.\n- The Blacksmith jobs run on pushes to master only, never on pull\nrequests.\n\n**Separate series**\n\n- Series names get a ` (Blacksmith)` suffix, and the data goes to\n`dev/bench/blacksmith` on the same `gh-pages` branches, including the\nseparate results repository.\n- The examples that use a cache instead of `gh-pages` get their own\ncache key and path.\n- Alerts stay on the GitHub series only.\n\n**Trade-offs and risks**\n\n- **Prerequisite:** the Blacksmith GitHub app must be installed on the\n`benchmark-action` org with access to this repository. Otherwise these\njobs queue forever.\n- The Blacksmith job waits for the GitHub job, so the two do not race to\npush `gh-pages`. It still runs if the GitHub job fails, because skipping\nit after a noisy GitHub run would bias the comparison. Different\nworkflows can still collide, as they do today, and rely on the action's\npush retry.\n- Both series grow only when master moves, so it takes a number of\nmerges before the variation numbers mean much.\n- The cache-based examples use a fixed cache key, so their stored data\ndoes not grow after the first save. The stability comparison comes from\nthe `gh-pages` series.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136793&installation_model_id=459970&pr_number=392&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F392&variant=prove_it_works&signature=463e8b3a958ea0971bda236938b735819c72ba04ee40298374c18dafb9b5fc80\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/392?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T13:42:58+01:00",
          "tree_id": "1c81c6e1cb1726716c23c256c9b5cbd131ecf020",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b"
        },
        "date": 1798548839408,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 87,
            "range": "± 7",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 11533,
            "range": "± 1442",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 11433,
            "range": "± 788",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 19125,
            "range": "± 573",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "08bae515c70f59db6213a534f030c63964540d6b",
          "message": "feat(config): add benchmark-commit input (#391)\n\n### Description\n\n**What changes for users**\n\n- New optional input `benchmark-commit`: the id of the commit that was\nbenchmarked, for when that is not the commit that triggered the\nworkflow. It works with every tool. Without it, nothing changes.\n- The id is stored in the benchmark data as `benchmarkCommit: { id }`,\nnext to `commit`.\n- The chart shows this id on the x-axis and as the tooltip title.\n- The previous result to compare with is the last one with a different\nbenchmarked commit. Results without `benchmarkCommit`, including all\nexisting data, use `commit`.\n- A value that is not 7 to 40 hexadecimal characters fails the run with\na clear error.\n\n```yaml\n- name: Read the benchmarked commit\n  id: benchmarked\n  run: echo \"commit=$(jq -r .commit_info.id output.json)\" >> \"$GITHUB_OUTPUT\"\n- name: Store benchmark result\n  uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    benchmark-commit: ${{ steps.benchmarked.outputs.commit }}\n```\n\n**Why**\n\nIn #227 the benchmarks run in a closed repository, which pushes\n`output.json` to a public one where this action runs. The action stored\nthe commit that added the file. `ref` cannot fix that: a push event\nignores it, and on `workflow_dispatch` it is looked up in the public\nrepository, where the benchmarked commit does not exist.\n\n**Decisions and trade-offs**\n\n- `commit` keeps its meaning, the triggering commit. Commit comments and\nchart links need a commit that exists in this repository.\n- An explicit input instead of reading the id from the pytest output: it\nworks for every tool, and stored ids do not change for existing pytest\nusers.\n- Comments and the job summary are unchanged, so their tables still show\nthe triggering commits. Two benchmarked commits stored from the same\ntriggering commit therefore show the same id in both columns.\n- The chart tooltip still shows the message, time and committer of the\ntriggering commit, because only the id of the benchmarked commit is\nknown.\n- Ids are compared exactly, apart from upper and lower case. A short and\na full id of the same commit count as different commits; the README says\nto always use the same length.\n\n**Worth checking**\n\n- The action never overwrites an existing `index.html`, so current users\nsee the new chart label only after deleting that file or changing their\nown version. The README explains this.\n- The condition in `addBenchmarkEntry.ts`, which decides which result\nalerts and comments compare with.\n\nPart of #227\nRelated: #93\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136488&installation_model_id=459970&pr_number=391&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F391&variant=show_it_working&signature=c73ca99637883be93c341a3a89c518ac1fa718fbbf199e56d77f4d82323706ff\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/391?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T14:01:59+01:00",
          "tree_id": "e2538bd4899a030d5b9159629d4d10a8af4f9f58",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/08bae515c70f59db6213a534f030c63964540d6b"
        },
        "date": 1798549591155,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 92,
            "range": "± 6",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 11660,
            "range": "± 715",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 12422,
            "range": "± 573",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 18769,
            "range": "± 680",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9188647ed74a2eb38233039b1b0191ddab0ba58d",
          "message": "chore(deps-dev): bump @babel/core from 7.23.9 to 7.29.7 (#369)\n\nBumps\n[@babel/core](https://github.com/babel/babel/tree/HEAD/packages/babel-core)\nfrom 7.23.9 to 7.29.7.\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/babel/babel/releases\">@​babel/core's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v7.29.7 (2026-05-25)</h2>\n<p>Re-release all packages with npm provenance attestations</p>\n<h2>v7.29.6 (2026-05-25)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18014\">#18014</a>\nCatchup source map position in preserveFormat (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18001\">#18001</a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>, <code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17998\">#17998</a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a href=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 3</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n<li>Mateusz Burzyński (<a\nhref=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n<li>Nicolò Ribaudo (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n<h2>v7.29.5 (2026-05-05)</h2>\n<h4>:house:  Internal</h4>\n<ul>\n<li><code>babel-preset-env</code>\n<ul>\n<li>Update <code>@babel/*</code> dependencies</li>\n</ul>\n</li>\n</ul>\n<h2>v7.29.4 (2026-05-05)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-plugin-transform-modules-systemjs</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17974\">#17974</a>\n[7.x backport]fix(systemjs): improve module string name support (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 1</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n<h2>v7.29.3 (2026-04-30)</h2>\n<h4>:eyeglasses: Spec Compliance</h4>\n<ul>\n<li><code>babel-parser</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17923\">#17923</a>\nSupport flow extends bound (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-helper-create-class-features-plugin</code>,\n<code>babel-plugin-proposal-decorators</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17931\">#17931</a>\nfix(decorators): replace super within all removed static elements (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-register</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17915\">#17915</a> Fix\nthread synchronization issues in <code>@babel/register</code> (<a\nhref=\"https://github.com/liuxingbaoyu\"><code>@​liuxingbaoyu</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-compat-data</code>,\n<code>babel-plugin-bugfix-safari-rest-destructuring-rhs-array</code>,\n<code>babel-preset-env</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17788\">#17788</a> Add\nbugfix plugin for Safari array rest destructuring bug (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:nail_care: Polish</h4>\n<ul>\n<li><code>babel-parser</code></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/babel/babel/commit/4fba7541180bf5f58256d8e358b544e3831ad090\"><code>4fba754</code></a>\nv7.29.7</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/04ea6b27fdac8f40c3481aec2080ac9678779509\"><code>04ea6b2</code></a>\nv7.29.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99f498a9b9fa0b900d603fbe8f6601bb3b9e42bb\"><code>99f498a</code></a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/18001\">#18001</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/feba0a3654c596bd369d1ef1231f5d56666d56dc\"><code>feba0a3</code></a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17998\">#17998</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/aa8394e454337d118ac3d40bfa3ee1a3cb3f3ed2\"><code>aa8394e</code></a>\nv7.29.0</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/ad0d03f0c92404a60ec6b1c12f15febd38e2397a\"><code>ad0d03f</code></a>\n[7.x backport] feat: Allow specifying startLine in code frame (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17739\">#17739</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/d7f400889567ae18ef9ac41b024b5120f6060e17\"><code>d7f4008</code></a>\nv7.28.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/e130225028e93e106135586f344cfa44c4aac847\"><code>e130225</code></a>\nPolish(standalone): improve message on invalid preset/plugin (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17606\">#17606</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99dcba5e71de3bd81ce14077cfa5b6df58e9b177\"><code>99dcba5</code></a>\nchore: enable some ts-eslint rules (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17592\">#17592</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/c92c4919771105140015167f25f7bacac77c90d9\"><code>c92c491</code></a>\nImprove Unicode handling in code-frame tokenizer (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17589\">#17589</a>)</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/babel/babel/commits/v7.29.7/packages/babel-core\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for <code>@​babel/core</code> since your current version.</p>\n</details>\n<br />\n\n\n[![Dependabot compatibility\nscore](https://dependabot-badges.githubapp.com/badges/compatibility_score?dependency-name=@babel/core&package-manager=npm_and_yarn&previous-version=7.23.9&new-version=7.29.7)](https://docs.github.com/en/github/managing-security-vulnerabilities/about-dependabot-security-updates#about-compatibility-scores)\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:41:35+01:00",
          "tree_id": "7d9b3beb4b7efa8b785dfdfaf77a13c5ebafb567",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/9188647ed74a2eb38233039b1b0191ddab0ba58d"
        },
        "date": 1798551968627,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 92,
            "range": "± 3",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 12135,
            "range": "± 645",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 11534,
            "range": "± 509",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 19122,
            "range": "± 802",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c679a8149489e87a4a23303529a90c8548c4efcb",
          "message": "chore(deps): bump esbuild and tsx (#356)\n\nBumps [esbuild](https://github.com/evanw/esbuild) to 0.28.1 and updates\nancestor dependency [tsx](https://github.com/privatenumber/tsx). These\ndependencies need to be updated together.\n\nUpdates `esbuild` from 0.27.7 to 0.28.1\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/releases\">esbuild's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();</p>\n<p></code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Changelog</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/blob/main/CHANGELOG.md\">esbuild's\nchangelog</a>.</em></p>\n<blockquote>\n<h2>0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();<br />\n</code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/bb9db84c02433fbe37b3509f53f9f3e3cc48725e\"><code>bb9db84</code></a>\npublish 0.28.1 to npm</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/9ff053e53b8eeb990f59355dbea365277ac45ee2\"><code>9ff053e</code></a>\nsecurity: add integrity checks to the Deno API</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/0a9bf2135b67c7e28989a5ba19f0f000805a5ab5\"><code>0a9bf21</code></a>\nenforce non-negative size in gzip parser</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/e2a1a7132058ee067fe736eac15f695861b8654e\"><code>e2a1a71</code></a>\nsecurity: forbid <code>\\\\</code> in local dev server requests</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/83a2cbfc35809f4fd5152da59572d7bed7739d78\"><code>83a2cbf</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>:\ndon't inline <code>using</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/308ad745d824c77bc607603451b257d0f2fd9a38\"><code>308ad74</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4471\">#4471</a>:\nrenaming of nested <code>var</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/f013f5f99a015bce92ec48d49181d4ad3177b29b\"><code>f013f5f</code></a>\nfix some typos</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/aafd6e48b1088336a5f5a17e930be7e840d43d8c\"><code>aafd6e4</code></a>\nchore: fix some minor issues in comments (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4462\">#4462</a>)</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/15300c30b5e22f7cfcbed850c246d35095658386\"><code>15300c3</code></a>\nfollow up: cjs evaluation fixes</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/1bda0c31d7697c0af44b3ab39b81e599e559a395\"><code>1bda0c3</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4467\">#4467</a>:\nesm evaluation fixes</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/evanw/esbuild/compare/v0.27.7...v0.28.1\">compare\nview</a></li>\n</ul>\n</details>\n<br />\n\nUpdates `tsx` from 4.21.0 to 4.22.4\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/privatenumber/tsx/releases\">tsx's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v4.22.4</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.3...v4.22.4\">4.22.4</a>\n(2026-05-31)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\">1ce8463</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.4\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.3</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.2...v4.22.3\">4.22.3</a>\n(2026-05-19)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>decode typed loader source (<a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\">dce02fc</a>)</li>\n<li>preserve entrypoint with TypeScript preload hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\">68f72f3</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.3\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.2</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.1...v4.22.2\">4.22.2</a>\n(2026-05-18)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>preserve CJS JSON require in ESM hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\">35b700b</a>)</li>\n<li>preserve named exports from CommonJS TypeScript (<a\nhref=\"https://github.com/privatenumber/tsx/commit/11de737dae1fb9dae28db3716df5b1a7e1a6a089\">11de737</a>)</li>\n<li>support module.exports require(esm) interop (<a\nhref=\"https://github.com/privatenumber/tsx/commit/cf8f19918e4e0a0dc5ee5c52d8cc15e5e22d7c49\">cf8f199</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.2\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.1</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.0...v4.22.1\">4.22.1</a>\n(2026-05-17)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve tsconfig path aliases containing a colon (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/780\">#780</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/6979f28810829dc79ec9baf406e162a18b65ab4b\">6979f28</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.1\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\"><code>1ce8463</code></a>\nfix: resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\"><code>dce02fc</code></a>\nfix: decode typed loader source</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\"><code>68f72f3</code></a>\nfix: preserve entrypoint with TypeScript preload hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/69455cfefbfe71100a3c58d3ce7cea42445d9113\"><code>69455cf</code></a>\ntest: cover package exports for ambiguous ESM reexports</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\"><code>35b700b</code></a>\nfix: preserve CJS JSON require in ESM hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/ef807dba6832260fb4cafd78d81f5469a733966b\"><code>ef807db</code></a>\nchore: update testing dependencies</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/3917090d4f61863ea6ea16e4a9a3722a112cc3f7\"><code>3917090</code></a>\ntest: document compatibility test taxonomy</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/de8113ffa8edbcd4e05fa218324c3e8c2a4afdbe\"><code>de8113f</code></a>\nrefactor: centralize Node capability facts</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/c1f62db45ada60b24ceb3dfdf7f64173d9a15396\"><code>c1f62db</code></a>\ntest: consolidate tsconfig path edge coverage</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/4e08174ec10276ac71c9a69eb28426ad702d0c76\"><code>4e08174</code></a>\ntest: consolidate loader hook coverage</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.21.0...v4.22.4\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for tsx since your current version.</p>\n</details>\n<br />\n\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:49:48+01:00",
          "tree_id": "27ba489d0b921fc96b665b73acb20e8e85fa6a1d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c679a8149489e87a4a23303529a90c8548c4efcb"
        },
        "date": 1798552459881,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 100,
            "range": "± 5",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 12269,
            "range": "± 471",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 12457,
            "range": "± 398",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 19958,
            "range": "± 1349",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ffb619ef3cc67b7f01fd607a991f1888c309def",
          "message": "chore(deps): bump zod, markdown-it, brace-expansion, cross-spawn and js-yaml (#397)",
          "timestamp": "2026-12-29T15:02:29+01:00",
          "tree_id": "c0c351914e5e6dd1257d382c9484e062d028f517",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/8ffb619ef3cc67b7f01fd607a991f1888c309def"
        },
        "date": 1798553176576,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 98,
            "range": "± 3",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 12792,
            "range": "± 700",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 12189,
            "range": "± 466",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 20505,
            "range": "± 703",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d1a33ab636bc83327385b54237d23a68297beead",
          "message": "feat(config): add tool-options.pytest.use-commit-info (#393)\n\n### Description\n\n**What changes for users**\n\nNew opt-in option `use-commit-info` for the `pytest` tool, off by\ndefault. pytest-benchmark writes the id of the current commit and the\ntime the benchmarks ran to its JSON output. With the option on, the\naction stores:\n\n- `commit_info.id` as the benchmarked commit, so no extra step is needed\nto read it and pass it to `benchmark-commit`\n- `datetime` as the `date` of the result, instead of the time the action\nran\n\n```yaml\n- uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    tool-options: |\n      pytest:\n        use-commit-info: true\n```\n\n**Which commit is used**\n\n1. The `benchmark-commit` input, when it is set.\n2. `commit_info.id` from the pytest output, when the option is on and\nthe id is a full commit id of 40 hexadecimal characters.\n3. Otherwise no benchmarked commit is stored, as today.\n\n**Which date is used**\n\n1. `datetime` from the pytest output, when the option is on and the\nvalue is a full, valid timestamp. This also applies when\n`benchmark-commit` is set.\n2. Otherwise the time the action runs, as today.\n\nA `datetime` without a timezone is read as UTC, because older\npytest-benchmark versions write UTC without saying so.\n\n**What stays on the triggering commit**\n\nCommit comments, the job summary, chart links, and the message, time and\ncommitter in the chart tooltip. Only the id is read from `commit_info`,\nnot its commit times.\n\n**Trade-offs and risks**\n\n- **Do not enable it when the benchmarks run in a different repository\nor submodule from the code being tested.** `commit_info` then describes\nthe repository of the benchmarks, so every result gets the same commit\nuntil that repository changes. Results with the same commit are not\ncompared with each other, so comparisons and alerts silently stop. The\nREADME warns about this, and it is why the option is off by default.\n- An id that cannot be used, such as `unversioned`, `unknown` or a short\nid, is ignored without an error or a log message. An invalid\n`benchmark-commit` input still fails the run: that value was given on\npurpose, while pytest-benchmark writes these placeholders itself when it\nfinds no repository.\n- A missing or invalid `datetime` also falls back without an error or a\nlog message.\n- Results stay in the order in which they are stored. Storing an older\npytest output later gives it an earlier `date` than the result before\nit, but does not move it in the chart or change which result it is\ncompared with.\n\nCloses #227\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?claim=Prove+that+a+short+or+placeholder+commit+id+is+ignored&expires=1801138345&installation_model_id=459970&pr_number=393&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F393&variant=claim&signature=6361093010697e53188e91ff6d6fb26548e26f600c11048199d6dfd00d38d8ed\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/light.svg\"><img\nalt=\"Prove that a short or placeholder commit id is ignored\"\nsrc=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"\nwidth=\"380\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/393?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T15:16:05+01:00",
          "tree_id": "0d62db2ebaeef520ec418c0b5d653eff85b1bba8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d1a33ab636bc83327385b54237d23a68297beead"
        },
        "date": 1798553998505,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 97,
            "range": "± 7",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 12096,
            "range": "± 449",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 12358,
            "range": "± 634",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 19632,
            "range": "± 1056",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d99160e9d42d6cf8542c12634580f75f473f38f5",
          "message": "chore(deps): bump @actions/github to 8.0.1 (#398)\n\n## Change\n\nBumps `@actions/github` from 5.1.1 to 8.0.1. This is a **runtime**\ndependency: `scripts/prepare-release.sh` ships production `node_modules`\non the release branch, so this changes what the action runs.\n\nReplaces #345, #341 and #340.\n\n## Why 8 and not 9\n\n`@actions/github` 9.x is ESM-only. This repo compiles to CommonJS, and\n`require('@actions/github')` on 9.x fails with\n`ERR_PACKAGE_PATH_NOT_EXPORTED`. 8.0.1 still ships a CommonJS entry. It\npulls in the ESM-only `@octokit/*` v7+ packages, and Node 24 (`using:\nnode24`) loads those through `require()` without problems.\n\nThis also clears the 6 moderate `@octokit/*` ReDoS advisories, so `npm\naudit --omit=dev` now reports 0 vulnerabilities.\n\n## Jest change\n\nJest's module loader cannot `require()` ESM, so any suite that loads the\nreal `@actions/github` broke. Today that is\n`test/extractGoResult.spec.ts`: it imports `src/extract.ts`, and\n`src/extract.ts` imports `@actions/github`. The other suites mock the\nmodule.\n\n`jest.config.js` now transforms only the ESM-only packages in that\ndependency chain (`@octokit/*`, `before-after-hook`,\n`universal-user-agent`, `json-with-bigint`, `content-type`) with\n`babel-jest` and `@babel/plugin-transform-modules-commonjs`. This adds\none devDependency, on 7.x to match the `@babel/core` 7 that Jest 29\nships with. TypeScript still goes through ts-jest with full\ntype-checking. The config moves from the deprecated `globals['ts-jest']`\nto the `transform` form.\n\nWhy not the alternatives:\n- **A second ts-jest entry for `.js`:** ts-jest caches one config per\nJest config, so a second entry silently reuses the first one's options.\n- **`isolatedModules` on the single ts-jest entry:** it works, but it\nwould turn off type-checking for every spec.\n- **Moving `extractGoResult` out of `extract.ts` to avoid the import:**\nit would only fix the one spec, and the next suite that loads the real\nmodule would break the same way.\n\nTrade-off: if a future `@actions/github` release adds a new ESM-only\ntransitive package, the list needs that package added. The failure is\nloud: \"Cannot use import statement outside a module\", naming the\npackage.\n\n## Source changes\n\nNone. `src/` compiles against the 8.x types unchanged.\n\n## Runtime checks (no network, dummy token)\n\nThese were run against the built `dist`, once with the full dev tree and\nonce with a fresh `npm ci --omit=dev` copy, which mirrors what is\nreleased:\n- `getOctokit('dummy').rest.repos.getCommit`,\n`repos.createCommitComment`, `pulls.listReviews`, `pulls.createReview`\nand `pulls.updateReview` are all functions.\n- Every built module that imports `@actions/github` loads through\n`require()`. These are `extract`, `write`, `git`,\n`comment/leavePRComment`, `comment/leaveCommitComment` and\n`comment/findExistingPRReviewId`.\n- With a stubbed `request` hook, `repos.getCommit` and\n`pulls.createReview` resolve to the expected routes. This exercises the\nrequest pipeline without sending anything.\n- `node dist/src/index.js` with no inputs gets past module loading and\nfails on input validation, as expected.\n\nCI's example jobs use a real token, and they exercise the commit comment\nand PR review calls end to end.",
          "timestamp": "2026-12-29T15:33:19+01:00",
          "tree_id": "29e0eef433a0f4a110dcbe2ae7d153bb9177b2d7",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d99160e9d42d6cf8542c12634580f75f473f38f5"
        },
        "date": 1798555071511,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 106,
            "range": "± 4",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 13835,
            "range": "± 960",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 13854,
            "range": "± 948",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 21755,
            "range": "± 2111",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "moymoymox@gmail.com",
            "name": "Motoyuki Kimura",
            "username": "mox692"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ca7b1be96b34235866a2c9626e6d6b6279222aef",
          "message": "chore: update `gh-pages-branch` description (#313)\n\nBased on other examples in the README, this doesn't seem to be a\nrequired field.",
          "timestamp": "2026-12-29T15:41:51+01:00",
          "tree_id": "c221da3fcdd2a22ebe7702e0e918a296c3371c0e",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ca7b1be96b34235866a2c9626e6d6b6279222aef"
        },
        "date": 1798555561936,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 112,
            "range": "± 10",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 15971,
            "range": "± 1532",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 14300,
            "range": "± 2227",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 2,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 28153,
            "range": "± 3146",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 2,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "epompeii@protonmail.com",
            "name": "Everett Pompeii",
            "username": "epompeii"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd624f1228ba60e5525920052902c31eadd5483f",
          "message": "docs: add Bencher to Related actions (#237)\n\nHey `github-action-benchmark` team,\nThank you for creating and maintaining this GitHub Action! \nA couple of years ago, I needed to track performance in CI.\nUnfortunately, I was not able to use GitHub, and it needed to work\non-prem. So I had to roll my own solution. This eventually grew to be a\ntool called [Bencher](https://github.com/bencherdev/bencher).\n\nThe backend for Bencher is an open source API server with auth, so it\ncan handle a couple of things that this action cannot, like safely\nbenchmarking pull requests from forks, tracking multiple branches\nside-by-side, etc.\n\nIf you all would prefer to not merge this PR, I would totally\nunderstand. Thank you again for all the hard work.\nYou all's test files have been super helpful for building out the\nbenchmark harness adapters in Bencher.\nI have a shoutout to you all [at the bottom of this\nsection](https://bencher.dev/docs/reference/prior-art/#benchmark-tracking-tools)\nas a thank you!",
          "timestamp": "2026-12-29T15:45:07+01:00",
          "tree_id": "bfaebd47c6668bba39c348021df214484feb3256",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/fd624f1228ba60e5525920052902c31eadd5483f"
        },
        "date": 1798555724378,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 93,
            "range": "± 7",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 11623,
            "range": "± 473",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 12008,
            "range": "± 556",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 19584,
            "range": "± 924",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e",
          "message": "fix: decide bigger-is-better from the result unit (#365) (#410)\n\n## Problem\n\nThe direction of the comparison was fixed per tool. JMH and Go were\nalways treated as smaller-is-better, so JMH Throughput mode (`ops/s`,\n`ops/ms`, …) and Go rate metrics (`MB/s`) were judged backwards: alerts\nfired when throughput improved and stayed silent when it dropped.\n\nThis happened in our own CI: run 50800225224 failed on the JMH example\nbecause throughput doubled (1969458551 → 4084543212 ops/s) and was\nreported as \"2.07x worse\".\n\n## Change\n\nThe direction now comes from each result's unit, for every tool. The\nlogic lives in `src/direction/`, and `getRatio` in `write.ts` calls\n`isBiggerBetter(tool, current.unit)`. `getRatio` is the only place that\nuses the direction: the alert check, the PR/commit comment ratio column\nand the job summary all go through it. The chart page does not use it.\n\nRule, applied to the unit after `canonicalizeUnit` (trimmed, lowercased,\n`µs`/`μs` → `us`):\n\n- **Rate**: `<anything>/<time>` → bigger is better. Examples: `ops/s`,\n`ops/us`, `iter/sec`, `MB/s`, `req/s`.\n- **Time**: `<time>` or `<time>/<anything>` → smaller is better.\nExamples: `ns`, `ms`, `ns/iter`, `ns/op`, `s/op`.\n- The time units are `s`, `sec`, `second(s)`, `ms`, `us`, `ns`, `min`,\n`h`.\n\n## Exceptions and fallback\n\n- `customBiggerIsBetter` and `customSmallerIsBetter` ignore the unit.\nThe user picked the direction explicitly.\n- Any other unit (`B/op`, `allocs/op`, `cycles/iter`, empty, Go's\ncombined multi-metric strings) falls back to the tool's previous\ndefault. Everything that is not a rate or a time behaves exactly as\nbefore.\n\nThe ratio uses the current result's unit. `normalizeBenchmarkResult` has\nalready converted that result to the previous unit when the two are\nconvertible, so both values share a unit. Unit normalization itself is\nunchanged.\n\n## Behaviour change users may notice\n\n- Alerts for JMH throughput benchmarks and Go rate metrics (`MB/s` etc.)\nflip to the correct direction. A drop now alerts, and an improvement no\nlonger does.\n- A `pytest` or `benchmarkjs` result with a time unit would now be\nsmaller-is-better. Their extractors emit rate units, so nothing should\nchange in practice.\n- Risk: a unit that looks like a rate but is not meant to be\nbigger-is-better would flip. The custom tools remain the escape hatch.\n\nThe README gets a short \"Which direction is worse\" subsection under\n`alert-threshold`.\n\nFixes #365. Supersedes #366 and #374. Thanks to @lixiaoyong01 (#366) and\n@Boulea7 (#374) for the reports and the first fixes, which shaped this\none.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214565&installation_model_id=459970&pr_number=410&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F410&variant=prove_it_works&signature=57d2e94724ee13a39e5dae7be75f6862ff7cf5f98d3c49e3756b19ccdf86b648\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/410?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:38:14+01:00",
          "tree_id": "90757010265f1a35474165203d6c9d0b441a369b",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e"
        },
        "date": 1798627316639,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 90,
            "range": "± 3",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 11773,
            "range": "± 555",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 11545,
            "range": "± 262",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 18481,
            "range": "± 950",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "24475e853f4068f010f37c87c79dca282565ecbf",
          "message": "docs: add a contribution policy for AI-assisted pull requests (#413)\n\n## What\n\nAdds a short contribution policy in three places:\n\n- `CONTRIBUTING.md`: a \"Before you open a pull request\" section at the\ntop (link an accepted issue, you are responsible for AI-assisted code,\nno mass submissions).\n- `.github/pull_request_template.md`: a short template with a `Closes #`\nline and a checklist that restates the policy.\n- `AGENTS.md`: a first line pointing AI agents at `CONTRIBUTING.md`, so\nthe rules reach tools that only read agent instructions.\n\n## Why\n\nThe repo is getting a stream of mass-produced AI-generated PRs from\naccounts that open on the order of a hundred PRs a month across dozens\nof repos, racing to \"fix\" fresh issues. For example, #400 arrived about\n7 hours after issue #390 was opened. Maintainers currently have no\nwritten basis for closing these, and contributors have no written\nexpectation to meet.\n\nThe wording and structure follow TanStack/ai: a rule in\n`CONTRIBUTING.md`, a checklist item in the PR template, and a pointer at\nthe top of `AGENTS.md`.\n\n## Trade-offs\n\n- The policy is about responsibility, not a ban: AI tools are explicitly\nallowed as long as the author understands, tests and verifies the\nchange.\n- Requiring an accepted issue (`help wanted` label, or a maintainer's\nagreement) adds a step for drive-by contributors; unsolicited PRs may be\nclosed without review. That is the intended filter.\n- The `help wanted` label already exists in the repo. No code changes.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217828&installation_model_id=459970&pr_number=413&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F413&variant=show_it_working&signature=63fc8d5607a66a53bf9796a21635398f0e98fc5853370a9271a900a53e1abf94\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/413?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:45:41+01:00",
          "tree_id": "bc0200a81f118f81f8419cacc50d23e340f2b2a8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/24475e853f4068f010f37c87c79dca282565ecbf"
        },
        "date": 1798627757139,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 88,
            "range": "± 2",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 11527,
            "range": "± 550",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 11447,
            "range": "± 462",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 18432,
            "range": "± 769",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08",
          "message": "fix: report a missing external JSON file as a notice (#193) (#412)\n\nA missing `external-data-json-path` file is now reported with\n`core.notice` instead of `core.warning`. The message says the empty\nstart is expected on the first run and points at the input if it recurs.\nThe underlying error moves to `core.debug`. Behaviour is otherwise\nunchanged: the action still starts from empty data.\n\nWhy: the file is always absent on a first run, so a warning annotation\nis noise. It is a notice and not `core.info` so that it stays visible as\nan annotation. A wrong path therefore still surfaces on later runs.\n\nTrade-off: a notice is still an annotation on the run, just a less\nalarming one.\n\nFixes #193\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217228&installation_model_id=459970&pr_number=412&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F412&variant=prove_it_works&signature=3114fd9c10221fbb41ea5fb3a6d0c6a99b0b48d92bc78cede0b25998bdf38326\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/412?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T14:15:13+01:00",
          "tree_id": "4352c7632e11036f0ad2c9aa3783dbf3c0aaf827",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08"
        },
        "date": 1798636750121,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 99,
            "range": "± 4",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 12417,
            "range": "± 761",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 11665,
            "range": "± 480",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 19144,
            "range": "± 823",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c673e062078b14f66481365bd86639e24ff0bcf7",
          "message": "docs: fix stale and wrong statements in README and action.yml (#411)\n\nCorrects statements in the README and `action.yml` that no longer match\nthe code. Fixes only: no sections are moved or added beyond one missing\ninput entry, so a later restructure can be a pure move.\n\n## Fixes\n\n**Pull request support**\n- Comment features now say that on `pull_request` events the comment\ngoes on the pull request (a PR review, `src/write.ts` →\n`leavePRComment`), and that this needs `pull-requests: write`.\n- Removed \"Support pull requests\" from Future work.\n- The \"do not run on pull requests\" advice is narrowed to what matters:\nnever push the GitHub Pages branch (`auto-push` or a manual push) from a\npull request. Caveat heading is now \"Push only from your branches\".\n\n**Inputs**\n- Added the missing `summary-always` entry.\n- `name`, `gh-pages-branch`, `benchmark-data-dir-path` are no longer\nmarked Required, in the README and in `action.yml`. They all have\ndefaults; the action reads them with `core.getInput` without `required`,\nand the runner does not enforce `required`, so behaviour does not\nchange.\n- `name` must be *unique* per benchmark suite, not \"identical\" (README\nand `action.yml`).\n- `github-token`: says when it is required (`auto-push`,\n`comment-always`, `comment-on-alert`, `gh-repository`, and events\nwithout a `head_commit`/`pull_request` payload such as `schedule`),\nmatching `src/config.ts` and `getCommit` in `src/extract.ts`.\n- `gh-repository`: `gh-token` → `github-token`, and dropped the claim\nthat the token can be omitted; `src/config.ts` rejects `gh-repository`\nwithout it.\n- `auto-push` now points to \"Charts on GitHub Pages\", not \"Commit\ncomment\".\n- `action.yml`: `tool` list adds `jmh` and `benchmarkluau` (already in\n`action-types.yml` and the code); `github-token` no longer claims a PAT\nis needed for public repositories. Both show on the Marketplace.\n\n**Examples**\n- Cache example and `minimal.yml`: the static key `${{ runner.os\n}}-benchmark` is written once and never updated, because `actions/cache`\ndoes not overwrite an existing key. Now a per-commit key with\n`restore-keys`, so each run restores the latest data and saves a new\nentry. Removed the trailing comment announcing a step that did not\nexist.\n- `actions/checkout@v7`, `actions/setup-go@v7`, `actions/cache@v6` in\nthe examples, matching the repo's workflows and the current releases.\n- Manual push uses `git push origin gh-pages:gh-pages` with the checkout\ncredentials instead of putting the token in a URL.\n- Units typo: \"iter/ns\" → \"ns/iter\".\n- Custom tool names written as `customBiggerIsBetter` /\n`customSmallerIsBetter`.\n- `@rhysd` → `@ktrz` as the example cc user.\n\n**Links**\n- Luau: link moved to `luau-lang/luau`; \"Coming soon\" and the `#` link\nreplaced by \"supported, no example yet\".\n- Catch2 setup link → `examples/catch2/README.md`; added Catch2 v2 and\nCriterion.rs, which have example READMEs (JMH has none, so no link).\n- `[BenchmarkTools.jl]` → `JuliaCI/BenchmarkTools.jl` (was\n`BaseBenchmarks.jl`).\n- Benchmark.Net workflow link → `benchmark-action`.\n\n## Not changed on purpose\n- Which tools are bigger- or smaller-is-better and the alert-direction\nwording: being rewritten in #365.\n- Screenshots hosted in `rhysd/ss`: separate PR.\n\n## Risks\n- `minimal.yml` cache keys change, so the first run after merge restores\nnothing for the minimal example. The old entry had not been updated\nsince its first save, so no real history is lost.\n- `required: false` on three inputs only changes metadata shown on the\nMarketplace and in editors.\n\nThanks to @miparnisari (#198: per-commit cache key, `@ktrz` example\nuser).\n\n**When squash-merging, keep the `Co-authored-by` trailers in the commit\nmessage.**\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214570&installation_model_id=459970&pr_number=411&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F411&variant=show_it_working&signature=8950e670b8129d44ca746a63b8d622c29b6d67db816773fcb454ab63882b41b7\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/411?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->\n\nCo-authored-by: Maria Ines Parnisari <maria.inesparnisari@okta.com>",
          "timestamp": "2026-12-30T14:52:41+01:00",
          "tree_id": "468afde8544c5401522aacd6798c237c57b60e5c",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c673e062078b14f66481365bd86639e24ff0bcf7"
        },
        "date": 1798638993978,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 97,
            "range": "± 3",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 12339,
            "range": "± 237",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 12477,
            "range": "± 645",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 4,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 19900,
            "range": "± 835",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798641658992,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 92,
            "range": "± 6",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 11566,
            "range": "± 431",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 12081,
            "range": "± 613",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 18781,
            "range": "± 663",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f072976f2753933d7231da24a1e01cbe4b004567",
          "message": "fix: take the pull request commit date from the checked-out commit (#327) (#343)\n\n## The bug\n\nFor `pull_request` events the action built the commit from\n`pull_request.head` and took its timestamp from\n`pr.head.repo.updated_at`. That is the time the repository's metadata\nlast changed, not the time of any commit. For a PR from a fork it can be\nmonths old, so the tooltip showed a date that had nothing to do with the\nbenchmarked code.\n\nThe `pull_request` payload carries no commit date at all: `head` has\nonly the sha, ref, user and repository. The other repository timestamps\n(`pushed_at`, `created_at`) describe the whole fork, not this PR;\n`pushed_at` changes when any branch of the fork is pushed.\n\n## The fix\n\nThe commit that was actually benchmarked is the one checked out. With\nthe default `actions/checkout` on `pull_request` that is the merge\ncommit of the PR, and with a head-ref checkout it is `pr.head.sha`\nitself. So for `pull_request` and `pull_request_target` payloads:\n\n- HEAD is `pr.head.sha`, or a merge commit with `pr.head.sha` as a\nparent → the committer date of HEAD (`git log -1 --format=%cI HEAD`).\n- Anything else → the timestamp is left undefined.\n\nUndefined rather than a guess, because the timestamp is display-only: it\nis shown in the chart tooltip and nothing sorts or compares by it. The\ntime of the run is already stored separately in each entry's `date`. A\nmade-up value (the current time, `updated_at`, `pushed_at`) would look\nauthoritative while being wrong. `Commit.timestamp` was already\noptional.\n\nThere is no GitHub API call and `github-token` is no longer used for\nthis.\n\nThe check lives in `src/commit/classifyHeadCommit.ts` and returns one of\nthree states, so the timestamp and the warning come from the same check:\n\n- `pull-request`: HEAD is the head or merge commit → date.\n- `other`: git works but HEAD is something else → no date, plus a\nwarning.\n- `unknown`: git cannot answer (not a repository, a command fails) → no\ndate, `core.debug` only.\n\n## The warning\n\nWhen HEAD is a different commit, the results are still recorded under\n`pr.head.sha`, although that is not what was benchmarked. That is worth\ntelling the user, so the action logs once:\n\n> The checked-out commit (1111111) is neither this pull request's head\ncommit (abcdef0) nor its merge commit, so the benchmark results are\nrecorded under the pull request's head commit without a commit date. See\nhttps://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date\n\nIt is a warning and not a failure: the run still produced valid results,\nand the common cause is `pull_request_target`, where checking out the\nbase branch is the safe default. The text deliberately does not tell\nusers to check out the PR head, because under `pull_request_target` that\nis the unsafe pattern.\n\n## Things worth a look\n\n- **Committer date, not author date.** A rebased or amended commit keeps\nits old author date. The committer date is when the commit took its\ncurrent form.\n- **Shallow clones.** In a depth-1 checkout, `git log --format=%P` shows\nno parents for HEAD, because the merge commit is the shallow boundary.\nThe parent check reads `git cat-file -p HEAD`, which still lists them.\n- **Tooltip.** `default_index_html.ts` now shows `<date> committed by\n@user` only when there is a date, and `committed by @user` otherwise, so\na missing date never renders as `undefined`. An `index.html` already on\na user's GitHub Pages branch is not regenerated, so existing pages show\n`undefined committed by` for such entries until the file is recreated.\n- **README.** A short caveat, \"Pull request commit date\", explains where\nthe date comes from and what the warning means. The warning links to it.\n\n@henrikingo's comment pointed to the merge-commit approach: take the\ndate from the locally checked-out merge commit of the PR.\n\nFixes #327",
          "timestamp": "2026-12-30T21:50:25+01:00",
          "tree_id": "826203a8b0b36796a6d4bcf8c112375956abc047",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/f072976f2753933d7231da24a1e01cbe4b004567"
        },
        "date": 1798664105586,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 91,
            "range": "± 3",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 11302,
            "range": "± 368",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 11727,
            "range": "± 726",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 19225,
            "range": "± 776",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "110921f6f959c90e8facb7409ba551b8231c2b6e",
          "message": "ci: run the Blacksmith example jobs in parallel (#422)\n\n## What\n\nThe Blacksmith job in each example workflow no longer waits for the\nGitHub-hosted job (`needs: benchmark` removed). Its `if:` drops\n`!cancelled()`, which only existed so the job would still run after a\nfailed `needs` job, leaving `github.event_name != 'pull_request'`.\n\n## Why this is safe\n\n- The action already retries a rejected auto-push to gh-pages (fetch,\nre-apply, up to 10 attempts), so two jobs pushing at once are handled.\n- The two series write to separate `benchmark-data-dir-path` and `name`\nvalues, so they do not touch the same data.\n- No other job in these workflows depended on the chain.\n\n## Trade-offs\n\n- Concurrent pushes now exercise the retry path, so retry messages may\nshow up in the logs.\n- A push that fails all retries turns the job red.\n\n## Benefit\n\nWall time per workflow is the slower of the two jobs instead of their\nsum.\n\nThe Blacksmith jobs are skipped on `pull_request`, so the parallel push\npath only runs after merge.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801255867&installation_model_id=459970&pr_number=422&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F422&variant=prove_it_works&signature=410914da526648fbd64aef9c8d3f3a13ca5378fe4321ce297c46a8a54b185264\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/422?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T21:57:02+01:00",
          "tree_id": "a34ee416993b2efd3388aa5e5e7e6304ba46122d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/110921f6f959c90e8facb7409ba551b8231c2b6e"
        },
        "date": 1798664336073,
        "tool": "cargo",
        "benches": [
          {
            "name": "BenchFib10",
            "value": 103,
            "range": "± 2",
            "unit": "ns/iter"
          },
          {
            "name": "BenchFib20",
            "value": 12815,
            "range": "± 373",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/20",
            "value": 13020,
            "range": "± 876",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/20",
            "value": 1,
            "range": "± 0",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Recursive/21",
            "value": 20450,
            "range": "± 669",
            "unit": "ns/iter"
          },
          {
            "name": "Fibonacci/Iterative/21",
            "value": 2,
            "range": "± 0",
            "unit": "ns/iter"
          }
        ]
      }
    ],
    "Julia benchmark result (Blacksmith)": [
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b",
          "message": "ci: add a Blacksmith series to the benchmark example workflows (#392)\n\nRuns the benchmark example workflows on Blacksmith as well, stored as a\nseparate series, so run-to-run stability can be compared with the\nGitHub-hosted runners.\n\n**What runs where**\n\n- The existing jobs stay on `ubuntu-latest` with the same check names,\nseries names, data paths and alert settings.\n- Each example workflow gets a second job on\n`blacksmith-2vcpu-ubuntu-2404`, a fixed size. Unit tests, lint and the\nrest of CI are unchanged.\n- The Blacksmith jobs run on pushes to master only, never on pull\nrequests.\n\n**Separate series**\n\n- Series names get a ` (Blacksmith)` suffix, and the data goes to\n`dev/bench/blacksmith` on the same `gh-pages` branches, including the\nseparate results repository.\n- The examples that use a cache instead of `gh-pages` get their own\ncache key and path.\n- Alerts stay on the GitHub series only.\n\n**Trade-offs and risks**\n\n- **Prerequisite:** the Blacksmith GitHub app must be installed on the\n`benchmark-action` org with access to this repository. Otherwise these\njobs queue forever.\n- The Blacksmith job waits for the GitHub job, so the two do not race to\npush `gh-pages`. It still runs if the GitHub job fails, because skipping\nit after a noisy GitHub run would bias the comparison. Different\nworkflows can still collide, as they do today, and rely on the action's\npush retry.\n- Both series grow only when master moves, so it takes a number of\nmerges before the variation numbers mean much.\n- The cache-based examples use a fixed cache key, so their stored data\ndoes not grow after the first save. The stability comparison comes from\nthe `gh-pages` series.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136793&installation_model_id=459970&pr_number=392&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F392&variant=prove_it_works&signature=463e8b3a958ea0971bda236938b735819c72ba04ee40298374c18dafb9b5fc80\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/392?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T13:42:58+01:00",
          "tree_id": "1c81c6e1cb1726716c23c256c9b5cbd131ecf020",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/a44a1a3e9b46e8ab60ae0b693a562d273aaf0a0b"
        },
        "date": 1798548586037,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 179.45281782437746,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":763,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 21691,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "08bae515c70f59db6213a534f030c63964540d6b",
          "message": "feat(config): add benchmark-commit input (#391)\n\n### Description\n\n**What changes for users**\n\n- New optional input `benchmark-commit`: the id of the commit that was\nbenchmarked, for when that is not the commit that triggered the\nworkflow. It works with every tool. Without it, nothing changes.\n- The id is stored in the benchmark data as `benchmarkCommit: { id }`,\nnext to `commit`.\n- The chart shows this id on the x-axis and as the tooltip title.\n- The previous result to compare with is the last one with a different\nbenchmarked commit. Results without `benchmarkCommit`, including all\nexisting data, use `commit`.\n- A value that is not 7 to 40 hexadecimal characters fails the run with\na clear error.\n\n```yaml\n- name: Read the benchmarked commit\n  id: benchmarked\n  run: echo \"commit=$(jq -r .commit_info.id output.json)\" >> \"$GITHUB_OUTPUT\"\n- name: Store benchmark result\n  uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    benchmark-commit: ${{ steps.benchmarked.outputs.commit }}\n```\n\n**Why**\n\nIn #227 the benchmarks run in a closed repository, which pushes\n`output.json` to a public one where this action runs. The action stored\nthe commit that added the file. `ref` cannot fix that: a push event\nignores it, and on `workflow_dispatch` it is looked up in the public\nrepository, where the benchmarked commit does not exist.\n\n**Decisions and trade-offs**\n\n- `commit` keeps its meaning, the triggering commit. Commit comments and\nchart links need a commit that exists in this repository.\n- An explicit input instead of reading the id from the pytest output: it\nworks for every tool, and stored ids do not change for existing pytest\nusers.\n- Comments and the job summary are unchanged, so their tables still show\nthe triggering commits. Two benchmarked commits stored from the same\ntriggering commit therefore show the same id in both columns.\n- The chart tooltip still shows the message, time and committer of the\ntriggering commit, because only the id of the benchmarked commit is\nknown.\n- Ids are compared exactly, apart from upper and lower case. A short and\na full id of the same commit count as different commits; the README says\nto always use the same length.\n\n**Worth checking**\n\n- The action never overwrites an existing `index.html`, so current users\nsee the new chart label only after deleting that file or changing their\nown version. The README explains this.\n- The condition in `addBenchmarkEntry.ts`, which decides which result\nalerts and comments compare with.\n\nPart of #227\nRelated: #93\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801136488&installation_model_id=459970&pr_number=391&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F391&variant=show_it_working&signature=c73ca99637883be93c341a3a89c518ac1fa718fbbf199e56d77f4d82323706ff\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/391?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T14:01:59+01:00",
          "tree_id": "e2538bd4899a030d5b9159629d4d10a8af4f9f58",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/08bae515c70f59db6213a534f030c63964540d6b"
        },
        "date": 1798549727860,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 182.088,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":750,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 21751,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9188647ed74a2eb38233039b1b0191ddab0ba58d",
          "message": "chore(deps-dev): bump @babel/core from 7.23.9 to 7.29.7 (#369)\n\nBumps\n[@babel/core](https://github.com/babel/babel/tree/HEAD/packages/babel-core)\nfrom 7.23.9 to 7.29.7.\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/babel/babel/releases\">@​babel/core's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v7.29.7 (2026-05-25)</h2>\n<p>Re-release all packages with npm provenance attestations</p>\n<h2>v7.29.6 (2026-05-25)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18014\">#18014</a>\nCatchup source map position in preserveFormat (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/18001\">#18001</a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-core</code>, <code>babel-generator</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17998\">#17998</a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a href=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 3</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n<li>Mateusz Burzyński (<a\nhref=\"https://github.com/Andarist\"><code>@​Andarist</code></a>)</li>\n<li>Nicolò Ribaudo (<a\nhref=\"https://github.com/nicolo-ribaudo\"><code>@​nicolo-ribaudo</code></a>)</li>\n</ul>\n<h2>v7.29.5 (2026-05-05)</h2>\n<h4>:house:  Internal</h4>\n<ul>\n<li><code>babel-preset-env</code>\n<ul>\n<li>Update <code>@babel/*</code> dependencies</li>\n</ul>\n</li>\n</ul>\n<h2>v7.29.4 (2026-05-05)</h2>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-plugin-transform-modules-systemjs</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17974\">#17974</a>\n[7.x backport]fix(systemjs): improve module string name support (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>Committers: 1</h4>\n<ul>\n<li>Huáng Jùnliàng (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n<h2>v7.29.3 (2026-04-30)</h2>\n<h4>:eyeglasses: Spec Compliance</h4>\n<ul>\n<li><code>babel-parser</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17923\">#17923</a>\nSupport flow extends bound (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:bug: Bug Fix</h4>\n<ul>\n<li><code>babel-helper-create-class-features-plugin</code>,\n<code>babel-plugin-proposal-decorators</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17931\">#17931</a>\nfix(decorators): replace super within all removed static elements (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-register</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17915\">#17915</a> Fix\nthread synchronization issues in <code>@babel/register</code> (<a\nhref=\"https://github.com/liuxingbaoyu\"><code>@​liuxingbaoyu</code></a>)</li>\n</ul>\n</li>\n<li><code>babel-compat-data</code>,\n<code>babel-plugin-bugfix-safari-rest-destructuring-rhs-array</code>,\n<code>babel-preset-env</code>\n<ul>\n<li><a\nhref=\"https://redirect.github.com/babel/babel/pull/17788\">#17788</a> Add\nbugfix plugin for Safari array rest destructuring bug (<a\nhref=\"https://github.com/JLHwung\"><code>@​JLHwung</code></a>)</li>\n</ul>\n</li>\n</ul>\n<h4>:nail_care: Polish</h4>\n<ul>\n<li><code>babel-parser</code></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/babel/babel/commit/4fba7541180bf5f58256d8e358b544e3831ad090\"><code>4fba754</code></a>\nv7.29.7</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/04ea6b27fdac8f40c3481aec2080ac9678779509\"><code>04ea6b2</code></a>\nv7.29.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99f498a9b9fa0b900d603fbe8f6601bb3b9e42bb\"><code>99f498a</code></a>\n[7.x packport]Improve input source map handling (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/18001\">#18001</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/feba0a3654c596bd369d1ef1231f5d56666d56dc\"><code>feba0a3</code></a>\nPreserve original identifier names from input sourcemaps (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17992\">#17992</a>)\n(<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17998\">#17998</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/aa8394e454337d118ac3d40bfa3ee1a3cb3f3ed2\"><code>aa8394e</code></a>\nv7.29.0</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/ad0d03f0c92404a60ec6b1c12f15febd38e2397a\"><code>ad0d03f</code></a>\n[7.x backport] feat: Allow specifying startLine in code frame (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17739\">#17739</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/d7f400889567ae18ef9ac41b024b5120f6060e17\"><code>d7f4008</code></a>\nv7.28.6</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/e130225028e93e106135586f344cfa44c4aac847\"><code>e130225</code></a>\nPolish(standalone): improve message on invalid preset/plugin (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17606\">#17606</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/99dcba5e71de3bd81ce14077cfa5b6df58e9b177\"><code>99dcba5</code></a>\nchore: enable some ts-eslint rules (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17592\">#17592</a>)</li>\n<li><a\nhref=\"https://github.com/babel/babel/commit/c92c4919771105140015167f25f7bacac77c90d9\"><code>c92c491</code></a>\nImprove Unicode handling in code-frame tokenizer (<a\nhref=\"https://github.com/babel/babel/tree/HEAD/packages/babel-core/issues/17589\">#17589</a>)</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/babel/babel/commits/v7.29.7/packages/babel-core\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for <code>@​babel/core</code> since your current version.</p>\n</details>\n<br />\n\n\n[![Dependabot compatibility\nscore](https://dependabot-badges.githubapp.com/badges/compatibility_score?dependency-name=@babel/core&package-manager=npm_and_yarn&previous-version=7.23.9&new-version=7.29.7)](https://docs.github.com/en/github/managing-security-vulnerabilities/about-dependabot-security-updates#about-compatibility-scores)\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:41:35+01:00",
          "tree_id": "7d9b3beb4b7efa8b785dfdfaf77a13c5ebafb567",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/9188647ed74a2eb38233039b1b0191ddab0ba58d"
        },
        "date": 1798552077363,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 180.57692307692307,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":676,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 21720,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c679a8149489e87a4a23303529a90c8548c4efcb",
          "message": "chore(deps): bump esbuild and tsx (#356)\n\nBumps [esbuild](https://github.com/evanw/esbuild) to 0.28.1 and updates\nancestor dependency [tsx](https://github.com/privatenumber/tsx). These\ndependencies need to be updated together.\n\nUpdates `esbuild` from 0.27.7 to 0.28.1\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/releases\">esbuild's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();</p>\n<p></code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Changelog</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/evanw/esbuild/blob/main/CHANGELOG.md\">esbuild's\nchangelog</a>.</em></p>\n<blockquote>\n<h2>0.28.1</h2>\n<ul>\n<li>\n<p>Disallow <code>\\</code> in local development server HTTP requests (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr\">GHSA-g7r4-m6w7-qqqr</a>)</p>\n<p>This release fixes a security issue where HTTP requests to esbuild's\nlocal development server could traverse outside of the serve directory\non Windows using a <code>\\</code> backslash character. It happened due\nto the use of Go's <code>path.Clean()</code> function, which only\nhandles Unix-style <code>/</code> characters. HTTP requests with paths\ncontaining <code>\\</code> are no longer allowed.</p>\n<p>Thanks to <a\nhref=\"https://github.com/dellalibera\"><code>@​dellalibera</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Add integrity checks to the Deno API (<a\nhref=\"https://github.com/evanw/esbuild/security/advisories/GHSA-gv7w-rqvm-qjhr\">GHSA-gv7w-rqvm-qjhr</a>)</p>\n<p>The previous release of esbuild added integrity checks to esbuild's\nnpm install script. This release also adds integrity checks to esbuild's\nDeno install script. Now esbuild's Deno API will also fail with an error\nif the downloaded esbuild binary contains something other than the\nexpected content.</p>\n<p>Note that esbuild's Deno API installs from\n<code>registry.npmjs.org</code> by default, but allows the\n<code>NPM_CONFIG_REGISTRY</code> environment variable to override this\nwith a custom package registry. This change means that the esbuild\nexecutable served by <code>NPM_CONFIG_REGISTRY</code> must now match the\nexpected content.</p>\n<p>Thanks to <a\nhref=\"https://github.com/sondt99\"><code>@​sondt99</code></a> for\nreporting this issue.</p>\n</li>\n<li>\n<p>Avoid inlining <code>using</code> and <code>await using</code>\ndeclarations (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>)</p>\n<p>Previously esbuild's minifier sometimes incorrectly inlined\n<code>using</code> and <code>await using</code> declarations into\nsubsequent uses of that declaration, which then fails to dispose of the\nresource correctly. This bug happened because inlining was done for\n<code>let</code> and <code>const</code> declarations by avoiding doing\nit for <code>var</code> declarations, which no longer worked when more\ndeclaration types were added. Here's an example:</p>\n<pre lang=\"js\"><code>// Original code\n{\n  using x = new Resource()\n  x.activate()\n}\n<p>// Old output (with --minify)<br />\nnew Resource().activate();</p>\n<p>// New output (with --minify)<br />\n{using e=new Resource;e.activate()}<br />\n</code></pre></p>\n</li>\n<li>\n<p>Fix module evaluation when an error is thrown (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\n<a\nhref=\"https://redirect.github.com/evanw/esbuild/pull/4467\">#4467</a>)</p>\n<p>If an error is thrown during module evaluation, esbuild previously\ndidn't preserve the state of the module for subsequent module\nreferences. This was observable if <code>import()</code> or\n<code>require()</code> is used to import a module multiple times. The\nthrown error is supposed to be thrown by every call to\n<code>import()</code> or <code>require()</code>, not just the first.\nWith this release, esbuild will now throw the same error every time you\ncall <code>import()</code> or <code>require()</code> on a module that\nthrows during its evaluation.</p>\n</li>\n<li>\n<p>Fix some edge cases around the <code>new</code> operator (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4477\">#4477</a>)</p>\n<p>Previously esbuild incorrectly printed certain edge cases involving\ncomplex expressions inside the target of a <code>new</code> expression\n(specifically an optional chain and/or a tagged template literal). The\ngenerated code for the <code>new</code> target was not correctly wrapped\nwith parentheses, and either contained a syntax error or had different\nsemantics. These edge cases have been fixed so that they now correctly\nwrap the <code>new</code> target in parentheses. Here is an example of\nsome affected code:</p>\n<pre lang=\"js\"><code>// Original code\nnew (foo()`bar`)()\nnew (foo()?.bar)()\n<p>// Old output<br />\nnew foo()<code>bar</code>();<br />\nnew (foo())?.bar();<br />\n</code></pre></p>\n</li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/bb9db84c02433fbe37b3509f53f9f3e3cc48725e\"><code>bb9db84</code></a>\npublish 0.28.1 to npm</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/9ff053e53b8eeb990f59355dbea365277ac45ee2\"><code>9ff053e</code></a>\nsecurity: add integrity checks to the Deno API</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/0a9bf2135b67c7e28989a5ba19f0f000805a5ab5\"><code>0a9bf21</code></a>\nenforce non-negative size in gzip parser</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/e2a1a7132058ee067fe736eac15f695861b8654e\"><code>e2a1a71</code></a>\nsecurity: forbid <code>\\\\</code> in local dev server requests</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/83a2cbfc35809f4fd5152da59572d7bed7739d78\"><code>83a2cbf</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4482\">#4482</a>:\ndon't inline <code>using</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/308ad745d824c77bc607603451b257d0f2fd9a38\"><code>308ad74</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4471\">#4471</a>:\nrenaming of nested <code>var</code> declarations</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/f013f5f99a015bce92ec48d49181d4ad3177b29b\"><code>f013f5f</code></a>\nfix some typos</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/aafd6e48b1088336a5f5a17e930be7e840d43d8c\"><code>aafd6e4</code></a>\nchore: fix some minor issues in comments (<a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4462\">#4462</a>)</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/15300c30b5e22f7cfcbed850c246d35095658386\"><code>15300c3</code></a>\nfollow up: cjs evaluation fixes</li>\n<li><a\nhref=\"https://github.com/evanw/esbuild/commit/1bda0c31d7697c0af44b3ab39b81e599e559a395\"><code>1bda0c3</code></a>\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4461\">#4461</a>,\nfix <a\nhref=\"https://redirect.github.com/evanw/esbuild/issues/4467\">#4467</a>:\nesm evaluation fixes</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/evanw/esbuild/compare/v0.27.7...v0.28.1\">compare\nview</a></li>\n</ul>\n</details>\n<br />\n\nUpdates `tsx` from 4.21.0 to 4.22.4\n<details>\n<summary>Release notes</summary>\n<p><em>Sourced from <a\nhref=\"https://github.com/privatenumber/tsx/releases\">tsx's\nreleases</a>.</em></p>\n<blockquote>\n<h2>v4.22.4</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.3...v4.22.4\">4.22.4</a>\n(2026-05-31)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\">1ce8463</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.4\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.3</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.2...v4.22.3\">4.22.3</a>\n(2026-05-19)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>decode typed loader source (<a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\">dce02fc</a>)</li>\n<li>preserve entrypoint with TypeScript preload hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\">68f72f3</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.3\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.2</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.1...v4.22.2\">4.22.2</a>\n(2026-05-18)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>preserve CJS JSON require in ESM hooks (<a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\">35b700b</a>)</li>\n<li>preserve named exports from CommonJS TypeScript (<a\nhref=\"https://github.com/privatenumber/tsx/commit/11de737dae1fb9dae28db3716df5b1a7e1a6a089\">11de737</a>)</li>\n<li>support module.exports require(esm) interop (<a\nhref=\"https://github.com/privatenumber/tsx/commit/cf8f19918e4e0a0dc5ee5c52d8cc15e5e22d7c49\">cf8f199</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.2\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<h2>v4.22.1</h2>\n<h2><a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.22.0...v4.22.1\">4.22.1</a>\n(2026-05-17)</h2>\n<h3>Bug Fixes</h3>\n<ul>\n<li>resolve tsconfig path aliases containing a colon (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/780\">#780</a>)\n(<a\nhref=\"https://github.com/privatenumber/tsx/commit/6979f28810829dc79ec9baf406e162a18b65ab4b\">6979f28</a>)</li>\n</ul>\n<hr />\n<p>This release is also available on:</p>\n<ul>\n<li><a href=\"https://www.npmjs.com/package/tsx/v/4.22.1\"><code>npm\npackage (@​latest dist-tag)</code></a></li>\n</ul>\n<!-- raw HTML omitted -->\n</blockquote>\n<p>... (truncated)</p>\n</details>\n<details>\n<summary>Commits</summary>\n<ul>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/1ce846335b7c445a3328c7d27f06424949356d97\"><code>1ce8463</code></a>\nfix: resolve CommonJS directory requires inside dependencies (<a\nhref=\"https://redirect.github.com/privatenumber/tsx/issues/803\">#803</a>)</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/dce02fc3b8b64a58d24560714902b16f89332f1f\"><code>dce02fc</code></a>\nfix: decode typed loader source</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/68f72f3304d8c3ff7048bde8571af9c163fcefa2\"><code>68f72f3</code></a>\nfix: preserve entrypoint with TypeScript preload hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/69455cfefbfe71100a3c58d3ce7cea42445d9113\"><code>69455cf</code></a>\ntest: cover package exports for ambiguous ESM reexports</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/35b700bd8620696df03827068af29dcd0d091a60\"><code>35b700b</code></a>\nfix: preserve CJS JSON require in ESM hooks</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/ef807dba6832260fb4cafd78d81f5469a733966b\"><code>ef807db</code></a>\nchore: update testing dependencies</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/3917090d4f61863ea6ea16e4a9a3722a112cc3f7\"><code>3917090</code></a>\ntest: document compatibility test taxonomy</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/de8113ffa8edbcd4e05fa218324c3e8c2a4afdbe\"><code>de8113f</code></a>\nrefactor: centralize Node capability facts</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/c1f62db45ada60b24ceb3dfdf7f64173d9a15396\"><code>c1f62db</code></a>\ntest: consolidate tsconfig path edge coverage</li>\n<li><a\nhref=\"https://github.com/privatenumber/tsx/commit/4e08174ec10276ac71c9a69eb28426ad702d0c76\"><code>4e08174</code></a>\ntest: consolidate loader hook coverage</li>\n<li>Additional commits viewable in <a\nhref=\"https://github.com/privatenumber/tsx/compare/v4.21.0...v4.22.4\">compare\nview</a></li>\n</ul>\n</details>\n<details>\n<summary>Maintainer changes</summary>\n<p>This version was pushed to npm by <a\nhref=\"https://www.npmjs.com/~GitHub%20Actions\">GitHub Actions</a>, a new\nreleaser for tsx since your current version.</p>\n</details>\n<br />\n\n\nDependabot will resolve any conflicts with this PR as long as you don't\nalter it yourself. You can also trigger a rebase manually by commenting\n`@dependabot rebase`.\n\n[//]: # (dependabot-automerge-start)\n[//]: # (dependabot-automerge-end)\n\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n<br />\n\nYou can trigger Dependabot actions by commenting on this PR:\n- `@dependabot rebase` will rebase this PR\n- `@dependabot recreate` will recreate this PR, overwriting any edits\nthat have been made to it\n- `@dependabot show <dependency name> ignore conditions` will show all\nof the ignore conditions of the specified dependency\n- `@dependabot ignore this major version` will close this PR and stop\nDependabot creating any more for this major version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this minor version` will close this PR and stop\nDependabot creating any more for this minor version (unless you reopen\nthe PR or upgrade to it yourself)\n- `@dependabot ignore this dependency` will close this PR and stop\nDependabot creating any more for this dependency (unless you reopen the\nPR or upgrade to it yourself)\nYou can disable automated security fix PRs for this repo from the\n[Security Alerts\npage](https://github.com/benchmark-action/github-action-benchmark/network/alerts).\n\n</details>\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-29T14:49:48+01:00",
          "tree_id": "27ba489d0b921fc96b665b73acb20e8e85fa6a1d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c679a8149489e87a4a23303529a90c8548c4efcb"
        },
        "date": 1798552423747,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 182.57553956834533,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":695,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 21550,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ffb619ef3cc67b7f01fd607a991f1888c309def",
          "message": "chore(deps): bump zod, markdown-it, brace-expansion, cross-spawn and js-yaml (#397)",
          "timestamp": "2026-12-29T15:02:29+01:00",
          "tree_id": "c0c351914e5e6dd1257d382c9484e062d028f517",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/8ffb619ef3cc67b7f01fd607a991f1888c309def"
        },
        "date": 1798553207315,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 178.9798561151079,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":695,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 21430,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d1a33ab636bc83327385b54237d23a68297beead",
          "message": "feat(config): add tool-options.pytest.use-commit-info (#393)\n\n### Description\n\n**What changes for users**\n\nNew opt-in option `use-commit-info` for the `pytest` tool, off by\ndefault. pytest-benchmark writes the id of the current commit and the\ntime the benchmarks ran to its JSON output. With the option on, the\naction stores:\n\n- `commit_info.id` as the benchmarked commit, so no extra step is needed\nto read it and pass it to `benchmark-commit`\n- `datetime` as the `date` of the result, instead of the time the action\nran\n\n```yaml\n- uses: benchmark-action/github-action-benchmark@v1\n  with:\n    tool: 'pytest'\n    output-file-path: output.json\n    tool-options: |\n      pytest:\n        use-commit-info: true\n```\n\n**Which commit is used**\n\n1. The `benchmark-commit` input, when it is set.\n2. `commit_info.id` from the pytest output, when the option is on and\nthe id is a full commit id of 40 hexadecimal characters.\n3. Otherwise no benchmarked commit is stored, as today.\n\n**Which date is used**\n\n1. `datetime` from the pytest output, when the option is on and the\nvalue is a full, valid timestamp. This also applies when\n`benchmark-commit` is set.\n2. Otherwise the time the action runs, as today.\n\nA `datetime` without a timezone is read as UTC, because older\npytest-benchmark versions write UTC without saying so.\n\n**What stays on the triggering commit**\n\nCommit comments, the job summary, chart links, and the message, time and\ncommitter in the chart tooltip. Only the id is read from `commit_info`,\nnot its commit times.\n\n**Trade-offs and risks**\n\n- **Do not enable it when the benchmarks run in a different repository\nor submodule from the code being tested.** `commit_info` then describes\nthe repository of the benchmarks, so every result gets the same commit\nuntil that repository changes. Results with the same commit are not\ncompared with each other, so comparisons and alerts silently stop. The\nREADME warns about this, and it is why the option is off by default.\n- An id that cannot be used, such as `unversioned`, `unknown` or a short\nid, is ignored without an error or a log message. An invalid\n`benchmark-commit` input still fails the run: that value was given on\npurpose, while pytest-benchmark writes these placeholders itself when it\nfinds no repository.\n- A missing or invalid `datetime` also falls back without an error or a\nlog message.\n- Results stay in the order in which they are stored. Storing an older\npytest output later gives it an earlier `date` than the result before\nit, but does not move it in the chart or change which result it is\ncompared with.\n\nCloses #227\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?claim=Prove+that+a+short+or+placeholder+commit+id+is+ignored&expires=1801138345&installation_model_id=459970&pr_number=393&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F393&variant=claim&signature=6361093010697e53188e91ff6d6fb26548e26f600c11048199d6dfd00d38d8ed\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/light.svg\"><img\nalt=\"Prove that a short or placeholder commit id is ignored\"\nsrc=\"https://backend.blacksmith.sh/api/proof-footer-claim/WyJQcm92ZSB0aGF0IGEgc2hvcnQgb3IgcGxhY2Vob2xkZXIgY29tbWl0IGlkIGlzIGlnbm9yZWQiLCJhIHNob3J0IG9yIHBsYWNlaG9sZGVyIGNvbW1pdCBpZCJd.0a4c883b5298ef6329d37f39932c7313/dark.svg\"\nwidth=\"380\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/393?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-29T15:16:05+01:00",
          "tree_id": "0d62db2ebaeef520ec418c0b5d653eff85b1bba8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d1a33ab636bc83327385b54237d23a68297beead"
        },
        "date": 1798554131336,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 172.92490118577075,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":759,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 20930,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d99160e9d42d6cf8542c12634580f75f473f38f5",
          "message": "chore(deps): bump @actions/github to 8.0.1 (#398)\n\n## Change\n\nBumps `@actions/github` from 5.1.1 to 8.0.1. This is a **runtime**\ndependency: `scripts/prepare-release.sh` ships production `node_modules`\non the release branch, so this changes what the action runs.\n\nReplaces #345, #341 and #340.\n\n## Why 8 and not 9\n\n`@actions/github` 9.x is ESM-only. This repo compiles to CommonJS, and\n`require('@actions/github')` on 9.x fails with\n`ERR_PACKAGE_PATH_NOT_EXPORTED`. 8.0.1 still ships a CommonJS entry. It\npulls in the ESM-only `@octokit/*` v7+ packages, and Node 24 (`using:\nnode24`) loads those through `require()` without problems.\n\nThis also clears the 6 moderate `@octokit/*` ReDoS advisories, so `npm\naudit --omit=dev` now reports 0 vulnerabilities.\n\n## Jest change\n\nJest's module loader cannot `require()` ESM, so any suite that loads the\nreal `@actions/github` broke. Today that is\n`test/extractGoResult.spec.ts`: it imports `src/extract.ts`, and\n`src/extract.ts` imports `@actions/github`. The other suites mock the\nmodule.\n\n`jest.config.js` now transforms only the ESM-only packages in that\ndependency chain (`@octokit/*`, `before-after-hook`,\n`universal-user-agent`, `json-with-bigint`, `content-type`) with\n`babel-jest` and `@babel/plugin-transform-modules-commonjs`. This adds\none devDependency, on 7.x to match the `@babel/core` 7 that Jest 29\nships with. TypeScript still goes through ts-jest with full\ntype-checking. The config moves from the deprecated `globals['ts-jest']`\nto the `transform` form.\n\nWhy not the alternatives:\n- **A second ts-jest entry for `.js`:** ts-jest caches one config per\nJest config, so a second entry silently reuses the first one's options.\n- **`isolatedModules` on the single ts-jest entry:** it works, but it\nwould turn off type-checking for every spec.\n- **Moving `extractGoResult` out of `extract.ts` to avoid the import:**\nit would only fix the one spec, and the next suite that loads the real\nmodule would break the same way.\n\nTrade-off: if a future `@actions/github` release adds a new ESM-only\ntransitive package, the list needs that package added. The failure is\nloud: \"Cannot use import statement outside a module\", naming the\npackage.\n\n## Source changes\n\nNone. `src/` compiles against the 8.x types unchanged.\n\n## Runtime checks (no network, dummy token)\n\nThese were run against the built `dist`, once with the full dev tree and\nonce with a fresh `npm ci --omit=dev` copy, which mirrors what is\nreleased:\n- `getOctokit('dummy').rest.repos.getCommit`,\n`repos.createCommitComment`, `pulls.listReviews`, `pulls.createReview`\nand `pulls.updateReview` are all functions.\n- Every built module that imports `@actions/github` loads through\n`require()`. These are `extract`, `write`, `git`,\n`comment/leavePRComment`, `comment/leaveCommitComment` and\n`comment/findExistingPRReviewId`.\n- With a stubbed `request` hook, `repos.getCommit` and\n`pulls.createReview` resolve to the expected routes. This exercises the\nrequest pipeline without sending anything.\n- `node dist/src/index.js` with no inputs gets past module loading and\nfails on input validation, as expected.\n\nCI's example jobs use a real token, and they exercise the commit comment\nand PR review calls end to end.",
          "timestamp": "2026-12-29T15:33:19+01:00",
          "tree_id": "29e0eef433a0f4a110dcbe2ae7d153bb9177b2d7",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/d99160e9d42d6cf8542c12634580f75f473f38f5"
        },
        "date": 1798555201548,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 166.63333333333333,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":780,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 18886,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "moymoymox@gmail.com",
            "name": "Motoyuki Kimura",
            "username": "mox692"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ca7b1be96b34235866a2c9626e6d6b6279222aef",
          "message": "chore: update `gh-pages-branch` description (#313)\n\nBased on other examples in the README, this doesn't seem to be a\nrequired field.",
          "timestamp": "2026-12-29T15:41:51+01:00",
          "tree_id": "c221da3fcdd2a22ebe7702e0e918a296c3371c0e",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ca7b1be96b34235866a2c9626e6d6b6279222aef"
        },
        "date": 1798555674805,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 178.7337748344371,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":755,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 20228,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "epompeii@protonmail.com",
            "name": "Everett Pompeii",
            "username": "epompeii"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd624f1228ba60e5525920052902c31eadd5483f",
          "message": "docs: add Bencher to Related actions (#237)\n\nHey `github-action-benchmark` team,\nThank you for creating and maintaining this GitHub Action! \nA couple of years ago, I needed to track performance in CI.\nUnfortunately, I was not able to use GitHub, and it needed to work\non-prem. So I had to roll my own solution. This eventually grew to be a\ntool called [Bencher](https://github.com/bencherdev/bencher).\n\nThe backend for Bencher is an open source API server with auth, so it\ncan handle a couple of things that this action cannot, like safely\nbenchmarking pull requests from forks, tracking multiple branches\nside-by-side, etc.\n\nIf you all would prefer to not merge this PR, I would totally\nunderstand. Thank you again for all the hard work.\nYou all's test files have been super helpful for building out the\nbenchmark harness adapters in Bencher.\nI have a shoutout to you all [at the bottom of this\nsection](https://bencher.dev/docs/reference/prior-art/#benchmark-tracking-tools)\nas a thank you!",
          "timestamp": "2026-12-29T15:45:07+01:00",
          "tree_id": "bfaebd47c6668bba39c348021df214484feb3256",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/fd624f1228ba60e5525920052902c31eadd5483f"
        },
        "date": 1798555750838,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 167.34722222222223,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":792,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 19707,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e",
          "message": "fix: decide bigger-is-better from the result unit (#365) (#410)\n\n## Problem\n\nThe direction of the comparison was fixed per tool. JMH and Go were\nalways treated as smaller-is-better, so JMH Throughput mode (`ops/s`,\n`ops/ms`, …) and Go rate metrics (`MB/s`) were judged backwards: alerts\nfired when throughput improved and stayed silent when it dropped.\n\nThis happened in our own CI: run 50800225224 failed on the JMH example\nbecause throughput doubled (1969458551 → 4084543212 ops/s) and was\nreported as \"2.07x worse\".\n\n## Change\n\nThe direction now comes from each result's unit, for every tool. The\nlogic lives in `src/direction/`, and `getRatio` in `write.ts` calls\n`isBiggerBetter(tool, current.unit)`. `getRatio` is the only place that\nuses the direction: the alert check, the PR/commit comment ratio column\nand the job summary all go through it. The chart page does not use it.\n\nRule, applied to the unit after `canonicalizeUnit` (trimmed, lowercased,\n`µs`/`μs` → `us`):\n\n- **Rate**: `<anything>/<time>` → bigger is better. Examples: `ops/s`,\n`ops/us`, `iter/sec`, `MB/s`, `req/s`.\n- **Time**: `<time>` or `<time>/<anything>` → smaller is better.\nExamples: `ns`, `ms`, `ns/iter`, `ns/op`, `s/op`.\n- The time units are `s`, `sec`, `second(s)`, `ms`, `us`, `ns`, `min`,\n`h`.\n\n## Exceptions and fallback\n\n- `customBiggerIsBetter` and `customSmallerIsBetter` ignore the unit.\nThe user picked the direction explicitly.\n- Any other unit (`B/op`, `allocs/op`, `cycles/iter`, empty, Go's\ncombined multi-metric strings) falls back to the tool's previous\ndefault. Everything that is not a rate or a time behaves exactly as\nbefore.\n\nThe ratio uses the current result's unit. `normalizeBenchmarkResult` has\nalready converted that result to the previous unit when the two are\nconvertible, so both values share a unit. Unit normalization itself is\nunchanged.\n\n## Behaviour change users may notice\n\n- Alerts for JMH throughput benchmarks and Go rate metrics (`MB/s` etc.)\nflip to the correct direction. A drop now alerts, and an improvement no\nlonger does.\n- A `pytest` or `benchmarkjs` result with a time unit would now be\nsmaller-is-better. Their extractors emit rate units, so nothing should\nchange in practice.\n- Risk: a unit that looks like a rate but is not meant to be\nbigger-is-better would flip. The custom tools remain the escape hatch.\n\nThe README gets a short \"Which direction is worse\" subsection under\n`alert-threshold`.\n\nFixes #365. Supersedes #366 and #374. Thanks to @lixiaoyong01 (#366) and\n@Boulea7 (#374) for the reports and the first fixes, which shaped this\none.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214565&installation_model_id=459970&pr_number=410&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F410&variant=prove_it_works&signature=57d2e94724ee13a39e5dae7be75f6862ff7cf5f98d3c49e3756b19ccdf86b648\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/410?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:38:14+01:00",
          "tree_id": "90757010265f1a35474165203d6c9d0b441a369b",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/3bcaa12d1a5647f07d3dd2d9e3c8f80af10fab1e"
        },
        "date": 1798627457033,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 171.83512064343162,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":746,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 19730,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "24475e853f4068f010f37c87c79dca282565ecbf",
          "message": "docs: add a contribution policy for AI-assisted pull requests (#413)\n\n## What\n\nAdds a short contribution policy in three places:\n\n- `CONTRIBUTING.md`: a \"Before you open a pull request\" section at the\ntop (link an accepted issue, you are responsible for AI-assisted code,\nno mass submissions).\n- `.github/pull_request_template.md`: a short template with a `Closes #`\nline and a checklist that restates the policy.\n- `AGENTS.md`: a first line pointing AI agents at `CONTRIBUTING.md`, so\nthe rules reach tools that only read agent instructions.\n\n## Why\n\nThe repo is getting a stream of mass-produced AI-generated PRs from\naccounts that open on the order of a hundred PRs a month across dozens\nof repos, racing to \"fix\" fresh issues. For example, #400 arrived about\n7 hours after issue #390 was opened. Maintainers currently have no\nwritten basis for closing these, and contributors have no written\nexpectation to meet.\n\nThe wording and structure follow TanStack/ai: a rule in\n`CONTRIBUTING.md`, a checklist item in the PR template, and a pointer at\nthe top of `AGENTS.md`.\n\n## Trade-offs\n\n- The policy is about responsibility, not a ban: AI tools are explicitly\nallowed as long as the author understands, tests and verifies the\nchange.\n- Requiring an accepted issue (`help wanted` label, or a maintainer's\nagreement) adds a step for drive-by contributors; unsolicited PRs may be\nclosed without review. That is the intended filter.\n- The `help wanted` label already exists in the repo. No code changes.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217828&installation_model_id=459970&pr_number=413&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F413&variant=show_it_working&signature=63fc8d5607a66a53bf9796a21635398f0e98fc5853370a9271a900a53e1abf94\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/413?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T11:45:41+01:00",
          "tree_id": "bc0200a81f118f81f8419cacc50d23e340f2b2a8",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/24475e853f4068f010f37c87c79dca282565ecbf"
        },
        "date": 1798627772387,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 195.43309352517986,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":695,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 22722,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08",
          "message": "fix: report a missing external JSON file as a notice (#193) (#412)\n\nA missing `external-data-json-path` file is now reported with\n`core.notice` instead of `core.warning`. The message says the empty\nstart is expected on the first run and points at the input if it recurs.\nThe underlying error moves to `core.debug`. Behaviour is otherwise\nunchanged: the action still starts from empty data.\n\nWhy: the file is always absent on a first run, so a warning annotation\nis noise. It is a notice and not `core.info` so that it stays visible as\nan annotation. A wrong path therefore still surfaces on later runs.\n\nTrade-off: a notice is still an annotation on the run, just a less\nalarming one.\n\nFixes #193\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801217228&installation_model_id=459970&pr_number=412&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F412&variant=prove_it_works&signature=3114fd9c10221fbb41ea5fb3a6d0c6a99b0b48d92bc78cede0b25998bdf38326\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/412?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T14:15:13+01:00",
          "tree_id": "4352c7632e11036f0ad2c9aa3783dbf3c0aaf827",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/ae90ed6fb8eed9aff7bd1c863f9880f0b5b0ca08"
        },
        "date": 1798636905534,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 186.62408223201174,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":681,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 21600,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c673e062078b14f66481365bd86639e24ff0bcf7",
          "message": "docs: fix stale and wrong statements in README and action.yml (#411)\n\nCorrects statements in the README and `action.yml` that no longer match\nthe code. Fixes only: no sections are moved or added beyond one missing\ninput entry, so a later restructure can be a pure move.\n\n## Fixes\n\n**Pull request support**\n- Comment features now say that on `pull_request` events the comment\ngoes on the pull request (a PR review, `src/write.ts` →\n`leavePRComment`), and that this needs `pull-requests: write`.\n- Removed \"Support pull requests\" from Future work.\n- The \"do not run on pull requests\" advice is narrowed to what matters:\nnever push the GitHub Pages branch (`auto-push` or a manual push) from a\npull request. Caveat heading is now \"Push only from your branches\".\n\n**Inputs**\n- Added the missing `summary-always` entry.\n- `name`, `gh-pages-branch`, `benchmark-data-dir-path` are no longer\nmarked Required, in the README and in `action.yml`. They all have\ndefaults; the action reads them with `core.getInput` without `required`,\nand the runner does not enforce `required`, so behaviour does not\nchange.\n- `name` must be *unique* per benchmark suite, not \"identical\" (README\nand `action.yml`).\n- `github-token`: says when it is required (`auto-push`,\n`comment-always`, `comment-on-alert`, `gh-repository`, and events\nwithout a `head_commit`/`pull_request` payload such as `schedule`),\nmatching `src/config.ts` and `getCommit` in `src/extract.ts`.\n- `gh-repository`: `gh-token` → `github-token`, and dropped the claim\nthat the token can be omitted; `src/config.ts` rejects `gh-repository`\nwithout it.\n- `auto-push` now points to \"Charts on GitHub Pages\", not \"Commit\ncomment\".\n- `action.yml`: `tool` list adds `jmh` and `benchmarkluau` (already in\n`action-types.yml` and the code); `github-token` no longer claims a PAT\nis needed for public repositories. Both show on the Marketplace.\n\n**Examples**\n- Cache example and `minimal.yml`: the static key `${{ runner.os\n}}-benchmark` is written once and never updated, because `actions/cache`\ndoes not overwrite an existing key. Now a per-commit key with\n`restore-keys`, so each run restores the latest data and saves a new\nentry. Removed the trailing comment announcing a step that did not\nexist.\n- `actions/checkout@v7`, `actions/setup-go@v7`, `actions/cache@v6` in\nthe examples, matching the repo's workflows and the current releases.\n- Manual push uses `git push origin gh-pages:gh-pages` with the checkout\ncredentials instead of putting the token in a URL.\n- Units typo: \"iter/ns\" → \"ns/iter\".\n- Custom tool names written as `customBiggerIsBetter` /\n`customSmallerIsBetter`.\n- `@rhysd` → `@ktrz` as the example cc user.\n\n**Links**\n- Luau: link moved to `luau-lang/luau`; \"Coming soon\" and the `#` link\nreplaced by \"supported, no example yet\".\n- Catch2 setup link → `examples/catch2/README.md`; added Catch2 v2 and\nCriterion.rs, which have example READMEs (JMH has none, so no link).\n- `[BenchmarkTools.jl]` → `JuliaCI/BenchmarkTools.jl` (was\n`BaseBenchmarks.jl`).\n- Benchmark.Net workflow link → `benchmark-action`.\n\n## Not changed on purpose\n- Which tools are bigger- or smaller-is-better and the alert-direction\nwording: being rewritten in #365.\n- Screenshots hosted in `rhysd/ss`: separate PR.\n\n## Risks\n- `minimal.yml` cache keys change, so the first run after merge restores\nnothing for the minimal example. The old entry had not been updated\nsince its first save, so no real history is lost.\n- `required: false` on three inputs only changes metadata shown on the\nMarketplace and in editors.\n\nThanks to @miparnisari (#198: per-commit cache key, `@ktrz` example\nuser).\n\n**When squash-merging, keep the `Co-authored-by` trailers in the commit\nmessage.**\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801214570&installation_model_id=459970&pr_number=411&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F411&variant=show_it_working&signature=8950e670b8129d44ca746a63b8d622c29b6d67db816773fcb454ab63882b41b7\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-light.svg\"><img\nalt=\"Show it working\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-show-it-working-v2-dark-3x.png\"\nwidth=\"140\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/411?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->\n\nCo-authored-by: Maria Ines Parnisari <maria.inesparnisari@okta.com>",
          "timestamp": "2026-12-30T14:52:41+01:00",
          "tree_id": "468afde8544c5401522aacd6798c237c57b60e5c",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/c673e062078b14f66481365bd86639e24ff0bcf7"
        },
        "date": 1798639132929,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 193.56,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":750,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 22292,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "daniel-brauner@outlook.com",
            "name": "Daniel Brauner",
            "username": "LeFrosch"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f8a6abee7f16846f32e5b17b6f01304c720e446",
          "message": "fix: download button produces truncated or empty JSON (#371)\n\nThe dashboard's \"Download data as JSON\" button built a data: URL from the\nunencoded JSON (`'data:,' + JSON.stringify(...)`). Any `#` in the data, which\ncommit messages almost always contain, starts a URL fragment and cuts the file\noff there; `%` sequences are decoded as escapes, and large data hits URL length\nlimits, giving an empty file.\n\nThe button now puts the JSON in a Blob (application/json) and downloads it\nthrough an object URL, so the file is complete whatever it contains. The object\nURL is revoked a second after the download starts rather than in the same tick,\nbecause some browsers cancel the download if the URL is revoked immediately.\n\nExisting dashboards keep their old index.html: the action never overwrites it,\nso users get the fix by deleting index.html from their gh-pages branch and\nletting the next run recreate it.\n\n---------\n\nCo-authored-by: Chris Trzesniewski <k.trzesniewski@gmail.com>",
          "timestamp": "2026-12-30T15:36:30+01:00",
          "tree_id": "abc59c09617963f31ad895412dbd5cc73a24394d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/2f8a6abee7f16846f32e5b17b6f01304c720e446"
        },
        "date": 1798641747946,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 182.39792899408283,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":676,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 21800,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f072976f2753933d7231da24a1e01cbe4b004567",
          "message": "fix: take the pull request commit date from the checked-out commit (#327) (#343)\n\n## The bug\n\nFor `pull_request` events the action built the commit from\n`pull_request.head` and took its timestamp from\n`pr.head.repo.updated_at`. That is the time the repository's metadata\nlast changed, not the time of any commit. For a PR from a fork it can be\nmonths old, so the tooltip showed a date that had nothing to do with the\nbenchmarked code.\n\nThe `pull_request` payload carries no commit date at all: `head` has\nonly the sha, ref, user and repository. The other repository timestamps\n(`pushed_at`, `created_at`) describe the whole fork, not this PR;\n`pushed_at` changes when any branch of the fork is pushed.\n\n## The fix\n\nThe commit that was actually benchmarked is the one checked out. With\nthe default `actions/checkout` on `pull_request` that is the merge\ncommit of the PR, and with a head-ref checkout it is `pr.head.sha`\nitself. So for `pull_request` and `pull_request_target` payloads:\n\n- HEAD is `pr.head.sha`, or a merge commit with `pr.head.sha` as a\nparent → the committer date of HEAD (`git log -1 --format=%cI HEAD`).\n- Anything else → the timestamp is left undefined.\n\nUndefined rather than a guess, because the timestamp is display-only: it\nis shown in the chart tooltip and nothing sorts or compares by it. The\ntime of the run is already stored separately in each entry's `date`. A\nmade-up value (the current time, `updated_at`, `pushed_at`) would look\nauthoritative while being wrong. `Commit.timestamp` was already\noptional.\n\nThere is no GitHub API call and `github-token` is no longer used for\nthis.\n\nThe check lives in `src/commit/classifyHeadCommit.ts` and returns one of\nthree states, so the timestamp and the warning come from the same check:\n\n- `pull-request`: HEAD is the head or merge commit → date.\n- `other`: git works but HEAD is something else → no date, plus a\nwarning.\n- `unknown`: git cannot answer (not a repository, a command fails) → no\ndate, `core.debug` only.\n\n## The warning\n\nWhen HEAD is a different commit, the results are still recorded under\n`pr.head.sha`, although that is not what was benchmarked. That is worth\ntelling the user, so the action logs once:\n\n> The checked-out commit (1111111) is neither this pull request's head\ncommit (abcdef0) nor its merge commit, so the benchmark results are\nrecorded under the pull request's head commit without a commit date. See\nhttps://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date\n\nIt is a warning and not a failure: the run still produced valid results,\nand the common cause is `pull_request_target`, where checking out the\nbase branch is the safe default. The text deliberately does not tell\nusers to check out the PR head, because under `pull_request_target` that\nis the unsafe pattern.\n\n## Things worth a look\n\n- **Committer date, not author date.** A rebased or amended commit keeps\nits old author date. The committer date is when the commit took its\ncurrent form.\n- **Shallow clones.** In a depth-1 checkout, `git log --format=%P` shows\nno parents for HEAD, because the merge commit is the shallow boundary.\nThe parent check reads `git cat-file -p HEAD`, which still lists them.\n- **Tooltip.** `default_index_html.ts` now shows `<date> committed by\n@user` only when there is a date, and `committed by @user` otherwise, so\na missing date never renders as `undefined`. An `index.html` already on\na user's GitHub Pages branch is not regenerated, so existing pages show\n`undefined committed by` for such entries until the file is recreated.\n- **README.** A short caveat, \"Pull request commit date\", explains where\nthe date comes from and what the warning means. The warning links to it.\n\n@henrikingo's comment pointed to the merge-commit approach: take the\ndate from the locally checked-out merge commit of the PR.\n\nFixes #327",
          "timestamp": "2026-12-30T21:50:25+01:00",
          "tree_id": "826203a8b0b36796a6d4bcf8c112375956abc047",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/f072976f2753933d7231da24a1e01cbe4b004567"
        },
        "date": 1798664195901,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 177.17948717948718,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":780,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 20799,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "k.trzesniewski@gmail.com",
            "name": "Chris Trześniewski",
            "username": "ktrz"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "110921f6f959c90e8facb7409ba551b8231c2b6e",
          "message": "ci: run the Blacksmith example jobs in parallel (#422)\n\n## What\n\nThe Blacksmith job in each example workflow no longer waits for the\nGitHub-hosted job (`needs: benchmark` removed). Its `if:` drops\n`!cancelled()`, which only existed so the job would still run after a\nfailed `needs` job, leaving `github.event_name != 'pull_request'`.\n\n## Why this is safe\n\n- The action already retries a rejected auto-push to gh-pages (fetch,\nre-apply, up to 10 attempts), so two jobs pushing at once are handled.\n- The two series write to separate `benchmark-data-dir-path` and `name`\nvalues, so they do not touch the same data.\n- No other job in these workflows depended on the chain.\n\n## Trade-offs\n\n- Concurrent pushes now exercise the retry path, so retry messages may\nshow up in the logs.\n- A push that fails all retries turns the job red.\n\n## Benefit\n\nWall time per workflow is the slower of the two jobs instead of their\nsum.\n\nThe Blacksmith jobs are skipped on `pull_request`, so the parallel push\npath only runs after merge.\n\n<!-- codesmith:footer -->\n---\n<a\nhref=\"https://dashboardbackend.blacksmith.sh/track/run-proof?expires=1801255867&installation_model_id=459970&pr_number=422&ref=codesmith_pr_footer&repository=benchmark-action%2Fgithub-action-benchmark&return_to=https%3A%2F%2Fgithub.com%2Fbenchmark-action%2Fgithub-action-benchmark%2Fpull%2F422&variant=prove_it_works&signature=410914da526648fbd64aef9c8d3f3a13ca5378fe4321ce297c46a8a54b185264\"><picture><source\nmedia=\"(prefers-color-scheme: dark)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark.svg\"><source\nmedia=\"(prefers-color-scheme: light)\"\nsrcset=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-light.svg\"><img\nalt=\"Prove it works\"\nsrc=\"https://pr-comments-assets.blacksmith.sh/codesmith/proof-prove-it-works-v2-dark-3x.png\"\nwidth=\"129\" height=\"28\"></picture></a>\n<sup><a\nhref=\"https://app.blacksmith.sh/benchmark-action/codesmith/github-action-benchmark/pr/422?autoLogin=true&ref=codesmith_pr_footer\">Open\nin [code]smith</a> · Need help on this PR? Tag\n<code>@codesmith-bot</code> with what you need.</sup>\n\n<!-- codesmith:autofix:disabled -->\n<!-- /codesmith:footer -->",
          "timestamp": "2026-12-30T21:57:02+01:00",
          "tree_id": "a34ee416993b2efd3388aa5e5e7e6304ba46122d",
          "url": "https://github.com/benchmark-action/github-action-benchmark/commit/110921f6f959c90e8facb7409ba551b8231c2b6e"
        },
        "date": 1798664405636,
        "tool": "julia",
        "benches": [
          {
            "name": "fib/10",
            "value": 164.17525773195877,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":776,\"memory_tolerance\":0.01,\"evals_set\":false}"
          },
          {
            "name": "fib/20",
            "value": 19626,
            "unit": "ns",
            "extra": "gctime=0\nmemory=0\nallocs=0\nparams={\"samples\":10000,\"seconds\":5,\"time_tolerance\":0.05,\"overhead\":0,\"gcsample\":false,\"gctrial\":true,\"evals\":1,\"memory_tolerance\":0.01,\"evals_set\":false}"
          }
        ]
      }
    ]
  }
}