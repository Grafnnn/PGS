# Troitsk Building 24 Atlas

The active public V12.22.5 and in-project V12.18 use the existing sealed
release packs. Generated packs are not committed to Git.

The new public entry and its asset prefix are set in
`src/lib/troitsk-atlas-links.ts`. The former public entry and historical
Troitsk asset paths return HTTP 410 without redirecting. An old worker URL
only serves an unregistering worker for its own scope; it never serves the model.

The project viewer serves files beneath its project-authorized API path,
without public caching or offline worker registration.

See `docs/atlas-v11-release-audit.md` for drawing checks and known engineering
limitations. This is a coordination atlas, not engineering approval or an as-built
survey. No project data, authorization rules or database schema are changed.
