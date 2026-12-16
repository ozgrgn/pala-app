<script>
  import Alert from "$components/Alert.svelte";
  import ImageArray from "$components/Form/ImageArray.svelte";
  import Input from "$components/Form/Input.svelte";
  import NumberInput from "$components/Form/NumberInput.svelte";
  import Select from "$components/Form/Select.svelte";
  import Textarea from "$components/Form/Textarea.svelte";
  import TextEditor from "$components/Form/TextEditor.svelte";
  import Switch from "$components/Switch.svelte";
  import { Translate, TranslateApiMessage } from "$services/language";
  import RestService from "$services/rest.js";
  import ToastService from "$services/toast";
  import { navigate, useParams } from "svelte-navigator";
  import { bind } from "svelte-simple-modal";
  import { modal, panelDrawer } from "$services/store";
  import { onMount } from "svelte";
  import PasswordInput from "../../../components/Form/PasswordInput.svelte";

  let products;
  let basePriceId;
  let targetPriceId;
  let newPrices;
  let percent = 0;
  let _memberships = [];
  let pass
  onMount(() => {
    setTimeout(() => {
      panelDrawer.set(false);
    }, 50);
  });
  const sendApprove = () => {
    modal.set(
      bind(Alert, {
        message: `${
          memberships.find((item) => item._id == targetPriceId).name
        } fiyat grubundaki fiyatlar,${
          memberships.find((item) => item._id == basePriceId).name
        } fiyatlarına %${percent} eklenmiş haliyle değişecek. Onaylıyor musunuz?`,
        answer: (message) => {
          if (message) {
            send();
          }
          modal.set(null);
        },
      })
    );
  };
  $: if (targetPriceId) {
    getProducts();
  }
  const getProducts = async () => {
    let response = await RestService.getProducts();
    if (response && response["status"]) {
      products = response["products"];
    } else ToastService.error($TranslateApiMessage(response?.message));
  };
  let sending = false;
  let skipped = [];
  const send = async () => {
    if (sending) return;
    sending = true;
    // Only ids and prices go to the server; other fields stay as they are in the DB
    const payload = products.map((p) => ({ _id: p._id, prices: p.prices }));
    const response = await RestService.updatePrices(payload);
    sending = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      newPrices = false;
      getProducts();
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };

  const updatePrices = async () => {
    const pct = Number(percent);
    if (!Number.isFinite(pct)) {
      ToastService.error("Geçerli bir yüzde girin.");
      return;
    }
    const target = memberships.find((m) => m._id == targetPriceId);
    skipped = [];
    products.forEach((product, i) => {
      product.prices = product.prices || [];
      const base = Number(product.prices.find((p) => p._id == basePriceId)?.price);
      // No base price: leave this product's target price untouched
      if (!Number.isFinite(base) || base <= 0) {
        skipped.push(product.no || product.name);
        return;
      }
      let entry = product.prices.find((p) => p._id == targetPriceId);
      if (!entry) {
        entry = { name: target?.name, _id: targetPriceId };
        product.prices.push(entry);
      }
      entry.price = Math.round(base * (1 + pct / 100) * 100) / 100;
      products[i] = product;
    });
    newPrices = true;
    if (skipped.length) {
      ToastService.error(
        `${skipped.length} üründe referans fiyat yok, bu ürünlerin fiyatı değiştirilmedi.`
      );
    }
  };
  let memberships;
  const getMemberships = async () => {
    let response = await RestService.getMemberships();
    memberships = response?.["memberships"] || [];
    memberships.forEach((membership) => {
      membership.price = 0;
    });
  };

  getMemberships();
  $: if (basePriceId) {
    _memberships = (memberships || []).filter((item) => item._id != basePriceId);
  }
  // const tmp = async () => {
  //   let response = await RestService.tmp();
  // }
  // tmp()
</script>
{#if pass && pass=="1453"}
<div class="flex flex-wrap mt-4 h-screen relative">
  <div class="w-full mb-12 px-2 lg:px-4">
    <button
      class="bg-white text-blue-600 hover:text-red-700 mb-2 border rounded font-bold text-xs px-4 py-2 rounded shadow hover:shadow-lg outline-none focus:outline-none mr-1"
      type="button"
      on:click={() => {
        navigate("/panel/cats");
      }}
    >
      <i class="fa fa-arrow-left" />
      {$Translate("Back")}
    </button>
    <div
      class="relative flex flex-col min-w-0 break-words w-full mb-6 shadow-lg rounded bg-gray-100"
    >
      <div class="rounded-t mb-0 px-4 py-3 border-0">
        <div class="text-center flex justify-between">
          <h3 class="font-semibold text-lg text-blueGray-700">
            Toplu Fiyat Güncelle
          </h3>
        </div>
      </div>
      <div class="flex-auto px-4 lg:px-10 py-10 pt-0">
        <div class="flex flex-wrap my-4">
          <div class="w-full lg:w-4/12 px-4">
            <div class="relative w-full mb-3">
              <label
                class="block text-blueGray-600 text-xs font-bold mb-2"
                for="grid-name"
              >
                Referans Fiyat Grubu
              </label>
              {#if memberships}
                <Select
                  bind:value={basePriceId}
                  title="Referans Fiyat Grubunu Seçin"
                  values={memberships}
                  valuesKey={"_id"}
                  valuesTitleKey={"name"}
                  customClass={"w-full bg-slate-200 h-10"}
                  disabled={newPrices}
                />
              {/if}
            </div>
          </div>
          <div class="w-full lg:w-4/12 px-4">
            <div class="relative w-full mb-3">
              <label
                class="block text-blueGray-600 text-xs font-bold mb-2"
                for="grid-name"
              >
                Değişecek Fiyat Grubu
              </label>
              {#if memberships}
                <Select
                  bind:value={targetPriceId}
                  title="Değişecek Fiyat Grubunu Seçin"
                  values={_memberships}
                  valuesKey={"_id"}
                  valuesTitleKey={"name"}
                  customClass={"w-full bg-slate-200 h-10"}
                  disabled={newPrices}
                />
              {/if}
            </div>
          </div>
          <div class="w-full lg:w-2/12 px-4">
            <div class="relative w-full mb-3">
              <label
                class="block text-blueGray-600 text-xs font-bold mb-2"
                for="grid-name"
              >
                Değişim <span class="font-normal italic"></span>
              </label>
              {#if memberships}
                <NumberInput
                  bind:value={percent}
                  customClass="appearance-none h-10"
                  required={false}
                  disabled={newPrices}
                />
                <div class="absolute top-[2rem] right-2">%</div>
              {/if}
            </div>
          </div>
          <div class="w-full lg:w-2/12 px-4">
            <div class="relative w-full mb-3 py-6">
              {#if memberships}
                {#if !newPrices}
                  <button
                    on:click={() => {
                      updatePrices();
                    }}
                    class="bg-orange-500 disabled:bg-red-300 h-9 text-white active:bg-bred-400 font-bold text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1"
                    disabled={!basePriceId || !targetPriceId}
                  >
                    Fiyatları Güncelle
                  </button>
                {:else}
                  <button
                    on:click={() => {
                      sendApprove();
                    }}
                    class="bg-green-500 disabled:bg-red-300 h-9 text-white active:bg-bred-400 font-bold text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1"
                    disabled={sending}
                  >
                    {sending ? "Kaydediliyor..." : "Tümünü Değiştir"}
                  </button>
                {/if}
              {/if}
            </div>
          </div>
        </div>
        <div class="flex flex-wrap my-4">
          {#if products && basePriceId && targetPriceId}
            <table class=" items-center w-full bg-white border-collapse">
              <thead>
                <tr>
                  <th
                    class="px-6 align-middle border border-solid py-3 text-xs border-l-0 border-r-0 whitespace-nowrap font-semibold
                bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                  >
                    Resim
                  </th>
                  <th
                    class="px-6 align-middle border border-solid py-3 text-xs border-l-0 border-r-0 whitespace-nowrap font-semibold
                  bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                  >
                    No
                  </th>
                  <th
                    class="px-6 align-middle border border-solid py-3 text-xs border-l-0 border-r-0 whitespace-nowrap font-semibold
                bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                  >
                    {memberships.find(
                      (membership) => membership._id == basePriceId
                    ).name}</th
                  >
                  <th
                    class="px-6 align-middle border border-solid py-3 text-xs border-l-0 border-r-0 whitespace-nowrap font-semibold
              bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                  >
                    {memberships.find(
                      (membership) => membership._id == targetPriceId
                    ).name}</th
                  >
                </tr>
              </thead>
              {#each products as product}
                <tr class="">
                  <td
                    class="border-t-0 border px-2 flex justify-center align-middle border-l-0 border-r-0 text-xs whitespace-nowrap text-center font-medium"
                  >
                    {#if product.images[0]?.image}
                      <img
                        class="w-10 h-16 object-contain"
                        src={product.images[0]?.image}
                        alt=""
                      />
                    {:else}
                      <div class="h-16 flex justify-center items-center">-</div>
                    {/if}
                  </td>
                  <td
                    class="border-t-0 border px-2 align-middle text-xs whitespace-nowrap text-center font-medium {product?.isActive ==
                    false
                      ? 'text-red-500'
                      : 'text-green-700 '}">{product.no}</td
                  >

                  <td
                    class="border-t-0 border px-2 align-middle border text-xs whitespace-nowrap text-center font-semibold"
                  >
                    {product.prices?.find((price) => price._id == basePriceId)
                      ?.price
                      ? product.prices?.find((price) => price._id == basePriceId)
                          ?.price
                      : "-"}
                    {product.prices?.find((price) => price._id == basePriceId)
                      ?.price
                      ? "€"
                      : ""}</td
                  >
                  <td
                    class="border-t-0 border px-2 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap text-center font-semibold"
                  >
                    {product.prices.find((price) => price._id == targetPriceId)
                      ?.price
                      ? product.prices.find(
                          (price) => price._id == targetPriceId
                        ).price
                      : "-"}
                    {product.prices.find((price) => price._id == targetPriceId)
                      ?.price
                      ? "€"
                      : ""}</td
                  >
                </tr>{/each}
            </table>
          {/if}
        </div>
      </div>
    </div>
  </div>
</div>
{:else}
<div class="flex-auto px-4 lg:px-10 py-10 pt-0">
  <div class="flex flex-wrap my-4">
<div class="relative w-full mb-3">
  <label
    class="block  text-blueGray-600 text-xs font-bold mb-2"
    for="grid-password"
  >
    {$Translate("Password")}
  </label>

  <Input
    bind:value={pass}
    name={"password"}

    placeholder={$Translate("Your-password")}
    required={true}
    autocomplete={"new-password"}
  />
</div>
  </div>
</div>
{/if}
