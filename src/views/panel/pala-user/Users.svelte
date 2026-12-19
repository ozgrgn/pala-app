<script>
  import RestService from "$services/rest";
  import { TranslateApiMessage } from "$services/language";
  import { navigate } from "svelte-navigator";
  import ToastService from "$services/toast";
  import ListPage from "$components/Panel/ListPage.svelte";
  import StoreLinkShare from "$components/Panel/StoreLinkShare.svelte";
  import SearchBox from "$components/Panel/SearchBox.svelte";
  import Segments from "$components/Panel/Segments.svelte";
  import { askDelete } from "$components/Panel/confirm.js";
  import { readUrl, writeUrl } from "$components/Panel/listUtils.js";

  const DEFAULTS = { q: "", isActive: undefined, limit: 20, skip: 0 };
  let state = readUrl(DEFAULTS);

  let items = [];
  let total = 0;
  let loading = true;
  let seq = 0;

  const load = async () => {
    const mine = ++seq;
    loading = true;
    writeUrl(state, DEFAULTS);
    const res = await RestService.getUsers(state.limit, state.skip, state.isActive, state.q || undefined);
    // A slower, older request must not overwrite a newer one
    if (mine !== seq) return;
    if (res?.status) {
      items = res.users || [];
      total = res.count || 0;
      // Deleting the last row of a later page: step back one page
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

  const edit = (x) => navigate(`/panel/update-user/${x._id}`);
  const remove = (x) =>
    askDelete(
      `${x.fullName} (${x.email}) kullanıcısı silinecek; mağazaya bir daha giriş yapamaz.`,
      async () => {
        const res = await RestService.deleteUser(x._id);
        if (res?.status) {
          ToastService.success("Kullanıcı silindi");
          load();
        } else ToastService.error($TranslateApiMessage(res?.message));
      }
    );

  const statusOptions = [
    { label: "Tümü", value: undefined },
    { label: "Giriş açık", value: true },
    { label: "Giriş kapalı", value: false },
  ];
</script>

<ListPage
  title="Kullanıcılar"
  subtitle="Mağazaya giriş yapan hesaplar · {total} kullanıcı"
  {loading}
  rows={items.length}
  filtered={!!state.q || state.isActive !== undefined}
  emptyText="Henüz kullanıcı yok."
  {total}
  limit={state.limit}
  skip={state.skip}
  on:page={(e) => ((state = { ...state, skip: e.detail }), load())}
  on:limit={(e) => set({ limit: e.detail })}
>
  <svelte:fragment slot="actions"><StoreLinkShare /></svelte:fragment>
  <svelte:fragment slot="tools">
    <SearchBox value={state.q} placeholder="İsim ya da e-posta ara" on:search={(e) => set({ q: e.detail })} />
    <Segments options={statusOptions} value={state.isActive} on:change={(e) => set({ isActive: e.detail })} />
  </svelte:fragment>

  <table class="lp-table">
    <thead>
      <tr><th>Kullanıcı</th><th class="hide-sm">Telefon</th><th>Fiyat grubu</th><th>Giriş</th><th /></tr>
    </thead>
    <tbody>
      {#each items as x (x._id)}
        <tr class="link" on:click={() => edit(x)}>
          <td>
            <span class="strong">{x.fullName || "—"}</span>
            <span class="sub">{x.email}</span>
          </td>
          <td class="nw mono hide-sm">{x.phone || "—"}</td>
          <td>
            {#if x.membership?.name}
              {x.membership.name}
            {:else}
              <span class="pill amber" title="Grup seçilmeden mağazaya giriş açılamaz">Grup yok</span>
            {/if}
          </td>
          <td><span class="pill {x.isActive ? 'green' : 'gray'}">{x.isActive ? "Açık" : "Kapalı"}</span></td>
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
