# Security and incident response

Report suspected exposures privately to the repository owners. Include affected paths, dates and credential types. Keep values, account details, token links and database snapshots out of issues and logs.

## Historical exposure

Older revisions include Django settings and bytecode, a frontend environment file and SQLite snapshots with account and session records. Treat previous credentials and any copies in forks, logs, clones and backups as exposed.

1. Revoke both mail credentials. Review mailbox activity, app passwords and forwarding rules. Rotate Cloudinary API credentials and review asset changes. Rotate MongoDB user credentials, restrict access and review available access logs.
2. Generate independent new Django and Express signing keys in the deployment secret store. Remove old fallback keys, invalidate sessions and tokens and restart workers. Require resets for affected accounts, including accounts with reversible legacy passwords. Assess notification obligations with the owner.
3. Freeze writes with collaborators before rewriting history. In a fresh isolated mirror, remove environment files, database snapshots, bytecode and generated builds across all branches and tags. Replace historical signing and mail settings, including comments. Compare the default branch tree with the original clean tip and scan all reachable objects before publication.
4. Only after owner approval, coordinate replacement of affected refs, fork cleanup and fresh clones. Check pull request refs, cached views, release assets, artifacts and backups. Follow [GitHub's sensitive-data removal guidance](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository) for support requests and verification. Record revocation and cleanup separately.

## Prevention

Keep deployment secrets outside the checkout. Use synthetic accounts for local and CI tests. Run `gitleaks git --staged --redact=100` before committing. CI screens the current tree and incoming commits when the previous revision is available. Restrict access to development mail and avoid recording URLs or request bodies for account recovery routes.
