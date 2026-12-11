# Public-edition privacy review

The project is a universal planner. All missions, goals and allocations start empty. There is no owner profile, academic pathway, contact information, personal photo, personal hobby inventory, travel history or bundled personal soundtrack.

The earlier personal source, artwork, screenshots, development notes, compiled output and unpushed local import history were removed before publication. The replacement Git history starts with the sanitized public edition. Third-party license notices remain intact; their credited authors are not the site's owner.

Application storage uses `afterhours.public.v2`. When it is absent, the code can migrate only the sanitized `afterhours.public.v1` format, leaving that original key untouched. The code never enumerates storage or reads older personal-version keys. Existing records in a browser are outside the project folder and are not published. Export includes only validated public planner state. Local storage is optional; unreadable or unavailable storage leaves a usable session-only app without silently overwriting it. A change in another browser window pauses saving to prevent conflicts.

Backups are plain JSON, not encrypted. Visitors should keep entries general, avoid sensitive information and store downloads privately. Browsers may treat storage for a double-clicked file differently; moving the file or using another browser may create a separate plan. Use Backup and Restore to transfer plans. The hosted site also has a separate storage area from the local file.

The application has no backend, accounts, analytics or API calls. GitHub Pages delivers static files and may retain ordinary hosting access logs; planner entries are not sent to it. Publishing under a GitHub account inherently displays that account as repository owner. Git commits use a project-role author and a generic non-personal no-reply address.

The release review checks owned source, documentation, assets, generated HTML, file names and all reachable Git commits for identifying content and secrets. Generated binary data is reviewed as an asset rather than treating random encoded characters as personal text. Dependency packages and required license notices are third-party material. Do not add browser data or exported planner backups to the repository.
