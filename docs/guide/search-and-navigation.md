# Search and navigate current Scarp Docs

Search is a **local, English/Hindi-aware documentation feature**. The browser downloads a static index from this site; it does not send your query to a third-party search service. The index includes **current published compiler documentation only**. Retired release documents still have their original bookmarked URLs but are excluded from active search, navigation and the sitemap.

## Start a search

1. Select **Search documentation**, press **Ctrl+K** on Windows/Linux, press **⌘+K** on macOS, or use the **/** shortcut when not typing in a field.
2. Type a keyword, phrase, CLI command or error code (for example `E0063`).
3. Use the **Documentation section** dropdown to restrict results to Getting started, Reference, Published releases or another available section.
4. Press **↓**/**↑** to focus results, **Enter** to open the selected link, or **Esc** to close the dialog. **Tab** and **Shift+Tab** also work.

The section dropdown is keyboard-accessible and never clears your query. The visible result count and empty-result message are announced through a status region. Search matches the language of the current page; switch between **English / हिन्दी** in the site navigation to search the other locale.

## Query operators

Each positive term must match. Prefix a term with `-` to exclude results containing it. A pair of quotation marks searches a contiguous phrase. Field prefixes narrow where the term is matched:

| Search | Meaning |
| --- | --- |
| `tensor gradient` | Both terms must appear |
| `"native executable"` | Exact phrase in the indexed text |
| `E0063 -decimal` | Include the error code, exclude decimal references |
| `title:tensor` | Look in page titles |
| `body:Lifetime` | Look in page content |
| `section:guide` | Look within the Getting started section |
| `in:reference` | Alias for `section:reference` |

You can combine a section dropdown with a query such as `body:array`. Both constraints apply. Filters are case-insensitive, support Hindi text and preserve literal punctuation in identifiers such as `C++`. Extremely long input is bounded rather than producing an unbounded search. A search containing only exclusions returns no results.

## Release accuracy and offline use

Use the [current Scarp guide](/guide/current), [current reference](/reference/current), [official installation guide](/guide/install-latest), and [latest published compiler downloads](/releases/v0.0.8-alpha.2) to verify commands before running them. Search is not a compiler or a source-code interpreter; it cannot check your installed binary. Historical tutorials cannot be found through current search.

Once the site and local index are loaded, query evaluation runs entirely in the browser. If JavaScript or the local index fails to load, follow the current guide links directly. Search does not require clipboard access.

## Accessibility and verification

The dialog supports keyboard open/close, the section selector, result-link navigation, and focus restoration when closed from its trigger. The English and Hindi browser tests cover keyboard interaction, search-scope filtering, small screens and reduced-motion settings. **Automated tests do not replace a manual assistive-technology review or imply WCAG certification.**

Read the [Hindi search guide](/hi/guide/search-and-navigation).
