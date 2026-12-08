# Atlas legacy links

Troitsk's previous public share URL and all historical Troitsk asset prefixes
return HTTP 410 with no redirect. Old Troitsk worker URLs return only a scoped
unregistration script, never cached Atlas content or a replacement URL.
The active public link is configured in `src/lib/troitsk-atlas-links.ts`.
The project viewer continues to use its project-authorized API.

Other Atlas migrations keep their own redirects and service-worker behavior.
Existing browser caches might not see the retirement until they reconnect and
update. Previously downloaded offline copies and historical release archives
are not affected.
