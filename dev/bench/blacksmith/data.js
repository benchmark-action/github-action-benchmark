window.BENCHMARK_DATA = {
  "lastUpdate": 1798552081104,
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
      }
    ]
  }
}