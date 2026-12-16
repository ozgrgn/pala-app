<script>
  import RestService from "$services/rest";
  import { TranslateApiMessage } from "$services/language";
  import { navigate } from "svelte-navigator";
  import ToastService from "$services/toast";
  import ListPage from "$components/Panel/ListPage.svelte";
  import SearchBox from "$components/Panel/SearchBox.svelte";
  import { askConfirm } from "$components/Panel/confirm.js";
  import { matches } from "$components/Panel/listUtils.js";
  import { admin as me } from "$services/store";

  let items = [];
  let loading = true;
  let search = "";

  const load = async () => {
    loading = true;
    const res = await RestService.getAdmins(500, 0);
    if (res?.status) items = res.admins || [];
    else ToastService.error($TranslateApiMessage(res?.message));
    loading = false;
  };
  load();

  const isMe = (x) => !!$me?.email && x.email === $me.email;
  const edit = (x) => navigate(`/panel/update-admin/${x._id}`);
  const remove = (x) =>
    askConfirm(`${x.fullName} adlı yöneticinin panel erişimi silinecek. Emin misin?`, async () => {
      const res = await RestService.deleteAdmin(x._id);
      if (res?.status) {
        ToastService.success("Yönetici silindi");
        load();
      } else ToastService.error($TranslateApiMessage(res?.message));
    });

  $: shown = items.filter((x) => matches(search, x.fullName, x.email));
</script>

<ListPage
  title="Yöneticiler"
  subtitle="Panele giriş yapabilen kişiler · tam yetkili yöneticiler burada görünmez"
  addHref="/panel/create-admin"
  addLabel="Yeni yönetici"
  {loading}
  rows={shown.length}
  filtered={!!search}
  emptyText="Yetki grubuna bağlı yönetici yok."
>
  <svelte:fragment slot="tools">
    <SearchBox bind:value={search} placeholder="İsim ya da e-posta ara" />
  </svelte:fragment>

  <table class="lp-table">
    <thead>
      <tr><th>Yönetici</th><th>Yetki</th><th>Durum</th><th /></tr>
    </thead>
    <tbody>
      {#each shown as x (x._id)}
        <tr class="link" on:click={() => edit(x)}>
          <td>
            <span class="strong">{x.fullName}</span>
            {#if isMe(x)}<span class="pill blue" style="margin-left:6px">Sen</span>{/if}
            <span class="sub">{x.email}</span>
          </td>
          <td>
            {x.permissionGroup?.name || "—"}
          </td>
          <td><span class="pill {x.isActive ? 'green' : 'gray'}">{x.isActive ? "Aktif" : "Pasif"}</span></td>
          <td>
            <div class="acts" on:click|stopPropagation>
              <button type="button" class="rb" on:click={() => edit(x)}><i class="bi bi-pencil" /> Düzenle</button>
              {#if !isMe(x)}
                <button type="button" class="rb icon danger" title="Sil" on:click={() => remove(x)}><i class="bi bi-trash3" /></button>
              {/if}
            </div>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</ListPage>
