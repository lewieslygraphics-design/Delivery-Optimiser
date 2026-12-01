// Tiny IndexedDB wrapper. Everything lives on this device: a `jobs` store and a
// `photos` store (full-size + thumbnail blobs, indexed by jobId).

const DB_NAME = 'house-jobs';
const DB_VERSION = 1;
let dbPromise;

function openDB() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('jobs')) {
          db.createObjectStore('jobs', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('photos')) {
          db.createObjectStore('photos', { keyPath: 'id' }).createIndex('jobId', 'jobId');
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

const asPromise = (req) =>
  new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const completion = (tx) =>
  new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(tx.error || new Error('Save failed'));
  });

async function read(store, fn) {
  const db = await openDB();
  return asPromise(fn(db.transaction(store, 'readonly').objectStore(store)));
}

async function write(stores, fn) {
  const db = await openDB();
  const tx = db.transaction(stores, 'readwrite');
  fn(tx);
  return completion(tx);
}

export const getAllJobs = () => read('jobs', (s) => s.getAll());
export const getAllPhotos = () => read('photos', (s) => s.getAll());
export const getPhoto = (id) => read('photos', (s) => s.get(id));
export const countPhotos = () => read('photos', (s) => s.count());

export const putJob = (job) => write('jobs', (tx) => tx.objectStore('jobs').put(job));

// Save a job plus any photo changes in one atomic transaction.
export const saveJob = (job, addedPhotos = [], removedPhotoIds = []) =>
  write(['jobs', 'photos'], (tx) => {
    tx.objectStore('jobs').put(job);
    const photos = tx.objectStore('photos');
    addedPhotos.forEach((p) => photos.put(p));
    removedPhotoIds.forEach((id) => photos.delete(id));
  });

export const deleteJob = (id) =>
  write(['jobs', 'photos'], (tx) => {
    tx.objectStore('jobs').delete(id);
    const photos = tx.objectStore('photos');
    photos.index('jobId').getAllKeys(id).onsuccess = (e) => {
      e.target.result.forEach((key) => photos.delete(key));
    };
  });

export const importAll = (jobs, photos) =>
  write(['jobs', 'photos'], (tx) => {
    const js = tx.objectStore('jobs');
    const ps = tx.objectStore('photos');
    jobs.forEach((j) => js.put(j));
    photos.forEach((p) => ps.put(p));
  });

export const clearAll = () =>
  write(['jobs', 'photos'], (tx) => {
    tx.objectStore('jobs').clear();
    tx.objectStore('photos').clear();
  });
