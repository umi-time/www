type TocSection = {
  heading: HTMLElement;
  link: HTMLAnchorElement;
};

function trackSections(
  sections: TocSection[],
  offset: number,
  preserveBottomHash = false,
) {
  function update() {
    let current = sections.find(
      ({ heading }) => heading.getBoundingClientRect().top < window.innerHeight,
    );
    for (const section of sections) {
      if (section.heading.getBoundingClientRect().top <= offset)
        current = section;
    }
    if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 1
    ) {
      current =
        (preserveBottomHash &&
          sections.find(({ link, heading }) => {
            const top = heading.getBoundingClientRect().top;
            return (
              link.hash === window.location.hash &&
              top >= 0 &&
              top < window.innerHeight
            );
          })) ||
        sections.at(-1);
    }
    for (const section of sections) {
      const active = section === current;
      section.link.classList.toggle("active", active);
      if (active) section.link.setAttribute("aria-current", "location");
      else section.link.removeAttribute("aria-current");
    }
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  window.addEventListener("hashchange", update);
  update();
}

function getSectionNumber(heading: HTMLElement) {
  const parts: number[] = [];
  let current = heading.closest("li");

  while (current) {
    const list = current.parentElement;
    if (!list || list.tagName !== "OL") break;

    const siblings = Array.from(list.children).filter(
      (element) => element.tagName === "LI",
    );
    const index = siblings.indexOf(current);
    if (index === -1) break;

    parts.unshift(index + 1);
    current = list.closest("li");
  }

  return parts.join(".");
}

export function initializeGeneratedToc(
  contentSelector: string,
  headingSelector: string,
) {
  const list = document.querySelector<HTMLElement>("#toc-list");
  const content = document.querySelector<HTMLElement>(contentSelector);
  if (!list || !content)
    throw new Error("Missing table of contents or content.");

  const sections = Array.from(
    content.querySelectorAll<HTMLElement>(headingSelector),
    (heading) => {
      const text = heading.textContent;
      if (text === null) throw new Error("Missing heading text.");
      if (!heading.id) {
        heading.id = text
          .trim()
          .toLowerCase()
          .replace(/[^\w]+/g, "-")
          .replace(/^-+|-+$/g, "");
      }

      const number = getSectionNumber(heading);
      const item = document.createElement("li");
      const level = Number(heading.tagName.slice(1));
      if (level > 2) item.style.paddingLeft = `${(level - 2) * 12}px`;

      const link = document.createElement("a");
      link.href = `#${heading.id}`;
      link.textContent = number ? `${number} ${text.trim()}` : text.trim();
      link.addEventListener("click", (event) => {
        event.preventDefault();
        const target = document.getElementById(heading.id);
        if (!target) throw new Error(`Missing TOC target: ${heading.id}`);
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: "smooth" });
      });

      item.appendChild(link);
      list.appendChild(item);
      return { heading, link };
    },
  );

  trackSections(sections, 88);
}

export function initializeStaticToc(navSelector: string) {
  const nav = document.querySelector<HTMLElement>(navSelector);
  if (!nav) throw new Error(`Missing table of contents: ${navSelector}`);

  const sections = Array.from(
    nav.querySelectorAll<HTMLAnchorElement>("a[href^='#']"),
    (link) => {
      const heading = document.getElementById(link.hash.slice(1));
      if (!heading) throw new Error(`Missing TOC target: ${link.hash}`);
      return { link, heading };
    },
  );

  trackSections(sections, 24, true);
}
