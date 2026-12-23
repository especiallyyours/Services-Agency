# Git workflow

The rules everyone follows when changing this project.

## Rules

1. `main` is the production branch. Vercel deploys it automatically.
2. Never push directly to `main`. Every change goes through a pull request.
3. Create one short-lived branch per change, starting from an up-to-date `main`.
4. Merge with **Squash and merge** only, so `main` has one commit per change.
5. Never force push or delete `main`.
6. Merge only when the checks pass, review comments are resolved, there are no conflicts and the branch is up to date with `main`.
7. Delete the branch after merging.

## Names

| Change | Branch | Example |
|---|---|---|
| Feature | `feat/description` | `feat/services-menu` |
| Bug fix | `fix/description` | `fix/mobile-overflow` |
| Documentation | `docs/description` | `docs/git-workflow` |
| Refactoring | `refactor/description` | `refactor/header` |
| Tests | `test/description` | `test/navigation` |
| Urgent production fix | `hotfix/description` | `hotfix/contact-link` |

Commit messages and pull request titles use `type: short description`, for example `fix: correct the mobile menu overflow`. Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.

## Steps

```sh
git switch main
git pull --ff-only
git switch -c feat/your-change

# make changes, then check them (Node 24)
npm run build
npm test

git add <files>
git commit -m "feat: describe the change"
git push -u origin feat/your-change
```

Then:

1. Open a pull request on GitHub into `main`.
2. Review the whole diff yourself and complete the checklist.
3. Check the Vercel preview on desktop and mobile.
4. Squash and merge, then confirm the production deployment succeeded.

## Urgent fixes

Use a `hotfix/` branch and the same pull request steps. Do not skip the checks.

## GitHub settings

A repository admin sets these once. They were not yet configured when this guide was written.

**Settings > General > Pull Requests**
- Allow squash merging: on
- Allow merge commits: off
- Allow rebase merging: off
- Always suggest updating pull request branches: on
- Automatically delete head branches: on

**Settings > Rules > Rulesets**, for `main`
- Require a pull request before merging
- Require linear history
- Require status checks to pass: `check`
- Block force pushes
- Restrict deletions

## Branch diagram (reference only)

![Git Flow branching model](git-flow-reference.png)

This diagram shows Git Flow, which has long-lived `develop` and `release` branches. **We do not use those.** We branch from `main` and merge back into `main`. The parts that apply to us are the feature and hotfix branches.
