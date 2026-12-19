<script>
  import RestService from "$services/rest";
  import { TranslateApiMessage } from "$services/language";
  import { navigate } from "svelte-navigator";
  import ToastService from "$services/toast";
  import { bind } from "svelte-simple-modal";
  import { modal } from "$services/store";
  import ListPage from "$components/Panel/ListPage.svelte";
  import StoreLinkShare from "$components/Panel/StoreLinkShare.svelte";
  import SearchBox from "$components/Panel/SearchBox.svelte";
  import Segments from "$components/Panel/Segments.svelte";
  import { askDelete } from "$components/Panel/confirm.js";
  import { readUrl, writeUrl } from "$components/Panel/listUtils.js";
  import ApproveCustomer from "./ApproveCustomer.svelte";

  const DEFAULTS = { q: "", sort: "name", limit: 20, skip: 0 };
  let state = readUrl(DEFAULTS);

  let items = [];
  let total = 0;
  let loading = true;
  let seq = 0;

  let memberships = [];
  RestService.getMemberships().then((r) => (memberships = r?.memberships || []));
  $: groupName = (id) => memberships.find((m) => m._id === id)?.name;

  const load = async () => {
    const mine = ++seq;
    loading = true;
    writeUrl(state, DEFAULTS);
    const res = await RestService.getCustomers(
      state.limit,
      state.skip,
      undefined,
      state.q || undefined,
      state.sort === "new" ? undefined : state.sort
    );
    if (mine !== seq) return;
    if (res?.status) {
      items = res.customers || [];
      total = res.count || 0;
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

  const edit = (x) => navigate(`/panel/update-customer/${x._id}`);

  const approve = (x) =>
    modal.set(
      bind(ApproveCustomer, {
        customer: x,
        memberships,
        onDone: () => {
          modal.set(null);
          load();
        },
        onCancel: () => modal.set(null),
      })
    );

  const remove = (x) =>
    askDelete(`"${x.name}" firması silinecek.`, async () => {
      const res = await RestService.deleteCustomer(x._id);
      if (res?.status) {
        ToastService.success("Firma silindi");
        load();
      } else ToastService.error($TranslateApiMessage(res?.message));
    });

  const sortOptions = [
    { label: "Firma adı", value: "name" },
    { label: "Kullanıcı", value: "username" },
    { label: "En yeni", value: "new" },
  ];
</script>

<ListPage
  title="Firmalar"
  subtitle="{total} firma · onay bekleyenler her zaman en üstte"
  addHref="/panel/create-customer"
  addLabel="Yeni firma"
  {loading}
  rows={items.length}
  filtered={!!state.q}
  emptyText="Henüz firma yok."
  {total}
  limit={state.limit}
  skip={state.skip}
  on:page={(e) => ((state = { ...state, skip: e.detail }), load())}
  on:limit={(e) => set({ limit: e.detail })}
>
  <svelte:fragment slot="actions"><StoreLinkShare /></svelte:fragment>
  <svelte:fragment slot="tools">
    <SearchBox value={state.q} placeholder="Firma adı ya da no ara" on:search={(e) => set({ q: e.detail })} />
    <span class="lp-spacer" />
    <Segments label="Sırala" options={sortOptions} value={state.sort} on:change={(e) => set({ sort: e.detail })} />
  </svelte:fragment>

  <table class="lp-table">
    <thead>
      <tr><th class="hide-sm">No</th><th>Firma</th><th class="hide-sm">Kullanıcı</th><th class="hide-sm">Fiyat grubu</th><th>Durum</th><th /></tr>
    </thead>
    <tbody>
      {#each items as x (x._id)}
        <tr class="link" on:click={() => edit(x)}>
          <td class="mono muted nw hide-sm">{x.no || "—"}</td>
          <td>
            <span class="strong">{x.name}</span>
            <span class="sub">
              {[x.city, x.country ? x.country.toUpperCase() : ""].filter(Boolean).join(" · ") || "—"}
              {#if x.phone}· {x.phone}{/if}
            </span>
          </td>
          <td class="hide-sm">
            {#if x.user}
              <span>{x.user.fullName || "—"}</span>
              <span class="sub">{x.user.phone || x.user.email || ""}</span>
            {:else}
              <span class="muted">Kullanıcı yok</span>
            {/if}
          </td>
          <td class="hide-sm">{groupName(x.user?.membership) || "—"}</td>
          <td>
            {#if x.pending}
              <span class="nw" on:click|stopPropagation>
                <span class="pill amber">Onay bekliyor</span>
                <button
                  type="button"
                  class="rb primary"
                  title="Firma, kullanıcı ve fiyat grubu tek adımda"
                  on:click={() => approve(x)}
                >
                  <i class="bi bi-check2-circle" /> Onayla
                </button>
              </span>
            {:else}
              <span class="pill green">Aktif</span>
            {/if}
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
