'use strict';

/* ==========================================================
   PHILOSOPHIA ITINERANS
   Main application

   Technologies:
   HTML, CSS, Bootstrap, Vanilla JavaScript and JSON
========================================================== */


/* ==========================================================
   1. APPLICATION CONFIGURATION
========================================================== */

const main = document.querySelector('main');

const db = {};

const headings = {
  philosophers: 'Philosophers',
  collections: 'Collections',
  writings: 'Writings',
  authors: 'Contributors'
};


/* ==========================================================
   2. GENERAL UTILITY FUNCTIONS
========================================================== */

/**
 * Return an array or an empty array.
 * Prevents errors when optional JSON fields are missing.
 */

const list = value => Array.isArray(value) ? value : [];


/**
 * Return the display name of an entry.
 */

const label = item => item.name || item.title || item.id;


/**
 * Retrieve an individual database entry.
 */

const get = (type, id) => {
  // Keep old links to the physician working after the two al-Rāzīs were separated.
  const key = type === 'philosophers' && id === 'al-razi' ? 'abu-bakr-al-razi' : id;
  return db[type].find(item => item.id === key);
};


/**
 * Resolve an array of IDs into database entries.
 */

const resolve = (type, ids) =>
  list(ids)
    .map(id => get(type, id))
    .filter(Boolean);


/**
 * Escape text before inserting it into HTML.
 */

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}


/**
 * Normalise search terms.
 * Allows searches such as "Kindi" to find "Kindī".
 */

function normalise(text) {
  return text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\p{M}ʿʾ’‘']/gu, '');
}


/**
 * Generate internal links from database IDs.
 */

function links(type, ids) {
  return resolve(type, ids)
    .map(item => `
      <a href="#/${type}/${esc(item.id)}">
        ${esc(label(item))}
      </a>
    `)
    .join(' · ');
}


/**
 * Generate an external HTTPS link.
 */

function external(url, title) {
  if (!/^https:\/\//i.test(url || '')) {
    return '';
  }

  return `
    <p>
      <a href="${esc(url)}">
        ${esc(title)} ↗
      </a>
    </p>
  `;
}


/**
 * Generate paragraphs from a JSON body array.
 */

function paragraphs(item) {
  return list(item.body)
    .map(p => `<p>${esc(p)}</p>`)
    .join('');
}


/* ==========================================================
   3. ENCYCLOPAEDIA AND ARTICLE RENDERER

   Supported JSON fields:

   fullName
   originalName
   epithet
   summary
   body
   sections
   bibliography
========================================================== */

function article(type, item) {

  const sections = list(item.sections);

  const bibliography = list(item.bibliography);

  const base = `#/${type}/${esc(item.id)}`;


  /* --------------------------------------------------------
     3.1. Table of contents
  -------------------------------------------------------- */

  const toc = sections.map(s => `
    <li>
      <a href="${base}/${esc(s.id)}">
        ${esc(s.title)}
      </a>
    </li>
  `);


  if (bibliography.length) {
    toc.push(`
      <li>
        <a href="${base}/bibliography">
          Bibliography
        </a>
      </li>
    `);
  }


  /* --------------------------------------------------------
     3.2. Complete article
  -------------------------------------------------------- */

  return `
    <article class="philosopher-article">

      ${item.fullName
      ? `
            <p class="full-name">
              ${esc(item.fullName)}
            </p>
          `
      : ''
    }

      ${item.originalName
      ? `
            <p class="original-name" dir="auto">
              ${esc(item.originalName)}
            </p>
          `
      : ''
    }

      ${item.epithet
      ? `
            <p class="epithet">
              ${esc(item.epithet)}
            </p>
          `
      : ''
    }

      ${item.summary
      ? `
            <p class="article-summary">
              ${esc(item.summary)}
            </p>
          `
      : ''
    }


      ${paragraphs(item)}


      ${toc.length
      ? `
            <aside class="article-toc">

              <h2>Contents</h2>

              <ol>
                ${toc.join('')}
              </ol>

            </aside>
          `
      : ''
    }


      ${sections.map((s, index) => `

        <section
          class="article-section"
          id="section-${esc(s.id)}"
          tabindex="-1"
        >

          <h2>
            ${index + 1}. ${esc(s.title)}
          </h2>

          ${paragraphs(s)}

        </section>

      `).join('')}


      ${bibliography.length
      ? `
            <section
              class="article-section bibliography"
              id="section-bibliography"
              tabindex="-1"
            >

              <h2>Bibliography</h2>

              ${bibliography.map(group => `

                <h3>
                  ${esc(group.category)}
                </h3>

                <ul>

                  ${list(group.entries).map(entry => `

                    <li>
                      ${esc(entry)}
                    </li>

                  `).join('')}

                </ul>

              `).join('')}

            </section>
          `
      : ''
    }

    </article>
  `;
}


/* ==========================================================
   4. DIRECTORY AND LIST RENDERERS
========================================================== */


/**
 * Generate a list of entries.
 */

function rows(type, items) {

  if (!items.length) {
    return `
      <p>
        No matching entries found.
      </p>
    `;
  }

  return items.map(item => {

    const subtitle =
      item.dates ||
      item.description ||
      item.bio ||
      resolve('authors', item.authors)
        .map(label)
        .join(', ');

    return `
      <a
        class="entry"
        href="#/${type}/${esc(item.id)}"
      >

        <span>
          ${esc(label(item))}
        </span>

        <small>
          ${esc(subtitle)}
        </small>

        <b aria-hidden="true">
          ↗
        </b>

      </a>
    `;

  }).join('');
}


/**
 * Generate a section containing related entries.
 */

function section(type, items) {

  if (!items.length) {
    return '';
  }

  return `
    <h2>${headings[type]}</h2>

    ${rows(type, items)}
  `;
}


/* ==========================================================
   5. HOMEPAGE
========================================================== */

function home() {


  /* --------------------------------------------------------
     Geometric decorative illustration
  -------------------------------------------------------- */

  const circles = Array.from(
    { length: 24 },
    (_, i) => `
      <circle
        cx="200"
        cy="112"
        r="88"
        transform="rotate(${i * 15} 200 200)"
      />
    `
  ).join('');


  /* --------------------------------------------------------
     Homepage content
  -------------------------------------------------------- */

  return `

    <section class="hero">

      <div>

        <div class="eyebrow">
          An independent philosophical library
        </div>

        <h1>
          Philosophia<br>
          <i>Itinerans</i>
        </h1>

        <p>
          Follow a question from Athens to Baghdad and beyond. Explore the philosophers and texts that carried it across languages and centuries.
        </p>

        <a
          class="btn btn-light"
          href="#/philosophers"
        >
          Browse philosophers &nbsp; →
        </a>

      </div>


      <svg
        viewBox="0 0 400 400"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >

        <circle
          cx="200"
          cy="200"
          r="193"
          stroke-dasharray="1 5"
          stroke-width="6"
        />

        <circle
          cx="200"
          cy="200"
          r="184"
        />

        ${circles}

        <circle
          cx="200"
          cy="200"
          r="60"
        />

        <circle
          cx="200"
          cy="200"
          r="5"
          fill="currentColor"
        />

      </svg>

    </section>


    <div class="bar">

      <h2>Collections</h2>

      <a href="#/writings">
        All writings →
      </a>

    </div>


    ${rows('collections', db.collections)}

  `;
}


/* ==========================================================
   6. CATALOGUE AND SEARCH ENGINE

   Handles:

   Philosophers
   Collections
   Writings
   Contributors
========================================================== */

function catalogue(type) {

  const canFilter =
    type === 'philosophers' ||
    type === 'writings';


  /* --------------------------------------------------------
     6.1. Catalogue interface
  -------------------------------------------------------- */

  main.innerHTML = `

    <h1>
      ${headings[type]}
    </h1>


    <div class="filters">

      <input
        id="query"
        type="search"
        class="form-control"
        placeholder="Search ${headings[type].toLowerCase()}…"
        aria-label="Search"
      >


      ${canFilter
      ? `
            <select
              id="group"
              class="form-select"
              aria-label="Collection"
            >

              <option value="">
                All collections
              </option>

              ${db.collections.map(c => `

                <option value="${esc(c.id)}">
                  ${esc(c.title)}
                </option>

              `).join('')}

            </select>
          `
      : ''
    }

    </div>


    <p
      class="eyebrow"
      id="counter"
      role="status"
    ></p>


    <div id="results"></div>

  `;


  /* --------------------------------------------------------
     6.2. Search controls
  -------------------------------------------------------- */

  const input = main.querySelector('#query');

  const filter = main.querySelector('#group');


  /* --------------------------------------------------------
     6.3. Search index

     Created once when the catalogue opens.
  -------------------------------------------------------- */

  const index = db[type].map(item => ({

    item,

    text: normalise([

      label(item),

      item.id,

      item.dates,

      item.fullName,

      item.originalName,

      item.epithet,

      ...list(item.aliases),

      ...resolve('authors', item.authors)
        .map(label)

    ].join(' '))

  }));


  /* --------------------------------------------------------
     6.4. Update search results
  -------------------------------------------------------- */

  function update() {

    const query = normalise(
      input.value.trim()
    );

    const group = filter?.value;


    const matches = index

      .filter(({ item, text }) => {

        const matchesCollection =
          !group ||
          list(item.collections).includes(group);

        const matchesSearch =
          text.includes(query);

        return matchesCollection && matchesSearch;

      })

      .map(result => result.item);


    main.querySelector('#counter').textContent =
      `${matches.length} of ${index.length}`;


    main.querySelector('#results').innerHTML =
      rows(type, matches);

  }


  /* --------------------------------------------------------
     6.5. Search event listeners
  -------------------------------------------------------- */

  input.addEventListener('input', update);

  filter?.addEventListener('change', update);

  update();
}


/* ==========================================================
   7. INDIVIDUAL ENTRY PAGES
========================================================== */

function detail(type, item) {


  /* --------------------------------------------------------
     7.1. Shared page heading
  -------------------------------------------------------- */

  const top = `

    <a href="#/${type}">
      ← ${headings[type]}
    </a>

    <h1>
      ${esc(label(item))}
    </h1>

  `;


  /* --------------------------------------------------------
     7.2. Find related writings
  -------------------------------------------------------- */

  const related = db.writings.filter(
    writing => list(writing[type]).includes(item.id)
  );


  /* --------------------------------------------------------
     7.3. Collection links
  -------------------------------------------------------- */

  const categories = links(
    'collections',
    item.collections
  );


  /* --------------------------------------------------------
     7.4. Render the appropriate page
  -------------------------------------------------------- */

  switch (type) {


    /* ------------------------------------------------------
       COLLECTION PAGE
    ------------------------------------------------------ */

    case 'collections': {

      const people = db.philosophers.filter(
        philosopher =>
          list(philosopher.collections).includes(item.id)
      );

      return `

        ${top}

        <p>
          ${esc(item.description)}
        </p>

        ${section('philosophers', people)}

        ${section('writings', related)}

      `;
    }


    /* ------------------------------------------------------
       CONTRIBUTOR PAGE
    ------------------------------------------------------ */

    case 'authors': {

      return `

        ${top}

        <p>
          ${esc(item.bio)}
        </p>

        ${external(item.url, 'Website')}

        ${section('writings', related)}

      `;
    }


    /* ------------------------------------------------------
       PHILOSOPHER PAGE
    ------------------------------------------------------ */

    case 'philosophers': {

      const names = [

        item.dates,

        ...list(item.aliases)

      ].filter(Boolean);


      return `

        ${top}


        <p>

          ${names.map(name => `
            <bdi>${esc(name)}</bdi>
          `).join(' · ')}

        </p>


        <div>
          ${categories}
        </div>


        ${item.question
          ? `
              <blockquote>
                ${esc(item.question)}
              </blockquote>
            `
          : ''
        }


        ${article(type, item)}


        ${section('writings', related)}

      `;
    }


    /* ------------------------------------------------------
       WRITING / ESSAY PAGE
    ------------------------------------------------------ */

    case 'writings': {

      const authors = links(
        'authors',
        item.authors
      );


      const local =
        list(item.body).length ||
        list(item.sections).length;


      const relatedPhilosophers = resolve(
        'philosophers',
        item.philosophers
      );


      return `

        ${top}


        ${authors
          ? `
              <p>
                By ${authors}
              </p>
            `
          : ''
        }


        ${article(type, item)}


        ${external(
          item.url,
          local
            ? 'Original publication'
            : 'Read the full article'
        )}


        <p>
          ${categories}
        </p>


        ${section(
          'philosophers',
          relatedPhilosophers
        )}

      `;
    }

  }
}


/* ==========================================================
   8. ROUTING AND NAVIGATION

   URL examples:

   #/
   #/philosophers
   #/philosophers/al-kindi
   #/philosophers/al-kindi/unity
   #/philosophers/al-kindi/bibliography

   #/collections
   #/collections/islamica
   #/collections/platonica

   #/writings
   #/writings/example-article

   #/authors
   #/authors/gemaledin-ismail
========================================================== */

function render() {


  /* --------------------------------------------------------
     8.1. Read the current URL
  -------------------------------------------------------- */

  const [type, id, sectionId] =
    location.hash.startsWith('#/')

      ? location.hash
        .slice(2)
        .split('/')

      : [];


  const valid = Object.hasOwn(
    headings,
    type
  );


  const item =
    valid && id
      ? get(type, id)
      : null;


  let title = '';


  /* --------------------------------------------------------
     8.2. Homepage
  -------------------------------------------------------- */

  if (!type) {

    main.innerHTML = home();

  }


  /* --------------------------------------------------------
     8.3. Catalogue pages
  -------------------------------------------------------- */
  else if (type === 'podcast') {

    title = 'Podcast';

    main.innerHTML = `

      <h1>Podcast</h1>

      <p>
        The Philosophia Islamica Podcast explores
        philosophy in the Islamic world, its Greek
        inheritance and its intellectual legacy.
      </p>

      <a
        class="btn btn-outline-dark"
        href="https://philosophiaislamica.substack.com/p/welcome-to-the-philosophia-islamica"
        target="_blank"
        rel="noopener noreferrer"
      >
        Listen on Substack ↗
      </a>

    `;

  }

  else if (valid && !id) {

    title = headings[type];

    catalogue(type);

  }


  /* --------------------------------------------------------
     8.4. Individual entries
  -------------------------------------------------------- */

  else if (item) {

    title = label(item);

    main.innerHTML = detail(type, item);

  }


  /* --------------------------------------------------------
     8.5. Entry not found
  -------------------------------------------------------- */

  else {

    title = 'Entry not found';

    main.innerHTML = `

      <h1>Entry not found</h1>

      <p>
        The requested entry could not be located.
      </p>

      <a href="#/">
        Return home
      </a>

    `;

  }


  /* --------------------------------------------------------
     8.6. Browser title
  -------------------------------------------------------- */

  document.title = title

    ? `${title} · Philosophia Itinerans`

    : 'Philosophia Itinerans';


  /* --------------------------------------------------------
     8.7. Active navigation link
  -------------------------------------------------------- */

  document
    .querySelectorAll('header nav a')
    .forEach(a => {

      if (a.hash === '#/' + type) {

        a.setAttribute(
          'aria-current',
          'page'
        );

      } else {

        a.removeAttribute(
          'aria-current'
        );

      }

    });


  /* --------------------------------------------------------
     8.8. Table of contents navigation
  -------------------------------------------------------- */

  const destination =
    sectionId &&
    document.getElementById(
      'section-' + sectionId
    );


  if (destination) {

    destination.focus({
      preventScroll: true
    });

    destination.scrollIntoView({
      block: 'start'
    });

  } else {

    main.focus({
      preventScroll: true
    });

    window.scrollTo(0, 0);

  }

}


/* ==========================================================
   9. DATABASE INITIALISATION
========================================================== */


/* ----------------------------------------------------------
   9.1. General JSON loader
---------------------------------------------------------- */

async function loadJSON(path, fallback) {

  const response = await fetch(path, {
    cache: 'no-cache'
  });

  if (response.status === 404 && fallback) return fallback();

  if (!response.ok) {
    throw new Error(
      `${path} — HTTP ${response.status}`
    );
  }

  try {

    return await response.json();

  } catch (error) {

    throw new Error(
      `${path} — Invalid JSON: ${error.message}`
    );

  }

}


/* ----------------------------------------------------------
   9.2. Load an individual philosopher
---------------------------------------------------------- */

async function loadPhilosopher(id, directory) {

  const path = `${directory}/${id}.json`;

  try {

    const philosopher = await loadJSON(path);

    if (
      !philosopher ||
      typeof philosopher !== 'object' ||
      Array.isArray(philosopher)
    ) {
      throw new Error(
        `${path} — Invalid philosopher object`
      );
    }

    if (philosopher.id !== id) {
      throw new Error(
        `${path} — Expected ID "${id}", found "${philosopher.id}"`
      );
    }

    return philosopher;

  } catch (error) {

    console.warn(
      `⚠️ Skipped philosopher: ${id}`,
      error.message
    );

    return null;

  }

}


/* ----------------------------------------------------------
   9.3. Load the philosopher catalogue
---------------------------------------------------------- */

async function loadPhilosophers() {

  // Use the same directory for the index and all its entries.
  let directory = './philosophers';
  const manifest = () => directory + '/philosophers.json';
  const index = await loadJSON(manifest(), () => {
    directory = './data/philosophers';
    return loadJSON(manifest());
  });

  if (!Array.isArray(index)) {

    throw new Error(
      `${manifest()} — Expected an array of philosopher IDs`
    );

  }


  /* Remove duplicate and invalid IDs while preserving order */

  const ids = [...new Set(

    index.filter(id => {

      const valid =
        typeof id === 'string' &&
        /^[a-z0-9-]+$/.test(id);

      if (!valid) {
        console.warn('Invalid philosopher ID:', id);
      }

      return valid;

    })

  )];


  /* Load entries in batches */

  const philosophers = [];

  const batchSize = 15;

  for (let i = 0; i < ids.length; i += batchSize) {

    const batch = ids.slice(i, i + batchSize);

    const results = await Promise.all(
      batch.map(id => loadPhilosopher(id, directory))
    );

    philosophers.push(
      ...results.filter(Boolean)
    );

  }


  /* Database statistics */

  console.log(
    `📚 Philosophers loaded: ${philosophers.length}/${ids.length}`
  );

  const missing = ids.length - philosophers.length;

  if (missing > 0) {

    console.warn(
      `⚠️ ${missing} philosopher files could not be loaded.`
    );

  }

  return philosophers;

}


/* ----------------------------------------------------------
   9.4. Load standard JSON databases
---------------------------------------------------------- */

async function loadDatabase(type) {

  try {

    if (type === 'philosophers') {
      return await loadPhilosophers();
    }

    const path = `./data/${type}.json`;

    const data = await loadJSON(path);

    if (!Array.isArray(data)) {
      throw new Error(
        `${path} — Expected a JSON array`
      );
    }

    console.log(
      `✅ ${type}: ${data.length} entries loaded`
    );

    return data;

  } catch (error) {

    console.error(
      `❌ Failed to load ${type}:`,
      error.message
    );

    return [];

  }

}


/* ----------------------------------------------------------
   9.5. Start application
---------------------------------------------------------- */

async function start() {

  console.log('Initialising Philosophia Itinerans...');


  /* Initialise database arrays */

  db.philosophers = [];
  db.collections = [];
  db.writings = [];
  db.authors = [];


  /* Loading message */

  main.innerHTML = `

    <div class="text-center py-5">

      <div
        class="spinner-border"
        role="status"
        aria-label="Loading"
      ></div>

      <p class="mt-3">
        Loading Philosophia Itinerans...
      </p>

    </div>

  `;


  /* Load databases independently */

  const types = Object.keys(headings);

  await Promise.all(

    types.map(async type => {

      db[type] = await loadDatabase(type);

    })

  );


  /* Check whether any database loaded */

  const totalEntries = types.reduce(
    (total, type) => total + db[type].length,
    0
  );

  if (totalEntries === 0) {

    throw new Error(
      'No database entries could be loaded. Check your JSON paths and Live Server.'
    );

  }


  /* Console statistics */

  console.table({

    Philosophers: db.philosophers.length,

    Collections: db.collections.length,

    Writings: db.writings.length,

    Contributors: db.authors.length

  });


  /* Accessibility */

  document
    .querySelector('.skip')
    ?.addEventListener('click', event => {

      event.preventDefault();

      main.focus();

    });


  /* Navigation */

  window.addEventListener(
    'hashchange',
    render
  );


  /* Initial page rendering */

  render();

  console.log('✅ Philosophia Itinerans is ready.');

}


/* ==========================================================
   10. APPLICATION ERROR HANDLING
========================================================== */

start().catch(error => {

  console.error(
    'Application error:',
    error
  );

  main.innerHTML = `

    <div class="alert alert-danger mt-4">

      <h2>Unable to load the library</h2>

      <p>${esc(error.message)}</p>

      <p>
        Check your browser console for further information.
      </p>

      <button
        class="btn btn-outline-dark"
        onclick="location.reload()"
      >
        Try again
      </button>

    </div>

  `;

});