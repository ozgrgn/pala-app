<script>
  import RestService from "$services/rest";
  import { TranslateApiMessage } from "$services/language";
  import { navigate } from "svelte-navigator";
  import ToastService from "$services/toast";
  import { panelDrawer } from "$services/store";
  import { onMount } from "svelte";
  import ListPage from "$components/Panel/ListPage.svelte";
  import SearchBox from "$components/Panel/SearchBox.svelte";
  import Segments from "$components/Panel/Segments.svelte";
  import { askDelete } from "$components/Panel/confirm.js";
  import { readUrl, writeUrl } from "$components/Panel/listUtils.js";

  const DEFAULTS = {
    q: "",
    cat: "",
    isActive: undefined,
    catalogActive: undefined,
    campaign: undefined,
    limit: 20,
    skip: 0,
  };
  let state = readUrl(DEFAULTS);

  let items = [];
  let total = 0;
  let counts = { active: 0, pasive: 0 };
  let loading = true;
  let seq = 0;
  let busyId = null;

  // The table is wide; give it the room of the side menu
  onMount(() => setTimeout(() => panelDrawer.set(false), 50));

  let cats = [];
  RestService.getCats(500, 0).then((r) => (cats = r?.cats || []));

  const load = async () => {
    const mine = ++seq;
    loading = true;
    writeUrl(state, DEFAULTS);
    const res = await RestService.getProducts(
      state.limit,
      state.skip,
      state.isActive,
      state.cat || undefined,
      undefined,
      state.q || undefined,
      state.campaign,
      state.catalogActive
    );
    if (mine !== seq) return;
    if (res?.status) {
      items = res.products || [];
      total = res.count || 0;
      counts = { active: res.active || 0, pasive: res.pasive || 0 };
      if (!items.length && state.skip > 0) {
        state = { ...state, skip: Math.max(0, state.skip - state.limit) };
        return load();
      }
    } else ToastService.error($TranslateApiMessage(res?.message));
    loading = false;
  };
  load();

  const set = (patch) => {
    state = { ...state, skip: 0, ...patch };
    load();
  };

  const edit = (x) => navigate(`/panel/update-product/${x._id}`);

  // Send only the flag; the row changes after the server confirms
  const toggleCampaign = async (x) => {
    busyId = x._id;
    const res = await RestService.updateProduct(x._id, { campaign: !x.campaign });
    busyId = null;
    if (res?.status) {
      items = items.map((i) => (i._id === x._id ? { ...i, campaign: !x.campaign } : i));
      ToastService.success(!x.campaign ? "Kampanyaya eklendi" : "Kampanyadan çıkarıldı");
    } else ToastService.error($TranslateApiMessage(res?.message));
  };

  const remove = (x) =>
    askDelete(`${x.no} · ${x.name} silinecek.`, async () => {
      const res = await RestService.deleteProduct(x._id);
      if (res?.status) {
        ToastService.success("Ürün silindi");
        load();
      } else ToastService.error($TranslateApiMessage(res?.message));
    });

  const cover = (x) =>
    [...(x.images || [])]
      .filter((i) => i?.image)
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))[0]?.image;

  // Counts from the server follow the other filters, not the status filter
  $: statusOptions = [
    { label: "Tümü", value: undefined, count: counts.active + counts.pasive },
    { label: "Mağazada", value: true, count: counts.active },
    { label: "Gizli", value: false, count: counts.pasive },
  ];
  const catalogOptions = [
    { label: "Tümü", value: undefined },
    { label: "Katalogda", value: true },
    { label: "Dışında", value: false },
  ];
  const campaignOptions = [
    { label: "Tümü", value: undefined },
    { label: "Kampanyalı", value: true },
  ];
  $: filtered =
    !!state.q ||
    !!state.cat ||
    state.isActive !== undefined ||
    state.catalogActive !== undefined ||
    state.campaign !== undefined;
</script>

<ListPage
  title="Ürünler"
  subtitle="{counts.active + counts.pasive} ürün · {counts.active} tanesi mağazada"
  addHref="/panel/create-product"
  addLabel="Yeni ürün"
  {loading}
  rows={items.length}
  {filtered}
  emptyText="Henüz ürün yok."
  {total}
  limit={state.limit}
  skip={state.skip}
  limits={[20, 50, 100, 500]}
  on:page={(e) => ((state = { ...state, skip: e.detail }), load())}
  on:limit={(e) => set({ limit: e.detail })}
>
  <svelte:fragment slot="tools">
    <SearchBox value={state.q} placeholder="Ürün adı ya da no (PA …)" on:search={(e) => set({ q: e.detail })} />
    <select class="lp-select" value={state.cat} on:change={(e) => set({ cat: e.target.value })}>
      <option value="">Tüm kategoriler</option>
      {#each cats as c}<option value={c._id}>{c.name}</option>{/each}
    </select>
    {#if filtered}
      <button type="button" class="rb" on:click={() => set({ q: "", cat: "", isActive: undefined, catalogActive: undefined, campaign: undefined })}>
        <i class="bi bi-x-lg" /> Filtreleri temizle
      </button>
    {/if}
    <div style="flex-basis:100%;height:0" />
    <Segments label="Mağaza" options={statusOptions} value={state.isActive} on:change={(e) => set({ isActive: e.detail })} />
    <Segments label="Katalog" options={catalogOptions} value={state.catalogActive} on:change={(e) => set({ catalogActive: e.detail })} />
    <Segments label="Kampanya" options={campaignOptions} value={state.campaign} on:change={(e) => set({ campaign: e.detail })} />
  </svelte:fragment>

  <table class="lp-table">
    <thead>
      <tr>
        <th /><th>No</th><th>Ürün</th><th class="c hide-sm">Sıra</th>
        <th>Mağaza</th><th class="hide-sm">Katalog</th><th>Kampanya</th><th />
      </tr>
    </thead>
    <tbody>
      {#each items as x (x._id)}
        <tr class="link" on:click={() => edit(x)}>
          <td style="width:60px">
            {#if cover(x)}
              <img class="thumb" src={cover(x)} alt="" loading="lazy" />
            {:else}
              <span class="thumb empty"><i class="bi bi-image" /></span>
            {/if}
          </td>
          <td class="mono strong nw">{x.no || "—"}</td>
          <td>
            <span class="strong">{x.name}</span>
            <span class="sub">{[x.cat?.name, x.brand?.name].filter(Boolean).join(" · ") || "Kategori yok"}</span>
          </td>
          <td class="c mono muted hide-sm">{x.order ?? "—"}</td>
          <td><span class="pill {x.isActive ? 'green' : 'gray'}">{x.isActive ? "Mağazada" : "Gizli"}</span></td>
          <td class="hide-sm"><span class="pill {x.catalogActive ? 'green' : 'gray'}">{x.catalogActive ? "Katalogda" : "Dışında"}</span></td>
          <td on:click|stopPropagation>
            <button
              type="button"
              class="pill {x.campaign ? 'red' : 'gray'}"
              title={x.campaign ? "Kampanyadan çıkarmak için tıkla" : "Kampanyaya eklemek için tıkla"}
              disabled={busyId === x._id}
              on:click={() => toggleCampaign(x)}
            >
              <i class="bi {x.campaign ? 'bi-tag-fill' : 'bi-tag'}" />
              {x.campaign ? "Kampanyalı" : "Yok"}
            </button>
          </td>
          <td>
            <div class="acts" on:click|stopPropagation>
              <button type="button" class="rb" on:click={() => edit(x)}><i class="bi bi-pencil" /> Düzenle</button>
              <button type="button" class="rb icon danger" title="Sil" on:click={() => remove(x)}><i class="bi bi-trash3" /></button>
            </div>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</ListPage>
