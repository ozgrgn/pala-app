<script>
  import "./fonts.css";
  // Table of contents page; the red squares repeat the thumb-index tabs of the sections.
  import { lang } from "$services/store";
  import { Translate } from "$services/language";

  export let toc = [];

  const name = (s, l) =>
    ((l === "de" && (s.titleDe || s.category?.nameDe)) || s.title || s.category?.name || "").trim();
</script>

<div class="page">
  <h1>{$Translate("catalog.toc")}</h1>
  <ol>
    {#each toc as t, i}
      <li>
        <span class="no">{i + 1}</span>
        <span class="name">{name(t.section, $lang)}</span>
        <span class="lead" />
        <span class="pg">{t.pageNo}</span>
      </li>
    {/each}
  </ol>
  <footer>
    <img src="/assets/img/logos/kochmaster.png" alt="Kochmaster" />
    <span>{$Translate("catalog.company")}</span>
  </footer>
</div>

<style>
  .page {
    width: 210mm;
    height: 297mm;
    background: #fff;
    color: #000;
    font-family: "Barlow", sans-serif;
    padding: 30mm 24mm 16mm;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
  }
  h1 {
    margin: 0 0 12mm;
    font-family: "Barlow Condensed", sans-serif;
    font-weight: 600;
    font-size: 40pt;
    line-height: 1;
    padding-bottom: 4mm;
    border-bottom: 0.7mm solid #bc0d0d;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    flex: 1;
  }
  li {
    display: flex;
    align-items: baseline;
    gap: 4mm;
    padding: 2.6mm 0;
    font-size: 13pt;
  }
  .no {
    flex: none;
    width: 7mm;
    height: 7mm;
    align-self: center;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #bc0d0d;
    color: #fff;
    font-family: "Barlow Condensed", sans-serif;
    font-weight: 600;
    font-size: 11pt;
  }
  .name {
    font-weight: 500;
  }
  .lead {
    flex: 1;
    border-bottom: 0.4mm dotted #b9b4ae;
    transform: translateY(-1mm);
  }
  .pg {
    font-family: "Barlow Condensed", sans-serif;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    min-width: 8mm;
    text-align: right;
  }
  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 9pt;
    color: #6b6764;
  }
  footer img {
    height: 9mm;
  }
</style>
