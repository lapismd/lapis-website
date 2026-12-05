# Website

## Requirements

| ID            | Requirement                                                                                                                                                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| LW-SITE-001   | The site MUST retain the Lapis Astro/Starlight design, light/dark preference, public routes and interactive docs graph. The website MUST carry the requested starlight-site-graph 0.5.0 patch locally through pnpm patchedDependencies.                      |
| LW-SITE-002   | Marketing and help MUST lead with the Tauri Desktop preview, distinguish host and plugin availability, and link to owning GitHub repositories. Downloads MUST require existing public release assets.                                                        |
| LW-DOCS-001   | Authored guides MUST describe verified current behavior. Generated API Markdown MUST derive from the Notes-owned exporter with source revision, package version and content checksums. The website owns frontmatter and reference routing.                   |
| LW-MEDIA-001  | Product media MUST derive from fixed source-owned production stories in both themes at 1200x800 CSS pixels and 2x density. Capture readiness and source metadata MUST be recorded. Captures MUST NOT imply native qualification or visual-baseline approval. |
| LW-BUILD-001  | Frozen installs, checks and static builds MUST work without sibling checkouts or source services. Reviewed snapshots MUST include hashes and provenance and reject unsafe import paths or mismatched content.                                                |
| LW-DEPLOY-001 | Deployment MUST preserve the lapis-md Pages project and lapis.md domain. Preview and production publication require authorization. Legacy publisher disablement MUST precede the first new production deployment, with a retained rollback deployment.       |

Marketing and documentation pages MUST provide a keyboard-operable light/dark
switch. The main site, Help, and Developer Docs MUST share one local storage
preference. An explicit choice persists across sections and reloads. Visitors
without a valid saved choice see the dark theme.

Built Help and Developer pages MUST share a compact heading scale with
distinct levels. Page titles and major sections MUST have extra space above
and below, with adjacent headings grouped more closely. Space alone MUST
separate article sections.
Documentation MUST show the graph and contents beside the article when the
viewport has room, and keep the compact contents menu on narrower screens.
The compact contents header MUST omit its bottom divider and align with the
Lapis Notes logo when the left sidebar is visible.
The article and right rail MUST start at the same compact top inset.
The graph MUST reserve its layout while loading and ease the nodes into a
fitted, centered layout. Reduced motion MUST reveal the settled layout.
The graph MUST show legible labels
where they fit and give the hovered and current nodes priority.
Developer navigation groups MUST start collapsed unless they contain the
current page.
Documentation MUST place the desktop brand, search and theme controls above
the sidebar navigation, with enough space for the wordmark beside the theme
switch at the full documentation breakpoint and a compact top bar on mobile. The documentation
sidebar and article MUST share a background.
Documentation scrollbars MUST use transparent tracks and visible,
theme-appropriate thumbs.
Previous and Next links MUST use compact text and padding with at least a
44-pixel tap target.

The marketing header, site footer and documentation sidebar MUST use the
registry-style Lapis Notes wordmark. The accent starts on “Notes” and moves
to “Lapis” on hover and
keyboard focus. In that state, “Notes” is white in dark mode and uses the dark
foreground in light mode.

On the homepage, Desktop downloads MUST use the reviewed release snapshot. A
direct archive link requires a matching OS and architecture. An OS-only match
opens the corresponding platform section of the download page. Other visitors MUST have a
general download link and access to the web demo. The demo, full archive list and installation
guide MUST also be reachable with JavaScript disabled. The public `/download/`
page MUST show the reviewed preview version, publication date, platform
requirements and links to the installation guide and checksums. Its web demo
precedes the desktop builds. Container listings MUST use reviewed public OCI
image references with recorded manifest digests and platforms. The server pull
command MUST have a keyboard-operable copy icon that changes to a check mark
after a successful copy and announces the result to screen readers.

The website MUST list the reviewed Lapis CLI archives and their checksums on
`/download/`. A public `/cli/` page linked from the site footer MUST demonstrate
supported commands and link to the download listing and the Help guide. The Help
guide MUST cover installation, scoped Desktop and Server connections, and
creating and selecting named contexts on CLI versions that support them.
The CLI page MUST show syntax-highlighted, copyable shell examples and name
the installed executable and command link paths in macOS and Linux tabs.
Installation steps MUST be presented as an ordered timeline. Documentation terminal frames
MUST connect the header to the code, place the copy action at the right of
the header. Documentation code blocks MUST wrap long lines within the viewport.
The Create a vault guide MUST frame the launcher controls without its empty
lower area, using both reviewed theme variants.

The homepage MUST present Notes, Graph, Tasks, Notebook and Beancount in a single keyboard-operable
workspace preview. Each view uses a reviewed, theme-matched capture at the
same 3:2 aspect ratio and a compact caption that keeps the preview steady
when switching tabs. The preview MUST use tabs when space permits and a labeled
dropdown on narrower screens, preserving the selected view when resized.
Notes is the initial view. Illustrated feature cards MUST
explain Links, Graph, Tasks, Notebook, Bases and Beancount, link to their guides
or registry listings, and use equally sized frames with reviewed captures in both themes. The section MUST link to
the public Lapis plugin registry. The homepage MUST link to the
Lapis Discord channel, forum and developer docs from three Community cards,
with a separate link to the plugin registry. The site footer MUST group its
getting started, learning, resource and community links alongside the Lapis brand,
social links and copyright. The groups MUST reflow on small screens.

Help MUST group official plugin guides under an expandable First-party plugins
section and link to Docker deployment instructions from Help and Downloads.
The Docker guide MUST describe setup, credentials, persistent storage, HTTPS,
and upgrades. Developer docs MUST describe Rust service availability by host
and how plugins discover admitted operations. The service directory MUST link to
individual guides that describe entry points, request and response contracts,
permissions, availability, cleanup, and failure handling where applicable.
Core API guides MUST pair common tasks with TypeScript examples checked against
a named published API version. The first-plugin guide MUST provide a complete
local build and test walkthrough. Generated reference versions MUST remain
distinct from versions used to verify authored examples.
The build MUST generate `/llms.txt` and its text bundles from the published Help
and Developer docs. The index MUST highlight the plugin starter, implementation
checklist, host services, and API reference. The Developer home and marketing
footer MUST link to the index.

The authored plugin inventory MUST cover every plugin in the reviewed public
catalog and source manifests. Public guides MUST have an overview link,
navigation and a source-owned screenshot in both themes. Guides explicitly
withheld for unpublished plugins MUST stay out of the built site. The AI guide
MUST show Desktop AI. Catalog versions, source revisions and raw
metadata checksums MUST remain distinct. Private previews and parked packages
MUST NOT be presented as generally available installs. Coverage checks MUST run
offline during ordinary website validation. Retired shared `@lapis-notes/ai`
MUST be identified as retired rather than offered as an active catalog install.
Current AI guidance MUST point to Desktop-owned bundled/native functionality.
Historical source/media provenance MUST remain distinguishable from current
promotion; new shared-AI media imports MUST fail before writing assets.

Public guides MUST describe what readers can do, which versions support a
feature, and where to get help. Keep release qualification, internal inventory
reviews and publishing automation details in maintainer documentation.

The Markdown guides MUST pair copyable syntax with representative reading-mode
output for standard formatting and Lapis extensions. Examples MUST use the same
source for the snippet and the rendering, support both site themes, and require
no access to a visitor's vault. Distinguish built-in Markdown from settings and
plugin-dependent behavior. The callout guide MUST show custom and title-only
callouts, both initial fold states, nested blocks, and list callouts.

## Ownership

Website content and presentation live here. Notes owns API definitions and their
exporter; Desktop and plugin repositories own production capture scenes and
fixtures. No Lapis application runtime is bundled into this static website. Markdown
examples may use the published portable Mira preview and reviewed fixture data.

The local graph patch is explicitly requested. It preserves Map values and
normalizes style rules during upstream configuration merging. It is not gated
on upstream work or a new dependency release.

API source links MUST target a reviewed public GitHub commit. Local snapshot
provenance remains separate. Line anchors MUST use unchanged, unambiguous source
context; otherwise the link opens the verified public file without a line anchor.
