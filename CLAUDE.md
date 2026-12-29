# Vine Cliff Vineyards — app

The Vine Cliff Vineyards website and request-to-book platform. One Next.js app on Vercel, with Drizzle on Neon Postgres. This
file is identity and routing only. The rules live once, in the files it points at.

## Routing

A ticket is a Linear key of the team `JAM`. The files below belong to this repo.

| You are asked to | Go to |
|---|---|
| understand the app, its stack and its data | `README.md` |
| add or change an environment variable | `.env.example`, the one list of names. Values never enter git |
| change the database, or read which database a build migrates | `scripts/vercel-build.sh` |
| change what CI checks | `.github/workflows/ci.yml`. `db-migrate.yml` and `migrate-production.yml` belong to this repo |

## Release

`ci.yml` runs the checks on each push to `main` and on each pull request that is ready. Its
job `release` keeps the release-please pull request open on `main`, and that pull request is
the batch. A merge to `main` reaches UAT. Production moves on Jamie's word. `db-migrate.yml` migrates production at each push to `main`, and
a preview build migrates its database (`scripts/vercel-build.sh`).

## Rules

- Client-facing text in `en-US`. Code, commits and notes in English.
- Technical text (pull request bodies, commits, questions) in Simplified Technical English:
  short active sentences, one instruction each, no semicolons. A question for Jamie is numbered
  and carries a default answer.
- CI is truth: push, then read the `ci` run.
- Secrets never in git: names only, in `.env.example`. Values in GitHub or Vercel settings.
  Flag any plaintext credential found.
- One ticket is one run, one branch and one pull request.
- `main` changes by pull request. Gates are human checkboxes: read them, never tick them.
  Jamie ticks Ready to merge. The Release stage merges.
- A ticket's merge reaches the UAT environment, where the client tests the batch. Production
  moves only on Jamie's word, after the client's sign-off.
- Linear: a session in this repo reads its ticket and makes its own ticket acts in Linear
  (a comment, a new issue in Triage, a relation) with the BAXTER Linear tool.
