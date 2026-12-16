<script>
  import Input from "$components/Form/Input.svelte";
  import Select from "$components/Form/Select.svelte";
  import { Translate, TranslateApiMessage } from "$services/language";
  import RestService from "$services/rest.js";
  import ToastService from "$services/toast";
  import { onMount } from "svelte";
  import { navigate, useParams } from "svelte-navigator";
  const params = useParams();
  import { bind } from "svelte-simple-modal";
  import { modal } from "$services/store";
  import Alert from "$components/Alert.svelte";
  const deleteAdminApprove = (adminId) => {
    modal.set(
      bind(Alert, {
        message: "Bu işlemi onaylıyor musunuz ?",
        answer: (message) => {
          if (message) {
            deleteAdmin(adminId);
          }
          modal.set(null);
        },
      })
    );
  };

  let permissionGroups;
  let admin;

  let values = [
    { key: "fullName", customValue: null },
    { key: "email", customValue: null },
    { key: "password", customValue: null, resetValue: true },
    { key: "super", customValue: null },
    { key: "permissionGroup", customValue: null },
  ];

  onMount(() => {
    getPermissionGroups();
  });

  const getPermissionGroups = async () => {
    let getPermissionGroupsResponse = await RestService.getPermissionGroups();

    permissionGroups = getPermissionGroupsResponse["permissionGroups"];
  };

  const updateAdmin = async () => {
    let editedAdmin = {};
    values.map((v) => {
      editedAdmin[v.key] = admin[v.key].value;
    });

    let response = await RestService.updateAdmin(admin._id, editedAdmin);
    if (response["status"]) {
      ToastService.success($Translate("Successfully-completed"));
      navigate("/panel/admins");
    } else {
      ToastService.error($TranslateApiMessage(response.message));
    }
  };

  const getAdmin = async () => {
    let response = await RestService.getAdmin($params.adminId);

    if (response["status"]) {
      values.map((v) => {
        if (v.customValue) {
          response["admin"][v.key] = {
            value: response["admin"][v.key][v.customValue],
          };
        } else {
          response["admin"][v.key] = { value: response["admin"][v.key] };
        }

        if (v.resetValue) {
          response["admin"][v.key] = { value: null };
        }
      });
      admin = {
        ...response["admin"],
      };
    } else {
      ToastService.error($TranslateApiMessage(response.message));
    }
  };

  getAdmin();

  const deleteAdmin = async (adminId) => {
    let response = await RestService.deleteAdmin(adminId);
    if (response["status"]) {
      ToastService.success("İşlem başarılı");
      navigate("/panel/admins");
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<div class="flex flex-wrap mt-4 h-screen relative">
  <div class="w-full mb-12 px-2 lg:px-4 ">
    <div class="flex justify-between">
      <button
        class="bg-white text-blue-600 hover:text-red-700 mb-2 border rounded font-bold text-xs px-4 py-2 rounded shadow hover:shadow-lg outline-none focus:outline-none mr-1 "
        type="button"
        on:click={() => {
          navigate("/panel/admins");
        }}
      >
        <i class="fa fa-arrow-left" />
        {$Translate("Back")}
      </button>

      <button
        class="pbtn-danger bg-white text-blue-600 hover:text-red-700 mb-2 border rounded font-bold text-xs px-4 py-2 rounded shadow hover:shadow-lg outline-none focus:outline-none mr-1 "
        type="button"
        on:click={() => deleteAdminApprove($params.adminId)}
      >
        <i class="fa fa-trash" />
        Sil
      </button>
    </div>

    <div
      class="relative flex flex-col min-w-0 break-words w-full mb-6 shadow-lg rounded bg-gray-100"
    >
      <div class="rounded-t mb-0 px-4 py-3 border-0">
        <div class="text-center flex justify-between">
          <h3 class="font-semibold text-lg text-blueGray-700">
            Admin güncelle
          </h3>
        </div>
      </div>
      <div class="flex-auto px-4 lg:px-10 py-10 pt-0">
        {#if admin}
          <div class="flex flex-wrap my-4">
            <div class="w-full lg:w-6/12 px-4">
              <div class="relative w-full mb-3">
                <label
                  class="block  text-blueGray-600 text-xs font-bold mb-2"
                  for="grid-name"
                >
                  Admin başlığı
                </label>

                <Input
                  bind:value={admin.fullName.value}
                  bind:isValid={admin.fullName.isValid}
                  placeholder={"Tam isim"}
                  required={true}
                />
              </div>
            </div>
            <div class="w-full lg:w-6/12 px-4">
              <div class="relative w-full mb-3">
                <label
                  class="block  text-blueGray-600 text-xs font-bold mb-2"
                  for="grid-name"
                >
                  Admin e-posta adresi
                </label>

                <Input
                  bind:value={admin.email.value}
                  bind:isValid={admin.email.isValid}
                  placeholder={"Mail adresi"}
                  required={true}
                />
              </div>
            </div>
            <div class="w-full lg:w-6/12 px-4">
              <div class="relative w-full mb-3">
                <label
                  class="block  text-blueGray-600 text-xs font-bold mb-2"
                  for="grid-name"
                >
                  Admin şifresi
                </label>

                <Input
                  bind:value={admin.password.value}
                  bind:isValid={admin.password.isValid}
                  placeholder={"Şifre"}
                  required={true}
                />
              </div>
            </div>

            <div class="w-full lg:w-6/12 px-4">
              <div class="relative w-full mb-3">
                <label
                  class="block  text-blueGray-600 text-xs font-bold mb-2"
                  for=""
                >
                  Admin grubu
                </label>

                {#if permissionGroups}
                  <Select
                    bind:value={admin.permissionGroup.value}
                    bind:isValid={admin.permissionGroup.isValid}
                    values={permissionGroups}
                    title={"Etkinlik seç"}
                    valuesKey={"_id"}
                    valuesTitleKey={"name"}
                    customClass={"w-full border-0"}
                  />
                {/if}
              </div>
            </div>
          </div>
          <div class="flex flex-wrap">
            <div class="w-full lg:w-12/12 px-4 text-right mt-5">
              <button
                on:click={updateAdmin}
                disabled={!admin.fullName.isValid || !admin.email.isValid}
                class="bg-green-500 disabled:bg-red-300 text-white active:bg-bred-400 font-bold  text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 "
                type="button"
              >
                {$Translate("Update")}
              </button>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>
