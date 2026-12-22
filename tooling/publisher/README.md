# Source publisher compatibility

The original npm 11.21.1 source inventory and hashes remain unchanged. The
complete locked dependency graph uses the reviewed patched glob 14.0.9,
minimatch 11.0.12 and tar 8.1.7 replacements recorded in source.json. The
full audit includes the original npm source node and every installed package.
`init-package-json` is left out: only `npm init` loads it, and its `promzard`
dependency has no fixed release (GHSA-fc4x-77cm-c82f).

Tar 8 uses Web streams. The separately hash-pinned publisher-cli.cjs and
archive-compat.cjs adapt only the reviewed creation, synchronous listing and
extraction calls. They accept version, local pack and one local .tgz publish,
with lifecycle scripts disabled. Installation, exec, workspaces and arbitrary
tar APIs are unsupported.

npm public releases retain next/latest and maint-<major>.<minor> routing; beta is admitted for the synthetic fixture.

Creation/extraction is bounded to 32 MiB compressed, 128 MiB expanded and 10,000
entries. Whole-archive validation precedes extraction writes; only package-rooted
regular files/directories are accepted, with unsafe paths, duplicates and links
refused. Every publisher CI gate runs the real npm pack and offline, credential-free
publish dry-run, checks exact integrity/file inventory/bin modes, and exercises
malformed archives. Passing this proves local archive compatibility, not registry
publication, OIDC or provenance. Existing release approvals remain required.

Non-archive account, registry-read and dist-tag workflows retain the original
audited source/bin/npm-cli.js entry point.
