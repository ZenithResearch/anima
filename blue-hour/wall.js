import {assignments, channel, geometry, portraitUrl, profiles} from './profiles.js';

function label(className, value) {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = value;
  return span;
}

function makeScreen(index) {
  const id = assignments[index];
  const node = document.createElement('button');
  node.type = 'button';
  node.className = 'camera-screen';
  node.dataset.slot = index;
  node.append(label('camera-label', channel(index)));
  if (id === null) {
    node.classList.add('idle-screen');
    node.setAttribute('aria-haspopup', 'dialog');
    node.setAttribute('aria-label', channel(index) + ', vacant. Open screen enquiry');
    node.append(label('signal-message', 'No Signal'));
    return {node};
  }

  const person = profiles.get(id);
  node.classList.add('creator');
  node.dataset.person = id;
  node.setAttribute('aria-label', channel(index) + ', view ' + person.name);
  node.setAttribute('aria-expanded', 'false');
  const info = label('info', '');
  info.append(label('name', person.name), label('role', person.discipline));
  const dismiss = label('dismiss', '×');
  dismiss.setAttribute('aria-hidden', 'true');
  node.append(info, dismiss);

  const src = portraitUrl(person.media);
  if (!src) {
    node.classList.add('missing-portrait');
    return {node};
  }
  const image = document.createElement('img');
  image.className = 'photo';
  image.alt = '';
  image.draggable = false;
  image.decoding = 'async';
  image.addEventListener('error', () => {
    image.hidden = true;
    node.classList.add('missing-portrait');
  }, {once: true});
  node.prepend(image);
  return {node, image, src};
}

export function createWall(viewport, select, dismiss) {
  const layer = viewport.querySelector('#wall');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, sx, sy, span;
  let camera = 0, destination = 0, selected = null, progress = 0;
  let frame = 0, last = 0, onReturn = null, restoringFocus = false;
  let gesture = null, dragged = false;
  const screens = geometry.map(([x,y,w,h,depth,slope], index) => {
    const screen = {...makeScreen(index), x,y,w,h,depth,slope,index};
    const {node} = screen;
    node.style.setProperty('--screen-depth', depth);
    node.style.zIndex = Math.round(depth * 100);
    node.addEventListener('focus', () => {
      if (selected || gesture || restoringFocus || !node.matches(':focus-visible')) return;
      const r = node.getBoundingClientRect(), v = viewport.getBoundingClientRect();
      if (r.left < v.left || r.right > v.right) setCamera(centerOf(screen));
    });
    layer.append(node);
    return screen;
  });
  function measure() {
    width = viewport.clientWidth;
    height = viewport.clientHeight;
    sy = height / 941;
    sx = Math.max(width / 1672, Math.min(sy, width / 580));
    span = width / sx;
    setCamera(camera);
  }
  function travel(screen) { return span < 1200 ? .64 + screen.depth * .39 : screen.depth; }
  function centerOf(screen) { return (screen.x + screen.w / 2 - 836) / travel(screen); }
  function clamp(value) {
    const centers = screens.map(centerOf);
    return Math.max(Math.min(...centers), Math.min(Math.max(...centers), value));
  }
  function setCamera(value) {
    destination = camera = clamp(value);
    schedule();
  }
  function pan(delta, immediate = false) {
    if (selected) return;
    destination = clamp(destination + delta);
    if (immediate) camera = destination;
    schedule();
  }
  function framing(screen) {
    const aspect = Math.max(.76, Math.min(1.22, screen.w * sx / (screen.h * sy)));
    const phone = width < 680;
    const w = Math.min(width * (phone ? .86 : .49), height * (phone ? .67 : .73) * aspect, Math.max(330, screen.w * sx * 1.45));
    const h = w / aspect;
    const source = width / 2 + (screen.x + screen.w / 2 - 836 - camera * travel(screen)) * sx;
    const margin = Math.max(w / 2 + 16, width * .29);
    const center = phone ? width / 2 : Math.max(margin, Math.min(width - margin, source));
    return {x:center-w/2, y:height*.53-h/2, w, h, center};
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  function draw(time) {
    frame = 0;
    const dt = Math.min(60, time - (last || time - 16));
    last = time;
    const target = selected && !onReturn ? 1 : 0;
    camera += (destination-camera) * (motion.matches ? 1 : 1-Math.exp(-dt/132));
    progress += (target-progress) * (motion.matches ? 1 : 1-Math.exp(-dt/182));
    if (Math.abs(camera-destination) < .04) camera = destination;
    if (Math.abs(target-progress) < .001) progress = target;
    const focus = progress * progress * (3 - 2*progress);
    const glassTravel = motion.matches ? 0 : camera * sx;
    viewport.style.setProperty('--focus-progress', focus);
    viewport.style.setProperty('--glass-shift', -glassTravel*.19 + 'px');
    viewport.style.setProperty('--light-shift', glassTravel*.07 + 'px');
    const box = selected && framing(selected);
    for (const s of screens) {
      let x = width/2 + (s.x - 836 - camera*travel(s))*sx;
      let y = s.y*sy, w = s.w*sx, h = s.h*sy, tilt = s.slope*sy;
      if (selected === s) {
        x += (box.x-x)*focus;
        y += (box.y-y)*focus;
        w += (box.w-w)*focus;
        h += (box.h-h)*focus;
        tilt *= 1-.76*focus;
      } else if (box && !motion.matches) {
        const drift = (.009 + s.depth*.022)*focus;
        x += (x+w/2-box.center)*drift;
        y += (y+h/2-height*.53)*drift;
      }
      if (s.image && !s.image.hasAttribute('src') && (s === selected || (x+w > 0 && x < width))) {
        s.image.src = s.src;
      }
      // Project the approved receding right edge after sizing the actual card.
      const q = h/(h-tilt*.78);
      const matrix = [q+x*(q-1)/w,(tilt*q+y*(q-1))/w,0,(q-1)/w,
        0,1,0,0, 0,0,1,0, x,y,0,1];
      s.node.style.width = w+'px';
      s.node.style.height = h+'px';
      s.node.style.transform = 'matrix3d('+matrix.join(',')+')';
    }
    if (onReturn && progress === 0) {
      const done = onReturn;
      resetSelection();
      done();
    }
    if (camera !== destination || progress !== target) schedule();
  }
  function resetSelection() {
    if (selected) {
      selected.node.classList.remove('active');
      selected.node.style.zIndex = Math.round(selected.depth*100);
      if (selected.node.dataset.person) selected.node.setAttribute('aria-expanded','false');
      selected.node.setAttribute('aria-label', selected.originalLabel);
    }
    selected = null;
    progress = 0;
    onReturn = null;
    for (const s of screens) s.node.inert = false;
  }
  function open(index) {
    resetSelection();
    selected = screens[index];
    destination = camera;
    const node = selected.node;
    selected.originalLabel = node.getAttribute('aria-label');
    node.classList.add('active');
    node.style.zIndex = 200;
    if (node.dataset.person) {
      const person = profiles.get(node.dataset.person);
      node.setAttribute('aria-label', person.name + ', ' + person.discipline + '. Close profile');
      node.setAttribute('aria-expanded','true');
    }
    for (const s of screens) s.node.inert = s !== selected;
    node.focus({preventScroll:true});
    schedule();
  }
  viewport.addEventListener('click', event => {
    if (dragged || onReturn) return;
    if (selected) { dismiss(); return; }
    const button = event.target.closest('button[data-slot]');
    if (button) select(Number(button.dataset.slot), button);
  });
  viewport.addEventListener('keydown', event => {
    if (event.key === 'Escape' && selected) {
      event.preventDefault();
      dismiss();
    } else if (!selected && ['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      pan(event.key === 'ArrowRight' ? 130 : -130);
    }
  });
  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || selected) return;
    dragged = false;
    gesture = {id:event.pointerId, x:event.clientX, y:event.clientY, last:event.clientX};
  });
  viewport.addEventListener('pointermove', event => {
    if (!gesture || event.pointerId !== gesture.id) return;
    if (!dragged) {
      const dx = Math.abs(event.clientX-gesture.x), dy = Math.abs(event.clientY-gesture.y);
      if (dy > 5 && dy > dx) { gesture = null; return; }
      if (dx < 5) return;
      viewport.setPointerCapture(event.pointerId);
      dragged = true;
      viewport.classList.add('dragging');
    }
    pan((gesture.last-event.clientX)/sx, true);
    gesture.last = event.clientX;
  });
  function release(event) {
    if (event.pointerId !== gesture?.id) return;
    gesture = null;
    viewport.classList.remove('dragging');
    setTimeout(() => { dragged = false; }, 0);
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) viewport.addEventListener(type, release);
  viewport.addEventListener('pointerleave', e => { if (!dragged) release(e); });
  viewport.addEventListener('wheel', event => {
    if (selected || event.ctrlKey || (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY))) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1;
    pan((event.deltaX || event.deltaY)*unit/sx);
  }, {passive:false});
  measure();
  new ResizeObserver(measure).observe(viewport);
  motion.addEventListener('change', schedule);
  return {
    open, setCamera, get camera() { return camera; },
    close(done) {
      if (!selected) { done(); return; }
      onReturn = done;
      selected.node.classList.remove('active');
      schedule();
    },
    restoreFocus(element) {
      restoringFocus = true;
      element.focus({preventScroll:true});
      restoringFocus = false;
    },
  };
}
