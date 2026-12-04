# Security Policy

## Supported versions
Only the latest code on the `main` branch is supported.

## Reporting a vulnerability
Please do not open a public issue for security problems.

- Use GitHub: **Security tab → Report a vulnerability** (private report), or
- Email: chamindugayanuka2002@gmail.com

I will reply within 7 days and aim to fix confirmed problems within 14 days.

## Scope
Authentication, inventory and sales data, the API and its dependencies.
Out of scope: problems that need physical access to a computer, and social engineering.

## Contributor rules
- All changes go through a pull request. No direct pushes to `main`.
- If the `scan` check shows a red ✗, do not merge the PR and do not run its code.
- Never commit `.env` files, keys or passwords.
- Never add files named `init`, `config.bat` or `temp_auto_push.bat`, and never add `node init` to a script.
