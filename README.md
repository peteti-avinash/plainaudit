# PlainAudit

Turns any web page into an accessibility report that a client can read.

<img src="docs/report.png" width="640" alt="The start of a report: 6 kinds of problem in 46 places, what the report cannot say, and the first problem with an example of the fix">

This is the start of its report on a page of the W3C's demo site. The [longer sample](https://peteti-avinash.github.io/plainaudit/sample.html) covers four pages under a studio's own name, which only the planned paid version does.

```
npx github:peteti-avinash/plainaudit https://your-site.com
```

You need Node.js 20 or newer and Chrome or Edge. The result is one HTML file; print it to get a PDF. Options: `-o name.html`, `--json`.

- **Plain words.** What is wrong, who it stops, an example of the fix, and the WCAG 2.2 and EN 301 549 numbers.
- **One entry for each mistake.** 122 images without a description are one problem, not 122.
- **Honest limits.** Cases the program cannot decide go to a person, and 12 checks by hand come with a how-to. A scanner finds only part of all problems and cannot prove that a site meets WCAG or the law.
- **Local.** It works on localhost and test sites. Nothing is sent to us.

The checks themselves come from [axe-core](https://github.com/dequelabs/axe-core) by Deque (MPL-2.0). This project adds the words, the grouping, the checks by hand and the report. It is not connected with Deque.

**In GitHub Actions** (the job does not fail when problems are found; it only writes the report):

```yaml
- uses: peteti-avinash/plainaudit@v0.1.0
  with: {url: "https://your-site.com"}
- uses: actions/upload-artifact@v4
  with: {name: accessibility-report, path: accessibility-report.html}
```

In other builds, set `CI=1` and, if Chrome is in an unusual place, `CHROME_PATH`.

**[Pro](https://peteti-avinash.github.io/plainaudit/#pro)** adds your own brand, many pages, before and after, results of the checks by hand, PDF and CSV. The free tool stays free.

A wrong or unclear explanation? Please open an issue. MIT licence.
