<script>
  import { link, navigate } from "svelte-navigator";
  import moment from "moment";
  import RestService from "$services/rest";
  import ToastService from "$services/toast";
  import { Translate, FormatQuantity } from "$services/language";
  import { salesItems } from "$services/store";
  import { money, refreshCart } from "$services/cart";

  const TONES = { order: "blue", prepared: "amber", cargo: "violet", delivered: "green", cancel: "red" };
  const STEPS = ["order", "prepared", "cargo", "delivered"];

  let orders = null;
  let open = null;
  let busy = false;

  RestService.getTransactionsByUserId().then((res) => {
    orders = res?.status ? res.transactions || [] : [];
  });

  const phaseOf = (o) => (TONES[o.phase] ? o.phase : "order");
  const company = (o) => o.customerData?.name || o.customer?.name || "—";
  // createdAt is a real timestamp; `date` is Date.toString() text on old records
  const dateOf = (o) => moment(o.createdAt || new Date(o.date));
  const lineCount = (o) => (o.salesItems || []).length;

  // Put an old order's lines back into the cart at today's prices
  const reorder = async (o) => {
    busy = true;
    const current = $salesItems || [];
    const fromOrder = (o.salesItems || [])
      .filter((l) => l.product && l.unit && Number(l.quantity) > 0)
      .map((l) => ({ product: String(l.product?._id || l.product), unit: String(l.unit), quantity: Number(l.quantity) }));
    const merged = [...current.filter((c) => !fromOrder.some((l) => l.product === c.product)), ...fromOrder];
    salesItems.set(merged);
    const { dropped } = await refreshCart((id) => RestService.getProductById(id));
    busy = false;
    if (dropped) ToastService.error(`${dropped} ${$Translate("history.reorderDropped")}`);
    if (dropped < fromOrder.length) {
      ToastService.success($Translate("history.reorderDone"));
      navigate("/store/category/all");
    }
  };
</script>

<div class="page">
  <h1>{$Translate("header.orders")}</h1>

  {#if orders === null}
    <div class="ghost" />
  {:else if !orders.length}
    <div class="none">
      <i class="bi bi-receipt" />
      <b>{$Translate("history.empty")}</b>
      <a use:link href="/store/category/all">{$Translate("common.allProducts")}</a>
    </div>
  {:else}
    <div class="list">
      {#each orders as o (o._id)}
        <div class="order" class:open={open === o._id}>
          <button type="button" class="row" on:click={() => (open = open === o._id ? null : o._id)}>
            <span class="no">#{o.no}</span>
            <span class="date">{dateOf(o).format("DD.MM.YYYY")}</span>
            <span class="co">{company(o)} <em>· {lineCount(o)} {$Translate("history.items")}</em></span>
            <span class="pill {TONES[phaseOf(o)]}">{$Translate("phase." + phaseOf(o))}</span>
            <b class="sum">{money(Number(o.total) + Number(o.kdv || 0))}</b>
            <i class="bi bi-chevron-down chev" />
          </button>

          {#if open === o._id}
            <div class="lines">
              {#if phaseOf(o) === "cancel"}
                <p class="cancelled"><i class="bi bi-x-circle" /> {$Translate("history.cancelled")}</p>
              {:else}
                <ol class="steps">
                  {#each STEPS as step, i}
                    <li class:done={i <= STEPS.indexOf(phaseOf(o))} class:now={step === phaseOf(o)}>
                      <span class="dot"><i class="bi bi-check-lg" /></span>
                      <span class="lbl">{$Translate("phase." + step)}</span>
                    </li>
                  {/each}
                </ol>
              {/if}
              <table>
                <thead>
                  <tr>
                    <th>{$Translate("history.product")}</th>
                    <th>{$Translate("history.quantity")}</th>
                    <th class="r hide-sm">{$Translate("history.unitPrice")}</th>
                    <th class="r">{$Translate("history.total")}</th>
                  </tr>
                </thead>
                <tbody>
                  {#each o.salesItems || [] as l}
                    <tr>
                      <td>
                        <span class="pno">{l.productNo || ""}</span>
                        {#if l.product}
                          <a use:link href="/store/product/{l.product?._id || l.product}" class="pname">{l.productName}</a>
                        {:else}{l.productName}{/if}
                      </td>
                      <td>{$FormatQuantity(l)}</td>
                      <td class="r hide-sm">{money(l.price)}</td>
                      <td class="r strong">{money(l.total)}</td>
                    </tr>
                  {/each}
                </tbody>
              </table>
              {#if o.note}
                <p class="onote"><b>{$Translate("history.note")}:</b> {o.note}</p>
              {/if}
              <div class="foot">
                <button type="button" class="again" disabled={busy} on:click={() => reorder(o)}>
                  <i class="bi bi-arrow-repeat" /> {$Translate("history.reorder")}
                </button>
                <dl>
                  <dt>{$Translate("cart.net")}</dt><dd>{money(o.total)}</dd>
                  <dt>{$Translate("cart.vatLabel")}</dt><dd>{money(o.kdv)}</dd>
                  <dt class="g">{$Translate("cart.total")}</dt><dd class="g">{money(Number(o.total) + Number(o.kdv || 0))}</dd>
                </dl>
              </div>
            </div>
          {/if}
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  .page {
    max-width: 980px;
    margin: 0 auto;
    padding: 24px 12px 56px;
  }
  h1 {
    font-size: 24px;
    font-weight: 800;
    color: #1c1a19;
    margin-bottom: 16px;
  }
  .list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .order {
    background: #fff;
    border: 1px solid #ece9e4;
    border-radius: 16px;
    overflow: hidden;
  }
  .order.open {
    border-color: #ddd8d1;
    box-shadow: 0 10px 30px rgba(28, 26, 25, 0.06);
  }
  .row {
    width: 100%;
    display: grid;
    grid-template-columns: 70px 100px 1fr auto auto 20px;
    align-items: center;
    gap: 14px;
    padding: 14px 18px;
    text-align: left;
    font-size: 14px;
  }
  .row:hover {
    background: #fcfaf7;
  }
  .no {
    font-weight: 800;
    color: #1c1a19;
  }
  .date {
    color: #7a726d;
    font-variant-numeric: tabular-nums;
  }
  .co {
    color: #3a3533;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .co em {
    font-style: normal;
    color: #9a928c;
  }
  .pname:hover {
    color: #bc0d0d;
  }
  .steps {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    margin: 16px 0 6px;
  }
  .steps li {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    text-align: center;
    font-size: 12px;
    color: #9a928c;
  }
  /* Connector from the previous step */
  .steps li + li::before {
    content: "";
    position: absolute;
    top: 11px;
    right: 50%;
    width: 100%;
    height: 2px;
    background: #ece9e4;
  }
  .steps li.done + li.done::before {
    background: #bc0d0d;
  }
  .dot {
    position: relative;
    z-index: 1;
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #fff;
    border: 2px solid #ddd8d1;
    color: transparent;
    font-size: 13px;
  }
  .done .dot {
    background: #bc0d0d;
    border-color: #bc0d0d;
    color: #fff;
  }
  .now .lbl {
    color: #1c1a19;
    font-weight: 700;
  }
  .cancelled {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 14px 0 4px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #fbeaea;
    color: #a3141b;
    font-size: 13.5px;
    font-weight: 600;
  }
  .sum {
    font-variant-numeric: tabular-nums;
    color: #1c1a19;
  }
  .chev {
    color: #9a928c;
    transition: transform 0.2s;
  }
  .open .chev {
    transform: rotate(180deg);
  }
  @media (max-width: 640px) {
    .row {
      grid-template-columns: auto 1fr auto;
      row-gap: 4px;
      padding: 12px 14px;
    }
    .date {
      grid-column: 2;
      text-align: right;
    }
    .co {
      grid-column: 1 / 3;
      grid-row: 2;
      font-size: 13px;
    }
    .pill {
      grid-row: 1;
      grid-column: 3;
    }
    .sum {
      grid-row: 2;
      grid-column: 3;
      text-align: right;
    }
    .chev {
      display: none;
    }
    .lines {
      padding: 0 14px 14px;
    }
    .hide-sm {
      display: none;
    }
  }
  .pill {
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    white-space: nowrap;
  }
  .blue { background: #e8f0fb; color: #1d4f91; }
  .amber { background: #fff4e5; color: #9a5b00; }
  .violet { background: #f1ecfb; color: #5b3a9a; }
  .green { background: #e7f5ec; color: #1e7a45; }
  .red { background: #fbeaea; color: #a3141b; }
  .lines {
    padding: 0 18px 18px;
    border-top: 1px solid #f1eee9;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13.5px;
    margin-top: 8px;
  }
  th {
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: #9a928c;
    padding: 8px 6px;
  }
  td {
    padding: 9px 6px;
    border-top: 1px solid #f1eee9;
    color: #2b2725;
  }
  .r {
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .strong {
    font-weight: 700;
  }
  .pno {
    color: #9a928c;
    font-weight: 700;
    margin-right: 6px;
  }
  .onote {
    margin-top: 12px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #f6f4f1;
    font-size: 13.5px;
    color: #3a3533;
    white-space: pre-line;
  }
  .foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 16px;
    flex-wrap: wrap;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px dashed #e4dfd8;
  }
  .again {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    border-radius: 10px;
    border: 1px solid #ddd8d1;
    font-weight: 700;
    font-size: 13.5px;
    color: #1c1a19;
    background: #fff;
  }
  .again:hover:not(:disabled) {
    border-color: #bc0d0d;
    color: #bc0d0d;
  }
  dl {
    display: grid;
    grid-template-columns: auto auto;
    gap: 4px 18px;
    font-size: 13.5px;
    color: #5f5853;
  }
  dd {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .g {
    font-size: 16px;
    font-weight: 800;
    color: #1c1a19;
  }
  .ghost {
    height: 240px;
    border-radius: 16px;
    background: #f3f0ec;
  }
  .none {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 64px 16px;
    background: #fff;
    border: 1px solid #ece9e4;
    border-radius: 16px;
    color: #8a827c;
  }
  .none i {
    font-size: 28px;
    color: #c9c2bb;
  }
  .none b {
    color: #1c1a19;
  }
  .none a {
    color: #bc0d0d;
    font-weight: 700;
  }
</style>
