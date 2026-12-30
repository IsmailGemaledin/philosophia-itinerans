import {existsSync, readdirSync, readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const keys = {
  philosophers:['name','question','dates'],
  collections:['title','description'],
  authors:['name','bio'],
  writings:['title']
};
const db = {};
for (const type of Object.keys(keys)) {
  let list;
  if (type === 'philosophers') {
    const root = new URL('../philosophers/', import.meta.url);
    const directory = existsSync(new URL('philosophers.json', root))
      ? root : new URL('../data/philosophers/', import.meta.url);
    const ids = JSON.parse(readFileSync(new URL('philosophers.json', directory)));
    assert(Array.isArray(ids) && ids.every(id => typeof id === 'string' && /^[a-z0-9-]+$/.test(id)), 'Philosopher index must be an array of IDs');
    assert.equal(new Set(ids).size, ids.length, 'Duplicate philosopher ID in index');
    const files = readdirSync(directory)
      .filter(file => file.endsWith('.json') && file !== 'philosophers.json')
      .map(file => file.slice(0, -5))
      .sort();
    assert.deepEqual([...ids].sort(), files, 'Philosopher index and individual files must match');
    list = ids.map(id => JSON.parse(readFileSync(new URL(id + '.json', directory))));
    list.forEach((x, i) => assert.equal(x.id, ids[i], 'Philosopher file ID must match index: ' + ids[i]));
  } else {
    list = JSON.parse(readFileSync(new URL('../data/' + type + '.json', import.meta.url)));
  }
  db[type] = new Map();
  for (const x of list) {
    assert(/^[a-z0-9-]+$/.test(x.id) && x.id && !db[type].has(x.id), 'Check ID in '+type+': '+x.id);
    for(const k of keys[type]) assert(typeof x[k] === 'string' && x[k].trim(), x.id+' needs '+k);
    if(x.url) assert(new URL(x.url).protocol === 'https:',x.id);
    for(const k of ['body','aliases']) {
      if(k in x || (type==='philosophers' && k==='aliases')) {
        assert(Array.isArray(x[k]) && x[k].every(p=>typeof p === 'string'),x.id+' needs string array '+k);
      }
    }
    db[type].set(x.id,x);
  }
  console.log(type, list.length);
}
for (const type of ['philosophers','writings']) {
  for (const x of db[type].values()) {
    if(type==='writings') assert(x.authors?.length && (x.url || x.body?.length), x.id+' needs author and body or URL');
    for (const k of type==='writings'?['authors','philosophers','collections']:['collections']) {
      assert(Array.isArray(x[k]),x.id+' needs '+k);
      for(const id of x[k]) assert(db[k].has(id),x.id+' references unknown '+k+' ID '+id);
    }
  }
}
console.log('Catalogue OK');
