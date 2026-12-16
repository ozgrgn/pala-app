<script>
  import RestService from "$services/rest";
  import { TranslateApiMessage } from "$services/language";
  import { navigate } from "svelte-navigator";
  import ToastService from "$services/toast";
  import ListPage from "$components/Panel/ListPage.svelte";
  import Segments from "$components/Panel/Segments.svelte";
  import { askConfirm } from "$components/Panel/confirm.js";

  // Stored values stay as they were ("Giriş" / "Çıkış"), shown as on the form
  const PLACES = { Giriş: "Giriş", Çıkış: "Son" };

  let items = [];
  let loading = true;
  let place = undefined;

  const load = async () => {
    loading = true;
    const res = await RestService.getCatalogImages(500, 0);
    if (res?.status)
      items = (res.catalogImages || []).sort(
        (a, b) =>
          String(a.place).localeCompare(String(b.place), "tr") ||
          (Number(a.order) || 0) - (Number(b.order) || 0)
      );
    else ToastService.error($TranslateApiMessage(res?.message));
    loading = false;
  };
  load();

  const edit = (x) => navigate(`/panel/update-catalogImage/${x._id}`);
  const remove = (x) =>
    askConfirm("Bu katalog sayfası silinecek. Emin misin?", async () => {
      const res = await RestService.deleteCatalogImage(x._id);
      if (res?.status) {
        ToastService.success("Katalog resmi silindi");
        load();
      } else ToastService.error($TranslateApiMessage(res?.message));
    });

  $: placeOptions = [
    { label: "Tümü", value: undefined, count: items.length },
    ...Object.entries(PLACES).map(([value, label]) => ({
      label,
      value,
      count: items.filter((i) => i.place === value).length,
    })),
  ];
  $: shown = items.filter((x) => place === undefined || x.place === place);
</script>

<ListPage
  title="Katalog resimleri"
  subtitle="Kataloğun başına ve sonuna eklenen tam sayfa görseller"
  addHref="/panel/create-catalogImage"
  addLabel="Yeni sayfa"
  {loading}
  rows={shown.length}
  filtered={place !== undefined}
  emptyText="Henüz katalog resmi yok."
>
  <svelte:fragment slot="tools">
    <Segments options={placeOptions} bind:value={place} label="Yer" />
  </svelte:fragment>

  <table class="lp-table">
    <thead>
      <tr><th>Görsel</th><th>Yer</th><th class="c">Sıra</th><th /></tr>
    </thead>
    <tbody>
      {#each shown as x (x._id)}
        <tr class="link" on:click={() => edit(x)}>
          <td style="width:90px">
            {#if x.image}
              <img class="thumb" style="width:56px;height:78px" src={x.image} alt="" loading="lazy" />
            {:else}
              <span class="thumb empty" style="width:56px;height:78px"><i class="bi bi-image" /></span>
            {/if}
          </td>
          <td><span class="pill {x.place === 'Giriş' ? 'blue' : 'violet'}">{PLACES[x.place] || x.place || "—"}</span></td>
          <td class="c mono strong">{x.order ?? "—"}</td>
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
