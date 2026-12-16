<script>
  import RestService from "$services/rest";
  import { TranslateApiMessage } from "$services/language";
  import { navigate } from "svelte-navigator";
  import ToastService from "$services/toast";
  import ListPage from "$components/Panel/ListPage.svelte";
  import Segments from "$components/Panel/Segments.svelte";
  import { askConfirm } from "$components/Panel/confirm.js";
  import { statusOptions } from "$components/Panel/listUtils.js";

  let items = [];
  let loading = true;
  let status = undefined;

  const load = async () => {
    loading = true;
    const res = await RestService.getSliders(500, 0);
    if (res?.status)
      items = (res.sliders || []).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
    else ToastService.error($TranslateApiMessage(res?.message));
    loading = false;
  };
  load();

  const edit = (x) => navigate(`/panel/update-slider/${x._id}`);
  const remove = (x) =>
    askConfirm("Bu slider görseli silinecek. Emin misin?", async () => {
      const res = await RestService.deleteSlider(x._id);
      if (res?.status) {
        ToastService.success("Slider silindi");
        load();
      } else ToastService.error($TranslateApiMessage(res?.message));
    });

  $: shown = items.filter((x) => status === undefined || !!x.isActive === status);
</script>

<ListPage
  title="Slider"
  subtitle="Mağaza ana sayfasındaki görseller, sıraya göre"
  addHref="/panel/create-slider"
  addLabel="Yeni görsel"
  {loading}
  rows={shown.length}
  filtered={status !== undefined}
  emptyText="Henüz slider görseli yok."
>
  <svelte:fragment slot="tools">
    <Segments options={statusOptions(items)} bind:value={status} />
  </svelte:fragment>

  <table class="lp-table">
    <thead>
      <tr><th class="c">Sıra</th><th>Görsel</th><th>Durum</th><th /></tr>
    </thead>
    <tbody>
      {#each shown as x (x._id)}
        <tr class="link" on:click={() => edit(x)}>
          <td class="c mono strong" style="width:70px">{x.order ?? "—"}</td>
          <td>
            {#if x.image}
              <img class="thumb wide" style="width:200px;height:72px" src={x.image} alt="" loading="lazy" />
            {:else}
              <span class="thumb wide empty"><i class="bi bi-image" /></span>
            {/if}
          </td>
          <td><span class="pill {x.isActive ? 'green' : 'gray'}">{x.isActive ? "Yayında" : "Gizli"}</span></td>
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
