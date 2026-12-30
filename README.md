# Philosophia Itinerans

A static library for GitHub Pages with Bootstrap 5.3.3, plain JavaScript and UTF-8 JSON data. Philosophers have one JSON file per entry, listed in a manifest. No package install or build step.

## Preview in VS Code

Open this folder, then open index.html using Live Server. Alternatively, with Node.js 18+ run these commands from the VS Code terminal.

```sh
node tools/check.mjs
node tools/serve.mjs
```

Open http://127.0.0.1:8781/ and press Ctrl+C in the terminal to stop. Use an HTTP server because browsers restrict JSON requests on file URLs. Bootstrap CSS and its MIT licence are in assets/vendor.

## Edit the library

The authors, collections and writings files each hold a JSON array. Philosopher IDs are listed in data/philosophers/philosophers.json; each ID must have a matching data/philosophers/<id>.json file. Preserve IDs after publication because URLs and references depend on them. The philosopher index order determines display order. Run the checker before committing. It checks IDs, relationships and basic fields. It does not check historical accuracy or external links.

### Add a philosopher

Create data/philosophers/numenius.json with this object, then add "numenius" to data/philosophers/philosophers.json. Review all sample dates, affiliations and questions before publishing. Replace example prose with your own.

```json
{
  "id": "numenius",
  "name": "Numenius of Apamea",
  "aliases": ["Numenius", "Νουμήνιος"],
  "dates": "2nd century CE",
  "collections": ["graeca", "platonica"],
  "question": "How does Numenius distinguish the first and second gods?",
  "body": ["Your introduction.", "Your second paragraph."]
}
```

Visit #/philosophers/numenius. Add new collections in data/collections.json with id, title and description. Each collection page gathers people and writings automatically.

### Publish a local article

The existing 25 records use links to Philosophia Islamica. Some display titles are shortened. To republish, add a body array of plain-text paragraphs to the original record and keep its url for attribution. HTML and Markdown inside fields render as text. For an original essay, append a record like this to data/writings.json.

```json
{
  "id": "on-unity",
  "title": "On Unity",
  "authors": ["gemaledin-ismail"],
  "collections": ["platonica", "islamica"],
  "philosophers": ["plotinus", "al-kindi"],
  "body": ["First paragraph.", "Second paragraph."]
}
```

### Contributors and conversations

Add each writer once in data/authors.json with id, name, bio and optional HTTPS url. List all their IDs in authors for joint work. Each contributor has an automatic bibliography. Contributors can submit editorial changes by pull request. Only commit public material. This static site has no authentication or comment storage.

For future discussions, use a stable article ID as a thread key. A moderated external discussion link or a separate service can handle replies. For a large archive, move long bodies into individual files and load them on demand. For search indexing and per-page social cards, add a static HTML generator using the existing IDs before scaling up. Today the site uses JavaScript hash routes.

## Publish later

Copy the contents of this folder to the repository root, including .nojekyll. Enable GitHub Pages for the branch and root directory holding index.html. Relative URLs support a project subdirectory. Preview a direct link such as #/collections/islamica after publishing. No credentials or private drafts belong in this repository.
