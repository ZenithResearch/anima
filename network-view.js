import {assignments, channel, legacyProfiles, profiles, wallRevision} from './blue-hour/profiles.js';
import {createWall} from './blue-hour/wall.js';

const get = selector => document.querySelector(selector);
const search = get('#profile-search');
const directory = get('#directory');
const list = get('#profile-list');
const rental = get('#rental');
const form = get('#rental-form');
const legacy = get('#legacy-profile');
const viewport = get('#window');
const workspace = get('#workspace-link');
const status = get('#status');
const wall = createWall(viewport, selectSlot, closeSelection);
let active = null;
let leaving = false;
let searchOrigin = null;
history.scrollRestoration = 'manual';

const rows = new Map();
for (const person of profiles.values()) {
  const row = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.person = person.id;
  const discipline = document.createElement('small');
  discipline.textContent = [person.discipline, person.city].filter(Boolean).join(' · ');
  button.append(document.createTextNode(person.name), discipline);
  button.addEventListener('click', () => selectSlot(assignments.indexOf(person.id), button));
  row.append(button);
  rows.set(person.id, row);
  list.append(row);
}

function renderDirectory(params) {
  const query = (params.get('q') || '').trim().toLocaleLowerCase();
  const type = params.get('type');
  const typed = ['creator','creative','talent'].includes(type);
  let count = 0;
  for (const person of profiles.values()) {
    const visible = (!typed || person.type === type) &&
      [person.name, person.discipline, person.city].some(value => value.toLocaleLowerCase().includes(query));
    rows.get(person.id).hidden = !visible;
    if (visible) count++;
  }
  get('#no-results').hidden = count > 0;
  get('#results-status').textContent = count + (count === 1 ? ' example profile' : ' example profiles');
}

search.addEventListener('input', () => {
  const url = new URL(location.href);
  const query = search.value.trim();
  if (query) {
    searchOrigin ??= {camera:wall.camera, scroll:window.scrollY};
    url.searchParams.set('q',query);
  } else {
    url.searchParams.delete('q');
    if (searchOrigin) {
      wall.setCamera(searchOrigin.camera);
      window.scrollTo(0,searchOrigin.scroll);
      searchOrigin = null;
    }
  }
  history.replaceState(history.state,'',url);
  renderDirectory(url.searchParams);
});
function showSection() {
  if (location.hash === '#directory') {
    directory.scrollIntoView({block:'start'});
    get('#directory-title').focus({preventScroll:true});
  } else {
    window.scrollTo(0,0);
    search.focus({preventScroll:true});
  }
}

function navigateSection(hash) {
  if (location.hash !== hash) {
    const url = new URL(location.href);
    url.hash = hash;
    history.pushState(history.state,'',url);
  }
  showSection();
}

search.form.addEventListener('submit', event => {
  event.preventDefault();
  navigateSection('#directory');
});
for (const link of [get('.directory-link'), get('#return-search')]) {
  link.addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    navigateSection(link.hash);
  });
}

function selectSlot(index, source) {
  if (active || index < 0) return;
  const id = assignments[index];
  const url = new URL(location.href);
  url.hash = '';
  if (id !== null) url.searchParams.set('profile',id);
  const entry = {
    index, source:source.closest('#profile-list') ? 'directory' : 'wall',
    camera:wall.camera, scroll:window.scrollY,
  };
  history.pushState({...history.state, animaWall:entry},'',url);
  syncRoute();
}

function closeSelection() {
  if (!active || leaving) return;
  leaving = true;
  if (history.state?.animaWall || history.state?.animaNetworkProfile) {
    history.back();
  } else {
    const url = new URL(location.href);
    url.searchParams.delete('profile');
    history.replaceState(history.state,'',url);
    syncRoute();
  }
}

function setBackgroundInert(value) {
  directory.inert = value;
  get('.wall-header').inert = value;
}
function restore(previous) {
  active = null;
  setBackgroundInert(false);
  wall.setCamera(previous.camera);
  const id = assignments[previous.index];
  const source = previous.source === 'directory' ? rows.get(id)?.firstElementChild :
    previous.source === 'wall' ? get('[data-slot="'+previous.index+'"]') : search;
  wall.restoreFocus(source && !source.closest('[hidden]') ? source : search);
  window.scrollTo(0,previous.scroll);
  status.textContent = 'Returned to the wall.';
}

function showEnquiry(index) {
  const cam = channel(index);
  rental.querySelector('.rental-channel').textContent = cam + ' / NO SIGNAL';
  form.reset();
  form.elements.message.setCustomValidity('');
  get('#enquiry-status').textContent = 'Staging preview · Saved in this tab only.';
  try {
    const saved = JSON.parse(sessionStorage.getItem(enquiryKey(index)));
    if (saved) {
      form.elements.email.value = saved.email;
      form.elements.message.value = saved.message;
    }
  } catch { /* The form remains usable when tab storage is unavailable. */ }
  rental.showModal();
  form.elements.email.focus();
}

function syncRoute(sectionNavigation = false) {
  leaving = false;
  const params = new URLSearchParams(location.search);
  const draft = params.get('draft');
  const back = new URL('workspace.html', location.href);
  if (draft) back.searchParams.set('draft', draft);
  if (params.get('demo') === 'walkthrough') back.searchParams.set('demo', 'walkthrough');
  workspace.href = back.href;
  workspace.textContent = back.search ? 'Back to workspace ↗' : 'Workspace ↗';
  search.value = params.get('q') || '';
  renderDirectory(params);
  const id = params.get('profile');
  const entry = history.state?.animaWall;
  const index = id ? assignments.indexOf(id) :
    entry && assignments[entry.index] === null ? entry.index : -1;
  const old = legacyProfiles.find(person => person.id === id);

  if (rental.open) rental.close();
  if (legacy.open) legacy.close();
  if (index < 0 && !old) {
    if (active) {
      const previous = active;
      wall.close(() => {
        restore(previous);
        if (previous.source === 'direct' && location.hash === '#directory') showSection();
      });
    } else if (sectionNavigation || location.hash === '#directory' || location.hash === '#wall-title') {
      showSection();
    }
    if (id) {
      const url = new URL(location.href);
      url.searchParams.delete('profile');
      history.replaceState(history.state,'',url);
      status.textContent = 'Profile unavailable. Browse the creator directory.';
    }
    return;
  }

  active = entry?.index === index ? entry :
    {index, camera:wall.camera, scroll:window.scrollY, source:'direct'};
  setBackgroundInert(true);
  if (old) {
    legacy.querySelector('h2').textContent = old.name;
    legacy.querySelector('.detail').textContent = old.role + ' · ' + old.city;
    legacy.querySelector('.bio').textContent = old.bio;
    legacy.querySelector('.tags').textContent = old.tags.join(' · ');
    legacy.showModal();
    return;
  }
  wall.setCamera(active.camera);
  window.scrollTo(0,0);
  wall.open(index);
  if (assignments[index] === null) showEnquiry(index);
  else status.textContent = profiles.get(id).name + ' selected. Press Escape to return.';
}

function enquiryKey(index) { return 'anima:screen-enquiry:'+wallRevision+':'+index; }
form.elements.message.addEventListener('input', () => form.elements.message.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!rental.open || !active || assignments[active.index] !== null) return;
  const message = form.elements.message.value.trim();
  if (!message) {
    form.elements.message.setCustomValidity('Enter a message.');
    form.elements.message.reportValidity();
    return;
  }
  try {
    sessionStorage.setItem(enquiryKey(active.index), JSON.stringify({email:form.elements.email.value.trim(), message}));
    get('#enquiry-status').textContent = 'Enquiry saved for '+channel(active.index)+' in this tab.';
  } catch {
    get('#enquiry-status').textContent = 'This tab could not save your enquiry.';
  }
});
for (const dialog of [rental, legacy]) {
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeSelection(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) closeSelection(); });
}
get('#cancel-rental').addEventListener('click',closeSelection);
legacy.querySelector('button').addEventListener('click',closeSelection);
window.addEventListener('popstate', () => syncRoute(true));
syncRoute();
