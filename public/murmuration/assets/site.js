const bookButtons = document.querySelectorAll('[data-book-introduction]');
const intro = document.querySelector('#intro-dialog');
const introTitle = document.querySelector('#intro-title');
const form = document.querySelector('#intro-form');
const confirmation = document.querySelector('#intro-confirmation');
const textFields = form.querySelectorAll('input');

const findButtons = document.querySelectorAll('[data-find-credit-union]');
const member = document.querySelector('#member-dialog');
const memberTitle = document.querySelector('#member-title');
const memberProgress = document.querySelector('#member-progress');
const memberStart = document.querySelector('#member-start');
const memberOptions = memberStart.querySelectorAll('input[type="radio"]');
const memberError = document.querySelector('#member-error');
const memberSearch = document.querySelector('#member-search');
const memberQuery = document.querySelector('#member-query');
const memberSearchHint = document.querySelector('#member-search-hint');
const memberSearchFeedback = document.querySelector('#member-search-feedback');
const memberResult = document.querySelector('#member-result');
const memberResultName = document.querySelector('#member-result-name');
const memberResultPostcode = document.querySelector('#member-result-postcode');
const openMemberProfile = document.querySelector('#member-open-profile');
const memberProfile = document.querySelector('#member-profile');
const memberProfilePostcode = document.querySelector('#member-profile-postcode');
const openMemberJoining = document.querySelector('#member-how-to-join');
const memberJoining = document.querySelector('#member-joining');
const memberJoiningName = document.querySelector('#member-joining-name');
const memberScreens = member.querySelectorAll('[data-member-step]');

const sampleCreditUnion = {
  name: 'Harbourfield Credit Union',
  postcode: 'AB1 2CD',
  nameExample: 'Harbourfield'
};

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const phoneLayout = matchMedia('(max-width: 740px)');
const dialogAnimations = new WeakMap();
const dismissing = new WeakSet();

function presentChange(element) {
  if (reducedMotion.matches) return;
  element.getAnimations().forEach(animation => animation.cancel());
  element.animate(
    [{ opacity: .72, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration: 220, easing: 'cubic-bezier(.18,.75,.2,1)' }
  );
}

function moveDialog(dialog, opening) {
  const outside = phoneLayout.matches ? 'translateY(101%)' : 'translateX(101%)';
  const transform = opening ? [outside, 'none'] : [getComputedStyle(dialog).transform, outside];
  dialogAnimations.get(dialog)?.cancel();
  const animation = dialog.animate({ transform }, {
    duration: opening ? 350 : 240,
    easing: opening ? 'cubic-bezier(.16,.8,.22,1)' : 'cubic-bezier(.5,0,.75,.35)',
    fill: 'both'
  });
  dialogAnimations.set(dialog, animation);
  return animation;
}

function presentDialog(dialog, heading) {
  dialog.showModal();
  heading.focus();
  if (!reducedMotion.matches) {
    const animation = moveDialog(dialog, true);
    animation.finished.then(() => animation.cancel(), () => {});
  }
}

function dismissDialog(dialog) {
  if (dismissing.has(dialog)) return;
  if (reducedMotion.matches) {
    dialogAnimations.get(dialog)?.cancel();
    dialog.close();
    return;
  }
  dismissing.add(dialog);
  const animation = moveDialog(dialog, false);
  function finish() {
    dismissing.delete(dialog);
    dialog.close();
    animation.cancel();
  }
  animation.finished.then(finish, finish);
}

function resetIntroduction() {
  form.reset();
  textFields.forEach(field => field.setCustomValidity(''));
  form.hidden = false;
  confirmation.hidden = true;
  introTitle.textContent = 'Book an introduction';
}

bookButtons.forEach(button => {
  button.addEventListener('click', () => {
    resetIntroduction();
    button.focus({ preventScroll: true });
    presentDialog(intro, introTitle);
  });
});

textFields.forEach(field => {
  field.addEventListener('input', () => field.setCustomValidity(''));
});

form.addEventListener('submit', event => {
  event.preventDefault();
  textFields.forEach(field => {
    field.setCustomValidity(field.value.trim() ? '' : 'Fill in this field to continue.');
  });
  if (!form.reportValidity()) return;

  form.reset();
  form.hidden = true;
  confirmation.hidden = false;
  introTitle.textContent = 'Thanks for trying it';
  introTitle.focus();
  presentChange(confirmation);
});

intro.addEventListener('close', () => {
  if (!intro.open) resetIntroduction();
});

findButtons.forEach(button => {
  button.addEventListener('click', () => {
    resetMemberChoices();
    button.focus({ preventScroll: true });
    presentDialog(member, memberTitle);
  });
});

function setMemberError(show) {
  memberError.hidden = !show;
  memberOptions.forEach(option => {
    option.setAttribute('aria-invalid', String(show));
    if (show) option.setAttribute('aria-describedby', memberError.id);
    else option.removeAttribute('aria-describedby');
  });
}

function showMemberScreen(screen, heading) {
  memberTitle.textContent = heading;
  memberProgress.textContent = 'Step ' + screen.dataset.memberStep + ' of 4';
  memberScreens.forEach(panel => {
    panel.hidden = panel !== screen;
  });
}

function setMemberSearchFeedback(message = '', invalid = false) {
  memberSearchFeedback.textContent = message;
  memberQuery.setAttribute('aria-invalid', String(invalid));
  memberQuery.setAttribute('aria-describedby', invalid
    ? 'member-search-hint member-search-feedback'
    : 'member-search-hint');
}

function showMemberSearch() {
  setMemberSearchFeedback();
  showMemberScreen(memberSearch, 'Search credit unions');
  memberQuery.focus();
  presentChange(memberSearch);
}

function resetMemberChoices() {
  memberStart.reset();
  memberSearch.reset();
  setMemberError(false);
  setMemberSearchFeedback();
  showMemberScreen(memberStart, 'Find your credit union');
}

memberStart.addEventListener('change', () => setMemberError(false));
memberStart.addEventListener('submit', event => {
  event.preventDefault();
  const choice = memberStart.querySelector('input:checked');
  if (!choice) {
    setMemberError(true);
    memberOptions[0].focus();
    return;
  }

  const { nameExample, postcode } = sampleCreditUnion;
  memberSearchHint.textContent = choice.value === 'known'
    ? 'This demo has one sample result. Try ' + nameExample + ' or ' + postcode + '.'
    : 'This demo has one sample result. Try ' + postcode + ' or ' + nameExample + '.';
  showMemberSearch();
});

memberQuery.addEventListener('input', () => setMemberSearchFeedback());
memberSearch.addEventListener('submit', event => {
  event.preventDefault();
  const query = memberQuery.value.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!query) {
    setMemberSearchFeedback('Enter a credit union name or postcode.', true);
    memberQuery.focus();
    return;
  }

  const nameMatches = sampleCreditUnion.name.toLowerCase().includes(query);
  const [district, inwardCode] = sampleCreditUnion.postcode.toLowerCase().split(' ');
  const compactQuery = query.replace(/ /g, '');
  const postcodeMatches = compactQuery === district || compactQuery === district + inwardCode;
  if (!nameMatches && !postcodeMatches) {
    setMemberSearchFeedback('No credit unions match that search. Try the suggestion above.');
    return;
  }

  memberResultName.textContent = sampleCreditUnion.name;
  memberResultPostcode.textContent = sampleCreditUnion.postcode;
  openMemberProfile.setAttribute('aria-label', 'View profile for ' + sampleCreditUnion.name);
  showMemberScreen(memberResult, 'Search result');
  memberTitle.focus();
  presentChange(memberResult);
});

document.querySelector('#member-back').addEventListener('click', () => {
  showMemberScreen(memberStart, 'Find your credit union');
  memberStart.querySelector('input:checked')?.focus();
  presentChange(memberStart);
});
document.querySelector('#member-search-back').addEventListener('click', showMemberSearch);
function showMemberProfile(focusTarget) {
  memberProfilePostcode.textContent = 'Postcode ' + sampleCreditUnion.postcode;
  showMemberScreen(memberProfile, sampleCreditUnion.name);
  focusTarget.focus();
  presentChange(memberProfile);
}
openMemberProfile.addEventListener('click', () => showMemberProfile(memberTitle));
openMemberJoining.addEventListener('click', () => {
  memberJoiningName.textContent = sampleCreditUnion.name;
  showMemberScreen(memberJoining, 'How to join');
  memberTitle.focus();
  presentChange(memberJoining);
});
document.querySelector('#member-profile-back').addEventListener('click', () => showMemberProfile(openMemberJoining));
document.querySelector('#member-result-back').addEventListener('click', () => {
  showMemberScreen(memberResult, 'Search result');
  openMemberProfile.focus();
  presentChange(memberResult);
});

member.addEventListener('close', () => {
  if (!member.open) resetMemberChoices();
});

document.querySelectorAll('[data-close]').forEach(button => {
  button.addEventListener('click', () => dismissDialog(button.closest('dialog')));
});
const cookieBanner = document.querySelector('#cookie-banner');
const cookieDialog = document.querySelector('#cookie-dialog');
const cookieTitle = document.querySelector('#cookie-title');
const analyticsChoice = document.querySelector('#cookie-analytics');
let allowAnalytics = null;

/* The choice travels in the address, like the theme, so nothing is stored and it is never asked twice */
const askedBefore = (() => { try { return new URLSearchParams(location.search).get('cookies'); } catch (error) { return null; } })();
if (askedBefore === 'essential' || askedBefore === 'optional') {
  allowAnalytics = askedBefore === 'optional';
  if (cookieBanner) cookieBanner.hidden = true;
}
function rememberCookieChoice() {
  try {
    const url = new URL(location.href);
    url.searchParams.set('cookies', allowAnalytics ? 'optional' : 'essential');
    history.replaceState(history.state, '', url);
  } catch (error) { /* some views refuse address changes */ }
  document.dispatchEvent(new CustomEvent('cookiechoice'));
}

function hideCookieBanner() {
  if (!cookieBanner) return;
  const restoreFocus = cookieBanner.contains(document.activeElement);
  cookieBanner.hidden = true;
  if (restoreFocus) document.querySelector('#main').focus({ preventScroll: true });
}

document.querySelector('#essential-only')?.addEventListener('click', () => {
  allowAnalytics = false;
  rememberCookieChoice();
  hideCookieBanner();
});
document.querySelector('#allow-optional')?.addEventListener('click', () => {
  allowAnalytics = true;
  rememberCookieChoice();
  hideCookieBanner();
});
document.querySelectorAll('[data-cookie-settings]').forEach(button => {
  button.addEventListener('click', () => {
    analyticsChoice.checked = Boolean(allowAnalytics);
    button.focus({ preventScroll: true });
    presentDialog(cookieDialog, cookieTitle);
  });
});
document.querySelector('#save-cookie-choices').addEventListener('click', () => {
  allowAnalytics = analyticsChoice.checked;
  rememberCookieChoice();
  dismissDialog(cookieDialog);
});
cookieDialog.addEventListener('close', () => {
  if (!cookieDialog.open && allowAnalytics !== null) hideCookieBanner();
});

[intro, member, cookieDialog].forEach(dialog => {
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismissDialog(dialog);
  });
});

const glowTimers = new WeakMap();
document.addEventListener('click', event => {
  const control = event.target.closest('button, a[href], summary, .member-option');
  if (!control) return;
  clearTimeout(glowTimers.get(control));
  control.classList.add('glow-active');
  glowTimers.set(control, setTimeout(() => control.classList.remove('glow-active'), 290));
});


document.querySelectorAll('[data-capability-board]').forEach(board => {
  const controls = [...board.querySelectorAll('[data-capability]')];
  const panels = [...board.querySelectorAll('.capability-panel')];

  controls.forEach(control => {
    control.addEventListener('click', () => {
      const selected = document.getElementById(control.getAttribute('aria-controls'));
      controls.forEach(button => button.setAttribute('aria-pressed', String(button === control)));
      panels.forEach(panel => { panel.hidden = panel !== selected; });
      presentChange(selected);
    });
  });
});
