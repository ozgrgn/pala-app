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

  const load = async () => {
    loading = true;
    const res = await RestService.getMemberships(500, 0);
    if (res?.status) items = res.memberships || [];
    else ToastService.error($TranslateApiMessage(res?.message));
    loading = false;
  };
  load();

  const edit = (x) => navigate(`/panel/update-membership/${x._id}`);
  const remove = (x) =>
    askDelete(
      `"${x.name}" fiyat grubu silinecek.`,
      async () => {
        const res = await RestService.deleteMembership(x._id);
        if (res?.status) {
          ToastService.success("Fiyat grubu silindi");
          load();
        } else ToastService.error($TranslateApiMessage(res?.message));
      }
    );

  $: shown = items.filter(
    (x) => (status === undefined || !!x.isActive === status) && matches(search, x.name, x.note)
  );
</script>

<ListPage
  title="Fiyat grupları"
  subtitle="Her müşteri bir gruba bağlıdır ve o grubun fiyatlarını görür"
  addHref="/panel/create-membership"
  addLabel="Yeni fiyat grubu"
  {loading}
  rows={shown.length}
  filtered={!!search || status !== undefined}
  emptyText="Henüz fiyat grubu yok."
>
  <svelte:fragment slot="tools">
    <SearchBox bind:value={search} placeholder="Grup ara" />
    <Segments options={statusOptions(items)} bind:value={status} />
  </svelte:fragment>

  <table class="lp-table">
    <thead>
      <tr><th>Grup</th><th class="hide-sm">Not</th><th>Durum</th><th /></tr>
    </thead>
    <tbody>
      {#each shown as x (x._id)}
        <tr class="link" on:click={() => edit(x)}>
          <td class="strong">{x.name}</td>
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
