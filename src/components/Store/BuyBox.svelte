<script>
  // Price, unit choice and quantity for one product. The quantity always comes
  // from the cart, so removing a line elsewhere resets this box as well.
  import { Translate, LocalizedUnitName } from "$services/language";
  import { salesItems } from "$services/store";
  import { money, priceOf, topPriceOf, orderUnits, defaultUnit, lineOf, setLine } from "$services/cart";

  export let product;
  export let large = false;

  $: price = priceOf(product);
  $: topPrice = topPriceOf(product);
  $: units = orderUnits(product);
  $: line = lineOf($salesItems, product._id);
  $: qty = line?.quantity || 0;

  let unitId = null;
  // Follow the cart line's unit; otherwise keep the user's choice or the default
  $: if (line && line.unit !== unitId) unitId = line.unit;
  $: if (!unitId) unitId = defaultUnit(product)?._id || null;
  $: unit = units.find((u) => u._id == unitId) || null;

  let typed = "";
  $: typed = qty ? String(qty) : "";

  const set = (q) => unit && setLine(product, unit, q);
  // Read the unit from unitId: the reactive `unit` is not updated yet here
  const changeUnit = () => {
    const next = units.find((u) => u._id == unitId);
    if (qty && next) setLine(product, next, qty);
  };
  const commitTyped = () => {
    const n = Math.floor(Number(String(typed).replace(",", ".")));
    set(Number.isFinite(n) && n > 0 ? n : 0);
    typed = qty ? String(qty) : "";
  };
</script>

<div class="bb" class:large>
  {#if !price}
    <p class="soldout"><i class="bi bi-slash-circle" /> {$Translate("catalog.soldOut")}</p>
  {:else}
    <div class="price" class:deal={topPrice}>
      {#if topPrice}<s>{money(topPrice)}</s>{/if}
      <b>{money(price)}</b>
      <span>/ {$Translate("unit.piece")}</span>
    </div>

    {#if units.length}
      <div class="row">
        <select bind:value={unitId} on:change={changeUnit} aria-label={$Translate("card.unit")}>
          {#each units as u}
            <option value={u._id}>
              {$LocalizedUnitName(u._id, u.name)}
            </option>
          {/each}
        </select>

        <div class="step">
          <button type="button" aria-label="-" disabled={!qty} on:click={() => set(qty - 1)}>
            <i class="bi bi-dash-lg" />
          </button>
          <input
            inputmode="numeric"
            placeholder="0"
            bind:value={typed}
            on:change={commitTyped}
            on:keydown={(e) => e.key === "Enter" && e.target.blur()}
          />
          <button type="button" aria-label="+" on:click={() => set(qty + 1)}>
            <i class="bi bi-plus-lg" />
          </button>
        </div>
      </div>

      <!-- Always rendered so every card keeps the same height -->
      {#if qty && line}
        <div class="sum">
          <span class="incart">
            <i class="bi bi-bag-check-fill" />
            <em>{$Translate("card.inCart")}:</em>
            {line.totalNumber} {$Translate("unit.piece")}
          </span>
          <b>{money(line.total)}</b>
        </div>
      {:else if unit && Number(unit.number) > 1}
        <div class="sum muted">
          <span>1 {$LocalizedUnitName(unit._id, unit.name)} = {unit.number} {$Translate("unit.piece")}</span>
          <b>{money(price * unit.number)}</b>
        </div>
      {:else if !large}
        <div class="sum empty" aria-hidden="true" />
      {/if}
    {:else}
      <p class="noprice">{$Translate("card.contactForPrice")}</p>
    {/if}
  {/if}
</div>

<style>
  .bb {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .price {
    display: flex;
    align-items: baseline;
    gap: 6px;
  }
  .price b {
    font-size: 19px;
    font-weight: 800;
    color: #1c1a19;
    font-variant-numeric: tabular-nums;
  }
  .large .price b {
    font-size: 28px;
  }
  .price s {
    font-size: 13.5px;
    color: #8a827c;
    font-variant-numeric: tabular-nums;
  }
  .large .price s {
    font-size: 17px;
  }
  .price.deal b {
    color: #bc0d0d;
  }
  .soldout {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    align-self: flex-start;
    margin: 0;
    padding: 6px 12px;
    border-radius: 999px;
    background: #f1eeea;
    color: #6b625c;
    font-size: 13px;
    font-weight: 700;
  }
  .large .soldout {
    font-size: 15px;
    padding: 8px 14px;
  }
  .price span {
    font-size: 12.5px;
    color: #8a827c;
  }
  .row {
    display: flex;
    gap: 8px;
  }
  .row select {
    flex: 1;
  }
  .row .step {
    flex: 0 0 auto;
  }
  select {
    flex: 1;
    min-width: 0;
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    padding: 7px 28px 7px 10px;
    font-size: 13px;
    color: #1c1a19;
    background-color: #fff;
  }
  .large select {
    font-size: 15px;
    padding: 10px 32px 10px 12px;
  }
  select:focus,
  input:focus {
    outline: none;
    border-color: #bc0d0d;
    box-shadow: 0 0 0 3px rgba(188, 13, 13, 0.12);
  }
  .step {
    display: flex;
    align-items: center;
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    overflow: hidden;
    background: #fff;
  }
  .step button {
    width: 32px;
    height: 34px;
    color: #1c1a19;
    font-size: 14px;
  }
  .large .step button {
    width: 42px;
    height: 44px;
  }
  .step button:hover:not(:disabled) {
    background: #f3f0ec;
  }
  .step button:disabled {
    color: #c9c2bb;
  }
  .step button:last-child {
    background: #bc0d0d;
    color: #fff;
  }
  .step button:last-child:hover {
    background: #9e0a0a;
  }
  input {
    flex: 0 0 auto;
    min-width: 0;
    width: 38px;
    height: 34px;
    border: 0;
    text-align: center;
    font-weight: 700;
    font-size: 14px;
    padding: 0;
    border-radius: 0;
  }
  .large input {
    width: 56px;
    height: 44px;
    font-size: 16px;
  }
  .sum {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 7px 10px;
    border-radius: 9px;
    background: #fbeaea;
    color: #a3141b;
    font-size: 12.5px;
  }
  .sum b {
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }
  .bb:not(.large) .sum {
    min-height: 30px;
    padding: 6px 10px;
  }
  .sum.empty {
    background: transparent;
  }
  .large .sum {
    padding: 10px 14px;
    font-size: 14px;
  }
  .incart {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .incart em {
    font-style: normal;
    font-weight: 700;
  }
  .sum.muted {
    background: #f6f4f1;
    color: #7a726d;
  }
  /* Phone grid has two narrow columns: give the unit select its own row */
  @media (max-width: 600px) {
    .bb:not(.large) .row {
      flex-wrap: wrap;
    }
    .bb:not(.large) .row select {
      flex: 1 1 100%;
    }
    .bb:not(.large) .row .step {
      flex: 1 1 100%;
      justify-content: space-between;
    }
    .bb:not(.large) .sum {
      gap: 6px;
      padding: 6px 8px;
      font-size: 11.5px;
      white-space: nowrap;
    }
    /* Narrow cards: the bag icon alone marks the line as in the cart */
    .bb:not(.large) .incart em {
      display: none;
    }
  }
  .noprice {
    font-size: 12.5px;
    color: #7a726d;
    background: #f6f4f1;
    border-radius: 9px;
    padding: 8px 10px;
  }
</style>
