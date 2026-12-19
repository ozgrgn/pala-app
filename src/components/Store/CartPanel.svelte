<script>
  // The customer's cart: lines, totals with VAT, company choice and ordering
  import { navigate, link } from "svelte-navigator";
  import RestService from "$services/rest";
  import ToastService from "$services/toast";
  import { Translate, TranslateApiMessage, LocalizedUnitName, LocalizedProductName } from "$services/language";
  import { salesItems } from "$services/store";
  import { money, cartTotals, removeLine, clearCart, setLineQuantity } from "$services/cart";
  import { askConfirm } from "$components/Panel/confirm.js";

  let customers = null;
  let customerId = null;
  let sending = false;
  let note = "";

  RestService.getCustomersByUserId().then((res) => {
    customers = res?.status ? res.customers || [] : [];
    customerId = customers[0]?._id || null;
  });

  $: items = $salesItems || [];
  $: customer = (customers || []).find((c) => c._id === customerId) || null;
  $: totals = cartTotals(items, customer);

  const askClear = () =>
    askConfirm($Translate("cart.clearQ"), clearCart, {
      title: $Translate("cart.title"),
      confirmLabel: $Translate("cart.clear"),
      cancelLabel: $Translate("common.cancel"),
      danger: true,
    });

  // A typed 0 removes the line; an empty or invalid value puts the old one back
  const typed = (it, e) => {
    const n = Math.floor(Number(String(e.target.value).replace(",", ".")));
    if (e.target.value.trim() === "" || !Number.isFinite(n) || n < 0) e.target.value = it.quantity;
    else setLineQuantity(it.product, n);
  };

  const ask = () => {
    if (!customerId) return ToastService.error($Translate("cart.noCompany"));
    const who = customers && customers.length > 1 && customer ? `${customer.name} · ` : "";
    askConfirm(
      `${who}${totals.count} ${$Translate("cart.lines")} · ${money(totals.gross)}`,
      send,
      {
        title: $Translate("cart.confirmQ"),
        confirmLabel: $Translate("cart.submit"),
        cancelLabel: $Translate("common.cancel"),
      }
    );
  };

  const send = async () => {
    if (sending) return;
    sending = true;
    const res = await RestService.addTransactionByUser({
      salesItems: items,
      customerId,
      total: totals.net,
      kdv: totals.kdv,
      note: note.trim() || undefined,
    });
    sending = false;
    if (res?.status) {
      ToastService.success($Translate("cart.sent"));
      clearCart();
      note = "";
      navigate("/store/history");
    } else {
      ToastService.error($TranslateApiMessage(res?.message));
    }
  };
</script>

<section class="cart" id="cart">
  <header>
    <h2><i class="bi bi-bag" /> {$Translate("cart.title")}</h2>
    {#if items.length}
      <div class="hd-r">
        <button type="button" class="clear" on:click={askClear}>{$Translate("cart.clear")}</button>
        <span class="count">{items.length}</span>
      </div>
    {/if}
  </header>

  {#if !items.length}
    <div class="empty">
      <i class="bi bi-bag" />
      <b>{$Translate("cart.emptyTitle")}</b>
      <span>{$Translate("cart.emptyHint")}</span>
    </div>
  {:else}
    <ul>
      {#each items as it (it.product)}
        <li>
          <div class="top">
            <a use:link href="/store/product/{it.product}" class="name">{$LocalizedProductName({ name: it.productName, nameTr: it.productNameTr })}</a>
            <button type="button" class="x" title={$Translate("cart.remove")} on:click={() => removeLine(it.product)}>
              <i class="bi bi-x-lg" />
            </button>
          </div>
          <div class="bot">
            <div class="step">
              <button type="button" aria-label="-" on:click={() => setLineQuantity(it.product, it.quantity - 1)}>
                <i class="bi bi-dash" />
              </button>
              <input inputmode="numeric" value={it.quantity} on:change={(e) => typed(it, e)} aria-label="qty" />
              <button type="button" aria-label="+" on:click={() => setLineQuantity(it.product, it.quantity + 1)}>
                <i class="bi bi-plus" />
              </button>
            </div>
            <span class="qty">
              {$LocalizedUnitName(it.unit, it.unitName)}{Number(it.unitNumber) > 1 ? ` · ${it.totalNumber} ${$Translate("unit.piece")}` : ""}
            </span>
            <b>{money(it.total)}</b>
          </div>
        </li>
      {/each}
    </ul>

    <dl>
      <dt>{$Translate("cart.net")}</dt>
      <dd>{money(totals.net)}</dd>
      <dt>{$Translate("cart.vatLabel")}{customer?.country === "de" ? " 19 %" : ""}</dt>
      <dd>{money(totals.kdv)}</dd>
      <dt class="grand">{$Translate("cart.total")}</dt>
      <dd class="grand">{money(totals.gross)}</dd>
    </dl>

    {#if customers && customers.length > 1}
      <label class="company">
        <span>{$Translate("cart.selectCompany")}</span>
        <select bind:value={customerId}>
          {#each customers as c}<option value={c._id}>{c.name}</option>{/each}
        </select>
      </label>
    {:else if customers && !customers.length}
      <p class="warn">{$Translate("cart.noCompany")}</p>
    {/if}

    <label class="note">
      <span>{$Translate("cart.note")}</span>
      <textarea bind:value={note} rows="2" maxlength="500" placeholder={$Translate("cart.notePh")} />
    </label>

    <button type="button" class="order" disabled={sending || !customerId} on:click={ask}>
      {sending ? $Translate("cart.sending") : $Translate("cart.submit")}
    </button>
  {/if}
</section>

<style>
  .cart {
    scroll-margin-top: 90px;
    background: #fff;
    border: 1px solid #ece9e4;
    border-radius: 16px;
    padding: 16px;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }
  h2 {
    font-size: 15px;
    font-weight: 800;
    color: #1c1a19;
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .count {
    min-width: 24px;
    height: 24px;
    padding: 0 7px;
    border-radius: 999px;
    background: #bc0d0d;
    color: #fff;
    font-size: 12px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .hd-r {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .clear {
    font-size: 12px;
    font-weight: 700;
    color: #8a827c;
    padding: 2px 6px;
    border-radius: 6px;
  }
  .clear:hover {
    color: #bc0d0d;
    background: #fbeaea;
  }
  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 14px 8px 8px;
    text-align: center;
    font-size: 12.5px;
    color: #8a827c;
  }
  .empty i {
    font-size: 24px;
    color: #c9c2bb;
  }
  .empty b {
    font-size: 13.5px;
    color: #1c1a19;
  }
  ul {
    display: flex;
    flex-direction: column;
    max-height: 340px;
    overflow: auto;
    margin: 0 -4px;
  }
  li {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px 4px;
    border-top: 1px solid #f1eee9;
  }
  .top {
    display: flex;
    align-items: flex-start;
    gap: 6px;
  }
  .bot {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .step {
    display: flex;
    align-items: center;
    border: 1px solid #ddd8d1;
    border-radius: 8px;
    overflow: hidden;
    flex: 0 0 auto;
  }
  .step button {
    width: 24px;
    height: 26px;
    color: #1c1a19;
    font-size: 14px;
  }
  .step button:hover {
    background: #f3f0ec;
  }
  .step input {
    width: 32px;
    height: 26px;
    border: 0;
    padding: 0;
    text-align: center;
    font-size: 13px;
    font-weight: 700;
  }
  .step input:focus {
    outline: none;
    background: #fbeaea;
  }
  li:first-child {
    border-top: 0;
  }
  .name {
    flex: 1;
    min-width: 0;
    font-size: 13px;
    line-height: 1.35;
    color: #1c1a19;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .name:hover {
    color: #bc0d0d;
  }
  .qty {
    flex: 1;
    min-width: 0;
    font-size: 12px;
    color: #8a827c;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  li b {
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .x {
    flex: 0 0 auto;
    width: 24px;
    height: 24px;
    border-radius: 7px;
    color: #a49c96;
    font-size: 12px;
  }
  .x:hover {
    background: #fbeaea;
    color: #bc0d0d;
  }
  dl {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 4px 10px;
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px dashed #e4dfd8;
    font-size: 13px;
    color: #5f5853;
  }
  dd {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .grand {
    margin-top: 4px;
    font-size: 16px;
    font-weight: 800;
    color: #1c1a19;
  }
  .company {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 12px;
    font-size: 12.5px;
    font-weight: 700;
    color: #4a4441;
  }
  .company select {
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    padding: 8px 10px;
    font-weight: 400;
  }
  .note {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 12px;
    font-size: 12.5px;
    font-weight: 700;
    color: #4a4441;
  }
  .note textarea {
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    padding: 8px 10px;
    font-size: 13px;
    font-weight: 400;
    resize: vertical;
    min-height: 40px;
  }
  .note textarea:focus {
    outline: none;
    border-color: #bc0d0d;
    box-shadow: 0 0 0 3px rgba(188, 13, 13, 0.12);
  }
  .warn {
    margin-top: 12px;
    font-size: 12.5px;
    color: #a3141b;
    background: #fbeaea;
    border-radius: 9px;
    padding: 8px 10px;
  }
  .order {
    width: 100%;
    margin-top: 14px;
    padding: 12px;
    border-radius: 12px;
    background: #bc0d0d;
    color: #fff;
    font-size: 14px;
    font-weight: 800;
    letter-spacing: 0.02em;
  }
  .order:hover:not(:disabled) {
    background: #9e0a0a;
  }
  .order:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
