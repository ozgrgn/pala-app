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

  let items = [];
  let loading = true;
  let search = "";
  let status = undefined;

  // Catalog order first; categories without an order go to the end
  const byOrder = (a, b) =>
    (Number(a.order) || Infinity) - (Number(b.order) || Infinity) ||
    String(a.name).localeCompare(String(b.name), "tr");

  const load = async () => {
    loading = true;
    const res = await RestService.getCats(500, 0);
    if (res?.status) items = (res.cats || []).sort(byOrder);
    else ToastService.error($TranslateApiMessage(res?.message));
    loading = false;
  };
  load();

  const edit = (x) => navigate(`/panel/update-cat/${x._id}`);
  const remove = (x) =>
    askDelete(`"${x.name}" kategorisi silinecek.`, async () => {
      const res = await RestService.deleteCat(x._id);
      if (res?.status) {
        ToastService.success("Kategori silindi");
        load();
      } else ToastService.error($TranslateApiMessage(res?.message));
    });

  const cover = (x) => (x.images || []).find((i) => i?.image)?.image;

  $: shown = items.filter(
    (x) =>
      (status === undefined || !!x.isActive === status) &&
      matches(search, x.name, x.nameDe, x.note)
  );
</script>

<ListPage
  title="Kategoriler"
  subtitle="{items.length} kategori · katalog sırasına göre"
  addHref="/panel/create-cat"
  addLabel="Yeni kategori"
  {loading}
  rows={shown.length}
  filtered={!!search || status !== undefined}
  emptyText="Henüz kategori yok."
>
  <svelte:fragment slot="tools">
    <SearchBox bind:value={search} placeholder="Kategori ara (TR / DE)" />
    <Segments options={statusOptions(items)} bind:value={status} />
  </svelte:fragment>

  <table class="lp-table">
    <thead>
      <tr><th class="c">Sıra</th><th /><th>Kategori</th><th class="hide-sm">Not</th><th>Durum</th><th /></tr>
    </thead>
    <tbody>
      {#each shown as x (x._id)}
        <tr class="link" on:click={() => edit(x)}>
          <td class="c mono strong">{x.order || "—"}</td>
          <td style="width:60px">
            {#if cover(x)}
              <img class="thumb" src={cover(x)} alt="" loading="lazy" />
            {:else}
              <span class="thumb empty"><i class="bi bi-image" /></span>
            {/if}
          </td>
          <td>
            <span class="strong">{x.name}</span>
            {#if x.nameDe}<span class="sub">{x.nameDe}</span>{/if}
          </td>
          <td class="muted hide-sm">{x.note || "—"}</td>
          <td><span class="pill {x.isActive ? 'green' : 'gray'}">{x.isActive ? "Aktif" : "Pasif"}</span></td>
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
