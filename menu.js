/* The menu at the top: one list open at a time; it closes on a click elsewhere and on Escape. Source: Whatababy/site/menu.js */
(function () {
  var d = document, top = d.querySelector('.top'), b = d.querySelector('.burger');
  if (!top || !b) return;
  var wide = window.matchMedia('(min-width: 1200px)');
  function lists() { return [].slice.call(top.querySelectorAll('details')); }
  function shut(but) { lists().forEach(function (x) { if (x !== but) x.open = false; }); }
  function menu(open) { top.classList.toggle('open', open); b.setAttribute('aria-expanded', open); }
  b.addEventListener('click', function () {
    var open = !top.classList.contains('open');
    shut(); menu(open);
    var on = top.querySelector('.group.on'); if (open && on) on.open = true;
  });
  lists().forEach(function (x) { x.addEventListener('toggle', function () { if (x.open) { shut(x); if (x.classList.contains('lang-menu')) menu(false); } }); });
  d.addEventListener('click', function (e) { if (!top.contains(e.target)) { shut(); menu(false); } else if (e.target.closest('.menu a')) { shut(); menu(false); } });
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var x = lists().filter(function (y) { return y.open; })[0];
    if (x && wide.matches) { x.open = false; x.querySelector('summary').focus(); }
    else if (top.classList.contains('open')) { shut(); menu(false); b.focus(); }
    else if (x) { x.open = false; x.querySelector('summary').focus(); }
  });
})();
