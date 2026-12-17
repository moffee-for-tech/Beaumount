# Beaumont

Run `node server.js` with Node 22 and open http://127.0.0.1:3000. Opening HTML files directly or serving only static files will disable submissions.

Appointment and newsletter requests are written as one JSON record per line to `.beaumont/requests.jsonl` in the server user's home folder. Override with BEAUMONT_INBOX outside the web root. This file contains personal information. Restrict access to salon staff. The server does not send email, reserve times, or subscribe addresses to an external mailing service.

Before public use, verify the contact address, use HTTPS through a reverse proxy, configure persistent private storage and retention, and arrange staff review or connect the inbox to your booking and newsletter systems. External images, videos, fonts and animation libraries require internet access.

## Checks

With Chrome installed, install Playwright Core outside the project and set NODE_PATH to its node_modules directory. Run `node check.cjs`. By default the check blocks remote resources and uses a temporary inbox. Set ONLINE=1 to include remote resources.
Vercel runs node build.cjs to publish only public site assets. Hosted forms prepare an email draft that visitors must send manually. Verify founders@albiswis.com before accepting customer information.
