// Fade the page in once it has loaded.
addEventListener('load', () => setTimeout(() => document.body.classList.remove('is-loading'), 100));

// Fade parts in the first time they scroll into view.
// from: start offset, time: ms, delay: ms, edge: how far into the screen (0.25 = a quarter) it must be.
const styles = {
  'down':   { from: '-0.9rem',   time: 1000, delay: 0,   edge: 0 },
  'up':     { from: '0.9rem',    time: 875,  delay: 0,   edge: 0.25 },
  'up-big': { from: '1.6875rem', time: 1000, delay: 0,   edge: 0.25 },
  'items':  { from: '0.375rem',  time: 1250, delay: 250, edge: 0, stagger: 125 },
};

let waiting = [...document.querySelectorAll('[data-show]')].map(box => {
  const style = styles[box.dataset.show];
  const parts = style.stagger ? [...box.querySelectorAll('li')] : [box];
  parts.forEach(p => { p.style.opacity = 0; p.style.transform = `translateY(${style.from})`; });
  return { box, style, parts };
});

function show({ style, parts }) {
  parts.forEach((p, i) => {
    const delay = style.delay + i * (style.stagger || 0);
    p.style.transition = `opacity ${style.time}ms ease ${delay}ms, transform ${style.time}ms ease ${delay}ms`;
    p.style.opacity = 1;
    p.style.transform = 'none';
    // Hand control back to the stylesheet so hover effects work.
    setTimeout(() => { p.style.transition = p.style.transform = ''; }, (style.time + delay) * 2);
  });
}

function check() {
  const h = document.documentElement.clientHeight;
  const atEnd = pad => scrollY + h >= document.body.scrollHeight - pad;
  waiting = waiting.filter(item => {
    const r = item.box.getBoundingClientRect();
    const pad = h * item.style.edge;
    const top = scrollY <= pad ? 0 : pad;
    const bottom = atEnd(pad) ? h : h - pad;
    if (r.bottom < top || r.top > bottom) return true;
    show(item);
    return false;
  });
}
['load', 'resize', 'scroll'].forEach(e => addEventListener(e, check));
