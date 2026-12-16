// Catalog layout engine: turns block-based sections into printable A4 pages.
// Single source of truth for page numbers, used by the builder preview, the
// catalog view / PDF and the table of contents, so they can never disagree.
//
// Each page is a 2 x 2 grid (4 cells):
//   size "cell" -> 1 cell, "row" -> 2 cells (a whole row), "page" -> the whole page
// "title" and "text" blocks are bands: always full width, only as tall as their text,
// and they use no cells; the product rows share what is left of the page.
// "pageBreak" blocks end the current page. Every section starts on a new page.

export const CELLS_PER_PAGE = 4;

// Printed order: opening images, table of contents, sections, closing images.
// Page numbers are physical PDF pages, so "page 24" in the contents is page 24 in any PDF viewer.
export const firstSectionPage = (introCount = 0) => introCount + 2;
const COLUMNS = 2;

const span = (block) => (block.size === "page" ? CELLS_PER_PAGE : block.size === "row" ? COLUMNS : 1);

export const isBand = (block) => block?.kind === "title" || block?.kind === "text";

// Rough band heights in mm (text plus the gap below it), so a page never runs out of
// room for its product rows. Measured on the longer language, so the TR and DE
// catalogs always have the same pages and the same table of contents.
const BAND_BUDGET = 60;
// Past this much band height a page keeps one product row, so products never shrink much.
const ONE_ROW_AFTER = 40;
const TEXT_CHARS_PER_LINE = 105;
const TEXT_MAX_LINES = 6;
const capacity = (bands) => (bands > ONE_ROW_AFTER ? COLUMNS : CELLS_PER_PAGE);
const bandHeight = (block) => {
  if (block.kind === "title") return 12;
  const longer = [block.text || "", block.textDe || ""].sort((a, b) => b.length - a.length)[0];
  const lines = longer.split("\n").reduce((n, l) => n + Math.max(1, Math.ceil(l.length / TEXT_CHARS_PER_LINE)), 0);
  return 4 + 5.5 * Math.min(lines, TEXT_MAX_LINES);
};

export const paginate = (sections, { startPage = 1 } = {}) => {
  const pages = [];
  const toc = [];
  let page = null;

  const newPage = (section) => {
    page = { pn: startPage + pages.length, section, items: [], used: 0, bands: 0 };
    pages.push(page);
  };

  // Start a new page, carrying over trailing bands so a heading never ends a page
  // apart from the products it introduces.
  const turnPage = (section) => {
    const carried = [];
    const hasContent = page.items.some((i) => i.block && !isBand(i.block));
    while (hasContent && page.items.length && isBand(page.items[page.items.length - 1].block)) carried.unshift(page.items.pop());
    newPage(section);
    for (const item of carried) {
      page.items.push(item);
      page.bands += bandHeight(item.block);
    }
  };

  for (const section of sections) {
    newPage(section);
    toc.push({ section, pageNo: page.pn });

    for (const block of section.blocks || []) {
      if (block.kind === "pageBreak") {
        if (page.used > 0 || page.bands > 0) newPage(section);
        continue;
      }
      if (isBand(block)) {
        const h = bandHeight(block);
        if (page.bands + h > BAND_BUDGET) newPage(section);
        else if (page.used > 0 && page.used >= capacity(page.bands + h)) turnPage(section);
        else if (page.used % COLUMNS !== 0) {
          // A band starts a new row: leave the half-empty cell empty.
          page.items.push({ block: null, span: 1 });
          page.used += 1;
        }
        page.items.push({ block, span: 0 });
        page.bands += h;
        continue;
      }
      const size = span(block);

      // A full-page block always gets its own page.
      if (size === CELLS_PER_PAGE) {
        if (page.used > 0 || page.bands > 0) newPage(section);
        page.items.push({ block, span: size });
        page.used = CELLS_PER_PAGE;
        continue;
      }
      // A row block must start at the beginning of a row: skip the half-empty cell.
      if (size === COLUMNS && page.used % COLUMNS !== 0) {
        page.items.push({ block: null, span: 1 });
        page.used += 1;
      }
      if (page.used + size > capacity(page.bands)) turnPage(section);
      page.items.push({ block, span: size });
      page.used += size;
    }
  }

  // Drop empty pages (e.g. a section that ends with a page break, or has no visible blocks).
  const kept = pages.filter((p) => p.items.some((i) => i.block));
  kept.forEach((p, i) => (p.pn = startPage + i));
  const firstPage = new Map();
  kept.forEach((p) => !firstPage.has(p.section) && firstPage.set(p.section, p.pn));
  return {
    pages: kept,
    toc: toc
      .filter((t) => firstPage.has(t.section))
      .map((t) => ({ section: t.section, pageNo: firstPage.get(t.section) })),
  };
};

export default { paginate, isBand, CELLS_PER_PAGE };
