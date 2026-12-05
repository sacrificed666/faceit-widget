# 🛡️ Security policy

## ✅ Supported versions

Only the latest release receives security fixes, currently **1.x**, deployed to [widget.sacrificed.me](https://widget.sacrificed.me). A fix ships as a patch version, for example `1.0.1`, as described in [docs/releases.md](../docs/releases.md).

## 📮 Reporting a vulnerability

Please **do not open a public issue** for security problems.

1. Open the repository's **Security** tab and choose **Report a vulnerability** to send a private advisory.
2. Describe the problem, the affected version or commit and the steps to reproduce it.
3. If you have a proof of concept, attach it to the advisory rather than publishing it.

You can expect an acknowledgement within **3 working days** and a status update at least once a week until the report is resolved. Once a fix is deployed, the advisory is published and you are credited, unless you prefer to stay anonymous.

## 🎯 Scope

FACEIT Widget is a Next.js app that reads public player statistics from the FACEIT Data API with a server-side key and shows them in a stream overlay. It has no accounts, no database and no forms that store anything; the builder keeps its choices in the browser. Reports are especially welcome about:

- 🔑 ways to make the server reveal `FACEIT_API_KEY` or send it anywhere other than `open.faceit.com`;
- 🧭 ways to make `/api/players` ask FACEIT for paths other than a player, its matches, its ranking or the game;
- 💉 script injection through FACEIT data such as nicknames or avatars, or through the settings in a widget link;
- 🧱 ways to bypass the Content Security Policy or the other security headers;
- 🌊 requests that make the server hammer the FACEIT API or exhaust its rate limit;
- ⚙️ weaknesses in the GitHub Actions workflows.

The measures already in place are described in [docs/security.md](../docs/security.md).
