<script>
  // The customer's cart: lines, totals with VAT, company choice and ordering
  import { navigate } from "svelte-navigator";
  import RestService from "$services/rest";
  import ToastService from "$services/toast";
  import { Translate, TranslateApiMessage, FormatQuantity } from "$services/language";
  import { salesItems } from "$services/store";
  import { money, cartTotals, removeLine, clearCart } from "$services/cart";
  import { askConfirm } from "$components/Panel/confirm.js";

  let customers = null;
  let customerId = null;
  let sending = false;

  RestService.getCustomersByUserId().then((res) => {
    customers = res?.status ? res.customers || [] : [];
    customerId = customers[0]?._id || null;
  });

  $: items = $salesItems || [];
  $: customer = (customers || []).find((c) => c._id === customerId) || null;
  $: totals = cartTotals(items, customer);

  const ask = () => {
    if (!customerId) return ToastService.error($Translate("cart.noCompany"));
    askConfirm(
      `${totals.count} ${$Translate("cart.lines")} · ${money(totals.gross)}`,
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
    });
    sending = false;
    if (res?.status) {
      ToastService.success($Translate("cart.sent"));
      clearCart();
      navigate("/store/history");
    } else {
      ToastService.error($TranslateApiMessage(res?.message));
    }
  };
</script>

<section class="cart" id="cart">
  <header>
    <h2><i class="bi bi-bag" /> {$Translate("cart.title")}</h2>
    {#if items.length}<span class="count">{items.length}</span>{/if}
  </header>

  {#if !items.length}
    <p class="empty">{$Translate("cart.empty")}</p>
  {:else}
    <ul>
      {#each items as it (it.product)}
        <li>
          <div class="info">
            <span class="name">{it.productName}</span>
            <span class="qty">{$FormatQuantity(it)}</span>
          </div>
          <b>{money(it.total)}</b>
          <button type="button" class="x" title={$Translate("cart.remove")} on:click={() => removeLine(it.product)}>
            <i class="bi bi-x-lg" />
          </button>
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
  .empty {
    font-size: 13px;
    color: #8a827c;
    padding: 6px 0 2px;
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
    align-items: center;
    gap: 8px;
    padding: 8px 4px;
    border-top: 1px solid #f1eee9;
  }
  li:first-child {
    border-top: 0;
  }
  .info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .name {
    font-size: 13px;
    color: #1c1a19;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .qty {
    font-size: 12px;
    color: #8a827c;
  }
  li b {
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .x {
    width: 26px;
    height: 26px;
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
