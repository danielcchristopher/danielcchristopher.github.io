# Project counts

This static export makes no measurement requests by default. To measure interest after review, use a separate HTTPS service with access logs, identifiers and analytics disabled at the host and any proxy. GitHub Pages cannot run the Node service. Do not publish the counts file.

Run a single instance with Node 24, COUNT_ORIGIN set to the exact portfolio origin and COUNT_FILE set to a private persistent JSON path outside the site. Run node scripts/counts.mjs and proxy only POST /count to localhost port 4371. Limit body size and traffic at the proxy. Set NEXT_PUBLIC_COUNT_ENDPOINT to the HTTPS count URL when building. Remove this variable and rebuild to switch off. Update the privacy notice before launch.

The browser sends only an approved project code when the page is visible. No cookies, local identifiers, query strings or referrer are included. Do Not Track and Global Privacy Control disable counting. A server necessarily receives network metadata. The collector stores only cumulative integers. Delete the private file with the server stopped to reset. Read the JSON locally to compare interest. Counts include reloads and may include bots. They are neither unique visitors nor verified leads.
