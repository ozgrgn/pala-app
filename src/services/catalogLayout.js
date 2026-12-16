// Catalog layout engine: turns block-based sections into printable A4 pages.
// Single source of truth for page numbers, used by the builder preview, the
// catalog view / PDF and the table of contents, so they can never disagree.
//
// Each page is a 2 x 2 grid (4 cells):
//   size "cell" -> 1 cell, "row" -> 2 cells (a whole row), "page" -> the whole page
// "pageBreak" blocks end the current page. Every section starts on a new page.

export const CELLS_PER_PAGE = 4;

// Printed order: opening images, table of contents, sections, closing images.
// Page numbers are physical PDF pages, so "page 24" in the contents is page 24 in any PDF viewer.
export const firstSectionPage = (introCount = 0) => introCount + 2;
const COLUMNS = 2;

const span = (block) => (block.size === "page" ? CELLS_PER_PAGE : block.size === "row" ? COLUMNS : 1);

export const paginate = (sections, { startPage = 1 } = {}) => {
  const pages = [];
  const toc = [];
  let page = null;

  const newPage = (section) => {
    page = { pn: startPage + pages.length, section, items: [], used: 0 };
    pages.push(page);
  };

  for (const section of sections) {
    newPage(section);
    toc.push({ section, pageNo: page.pn });

    for (const block of section.blocks || []) {
      if (block.kind === "pageBreak") {
        if (page.used > 0) newPage(section);
        continue;
      }
      const size = span(block);

      // A full-page block always gets its own page.
      if (size === CELLS_PER_PAGE) {
        if (page.used > 0) newPage(section);
        page.items.push({ block, span: size });
        page.used = CELLS_PER_PAGE;
        continue;
      }
      // A row block must start at the beginning of a row: skip the half-empty cell.
      if (size === COLUMNS && page.used % COLUMNS !== 0) {
        page.items.push({ block: null, span: 1 });
        page.used += 1;
      }
      if (page.used + size > CELLS_PER_PAGE) newPage(section);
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

export default { paginate, CELLS_PER_PAGE };
