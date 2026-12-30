/** Category sections: all open on desktop, expandable on phones, and the linked one is always open. */
const sections = [...document.querySelectorAll<HTMLDetailsElement>(".sx-list details")];
const links = [...document.querySelectorAll<HTMLAnchorElement>(".sx-side a")];
const phone = matchMedia("(max-width: 1000px)");

function openLinked(scroll = false) {
  const target = sections.find((section) => "#" + section.id === location.hash);
  if (!target) return;
  target.open = true;
  if (scroll) target.scrollIntoView();
}
function layout() {
  sections.forEach((section, i) => (section.open = !phone.matches || i === 0));
  if (phone.matches && location.hash) sections[0].open = location.hash === "#" + sections[0]?.id;
  openLinked(Boolean(location.hash));
}
layout();
phone.addEventListener("change", layout);
addEventListener("hashchange", () => openLinked(true));

// Highlight the category currently being read.
const watch = new IntersectionObserver(
  () => {
    const current = sections.filter((s) => s.getBoundingClientRect().top < innerHeight * 0.35).pop() ?? sections[0];
    links.forEach((link) => link.setAttribute("aria-current", String(link.hash === "#" + current.id)));
  },
  { rootMargin: "0px 0px -65% 0px", threshold: [0, 1] },
);
sections.forEach((section) => watch.observe(section));
