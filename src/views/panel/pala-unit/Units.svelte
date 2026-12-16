<script>
  import RestService from "$services/rest";
  import { TranslateApiMessage } from "$services/language";
  import { navigate } from "svelte-navigator";
  import ToastService from "$services/toast";
  import ListPage from "$components/Panel/ListPage.svelte";
  import SearchBox from "$components/Panel/SearchBox.svelte";
  import Segments from "$components/Panel/Segments.svelte";
  import { askDelete } from "$components/Panel/confirm.js";
  import { matches, statusOptions } from "$components/Panel/listUtils.js";

  // "Adet" is the base unit every price is counted in; it cannot be changed
  const PIECE_UNIT_ID = "63bb0c70f638ea468ffd4942";

  let items = [];
  let loading = true;
  let search = "";
  let status = undefined;

  const load = async () => {
    loading = true;
    const res = await RestService.getUnits(500, 0);
    if (res?.status) items = res.units || [];
    else ToastService.error($TranslateApiMessage(res?.message));
    loading = false;
  };
  load();

  const locked = (x) => x._id === PIECE_UNIT_ID;
  const edit = (x) => !locked(x) && navigate(`/panel/update-unit/${x._id}`);
  const remove = (x) =>
    askDelete(`"${x.name}" birimi silinecek.`, async () => {
      const res = await RestService.deleteUnit(x._id);
      if (res?.status) {
        ToastService.success("Birim silindi");
        load();
      } else ToastService.error($TranslateApiMessage(res?.message));
    });

  $: shown = items.filter(
    (x) =>
      (status === undefined || !!x.isActive === status) &&
      matches(search, x.name, x.nameDe, x.note)
  );
</script>

<ListPage
  title="Birimler"
  subtitle="Ürünlerin satıldığı paketler (Adet, Koli …)"
  addHref="/panel/create-unit"
  addLabel="Yeni birim"
  {loading}
  rows={shown.length}
  filtered={!!search || status !== undefined}
  emptyText="Henüz birim yok."
>
  <svelte:fragment slot="tools">
    <SearchBox bind:value={search} placeholder="Birim ara" />
    <Segments options={statusOptions(items)} bind:value={status} />
  </svelte:fragment>

  <table class="lp-table">
    <thead>
      <tr><th>Birim</th><th class="hide-sm">Not</th><th>Durum</th><th /></tr>
    </thead>
    <tbody>
      {#each shown as x (x._id)}
        <tr class:link={!locked(x)} on:click={() => edit(x)}>
          <td>
            <span class="strong">{x.name}</span>
            {#if x.nameDe}<span class="sub">{x.nameDe}</span>{/if}
          </td>
          <td class="muted hide-sm">{x.note || "—"}</td>
          <td><span class="pill {x.isActive ? 'green' : 'gray'}">{x.isActive ? "Aktif" : "Pasif"}</span></td>
          <td>
            {#if locked(x)}
              <div class="acts"><span class="pill gray" title="Fiyatlar bu birim üzerinden hesaplanır"><i class="bi bi-lock" /> Temel birim</span></div>
            {:else}
              <div class="acts" on:click|stopPropagation>
                <button type="button" class="rb" on:click={() => edit(x)}><i class="bi bi-pencil" /> Düzenle</button>
                <button type="button" class="rb icon danger" title="Sil" on:click={() => remove(x)}><i class="bi bi-trash3" /></button>
              </div>
            {/if}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</ListPage>
