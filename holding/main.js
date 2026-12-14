/* Threefold holding page.
   Two jobs: keep the copyright year current, and open one "What we do" row at a time.
   The look and the animation live in styles.css; this only sets which row is open. */

(function () {
  'use strict';

  // ---------- Copyright year ----------
  // The page says 2026 in its HTML. From 2027 on, show the current year instead.
  var yearEl = document.querySelector('[data-year]');
  var thisYear = new Date().getFullYear();
  if (yearEl && thisYear > 2026) {
    yearEl.textContent = String(thisYear);
  }

  // ---------- "What we do" rows ----------
  var list = document.querySelector('.services__list');
  if (!list) return;

  var rows = Array.prototype.slice.call(list.querySelectorAll('.service'));
  var buttons = rows.map(function (row) {
    return row.querySelector('.service__button');
  });

  var openRow = null; // the row that is open, if any
  var openedBy = null; // 'hover', 'keyboard' or 'tap'
  var hoveredRow = null; // the row under the mouse, if any
  var lastPointer = null; // the kind of pointer that pressed a row most recently

  function setOpen(row, by) {
    rows.forEach(function (r, i) {
      var isOpen = r === row;
      r.classList.toggle('is-open', isOpen);
      buttons[i].setAttribute('aria-expanded', String(isOpen));
    });
    openRow = row;
    openedBy = row ? by : null;
  }

  // The row holding keyboard focus (a row focused by a click or tap doesn't count).
  function keyboardRow() {
    var el = document.activeElement;
    if (el && list.contains(el) && el.matches(':focus-visible')) {
      return el.closest('.service');
    }
    return null;
  }

  rows.forEach(function (row, i) {
    var button = buttons[i];

    // Mouse: hovering a row opens it. Touches are ignored here; they toggle below.
    row.addEventListener('pointerenter', function (event) {
      if (event.pointerType !== 'mouse') return;
      hoveredRow = row;
      setOpen(row, 'hover');
    });

    button.addEventListener('pointerdown', function (event) {
      lastPointer = event.pointerType;
    });

    button.addEventListener('click', function (event) {
      var pointer = lastPointer;
      lastPointer = null;

      // A mouse click does nothing: the row is already open because it's hovered.
      if (event.detail !== 0 && pointer === 'mouse') {
        setOpen(row, 'hover');
        return;
      }

      // Enter, Space, a tap or a screen reader: toggle like an accordion.
      var by = event.detail === 0 ? 'keyboard' : 'tap';
      setOpen(openRow === row ? null : row, by);
    });

    // Keyboard: tabbing onto a row opens it, the same way hover does.
    button.addEventListener('focus', function () {
      if (button.matches(':focus-visible')) setOpen(row, 'keyboard');
    });
  });

  // Mouse leaves the list: close, unless the keyboard is on a row.
  list.addEventListener('pointerleave', function (event) {
    if (event.pointerType !== 'mouse') return;
    hoveredRow = null;
    if (openedBy === 'hover') setOpen(keyboardRow(), 'keyboard');
  });

  // Keyboard focus leaves the list: close, unless the mouse is on a row.
  // A row opened by a tap stays open until it's tapped again.
  list.addEventListener('focusout', function (event) {
    if (event.relatedTarget && list.contains(event.relatedTarget)) return;
    if (openedBy === 'keyboard') setOpen(hoveredRow, 'hover');
  });
})();
