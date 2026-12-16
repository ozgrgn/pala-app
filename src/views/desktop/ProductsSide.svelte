<script>
  import { Translate, LocalizedName, FormatQuantity } from "$services/language";
  import RestService from "$services/rest.js";
  import {TranslateApiMessage } from "../../services/language";
  import Select from "$components/Form/Select.svelte";
  import { link, navigate } from "svelte-navigator";
  import { modal, search, campaign, salesItems } from "$services/store";
  import { bind } from "svelte-simple-modal";
  import Alert from "$components/Alert.svelte";
  import ToastService from "$services/toast";
  import { useParams } from "svelte-navigator";
  import Input from "$components/Form/Input.svelte";
  const params = useParams();
let tempSearch

  const deleteItemApprove = (index) => {
    $salesItems.splice(index, 1);
    salesItems.set($salesItems);
  };
  const approveBasket = () => {
    if (loading) return;
    modal.set(
      bind(Alert, {
        message: $Translate("cart.confirmQ"),
        answer: (message) => {
          if (message) {
            approve();
          }
          modal.set(null);
        },
      })
    );
  };

  const getCats = async () => {
    let response = await RestService.getCats(undefined, undefined, true);
    cats = response?.["cats"];
  };
  getCats();

  const getCustomersByUserId = async () => {
    let getCustomersByUserIdResponse = await RestService.getCustomersByUserId();
    if (
      getCustomersByUserIdResponse &&
      getCustomersByUserIdResponse["status"]
    ) {
      customers = getCustomersByUserIdResponse["customers"];
      if (customers && customers[0] && customers[0]._id) {
        customerId = customers[0]._id;
      }
      else {
        ToastService.error($Translate("cart.noCompany"))
      }
    }

  };

  getCustomersByUserId();

  let cats;
  let customers;
  let customerId;
  let loading=false
  $: total =
    $salesItems && $salesItems.length > 0
      ? Number($salesItems.reduce((a, b) => a + b?.total, 0).toFixed(2))
      : 0;

  const approve = async () => {
    // One order per click: ignore repeats while the first request is running
    if (loading) return;
    if (!customerId) {
      ToastService.error($Translate("cart.noCompany"));
      return;
    }
    loading = true;
    const kdv =
      customers?.[0]?.country == "de" ? Number((total * 0.19).toFixed(2)) : 0;
    const approveResponse = await RestService.addTransactionByUser({
      salesItems: $salesItems,
      customerId,
      total,
      kdv,
    });
    if (approveResponse?.status) {
      ToastService.success($Translate("cart.sent"));
      salesItems.set(null);
      window.location.reload();
    } else {
      ToastService.error($TranslateApiMessage(approveResponse?.message));
      loading = false;
    }
  };
$: if(tempSearch) {
  search.set(null)
}
const onKeyPress = e => {
    if (e.charCode === 13) {
    console.log("enter")
    search.set(tempSearch);}
  };
</script>
<svelte:window  on:keypress={onKeyPress}/>
<div class=" flex flex-col gap-4">
  <div class="border p-4">
    <div class="relative">
      <Input
        bind:value={tempSearch}
        placeholder={$Translate("search.placeholder")}
        customClass="pl-10"
      />
      <div class="absolute top-2 left-2"><i class="bi bi-search" /></div>
      <div class="absolute top-0 right-2 flex items-center justify-center"><button  on:click={()=>{search.set(tempSearch)}}  class="bg-[#17a34a] text-white text-sm px-2 mt-[0.4rem] h-6 rounded">{$Translate("search.button")}</button></div>

    </div>
  </div>
  <div class="border p-4">
    <h3 class="text-lg font-bold pb-2">{$Translate("side.categories")}</h3>

    <div class="flex flex-col justify-center">
      <a use:link href="/store/category/all">
        <h2
          class="text-[#777] mb-1 {$params.catid == undefined
            ? 'font-semibold'
            : ''}"
        >
          {$Translate("common.all")}
        </h2></a
      >

      {#if cats}
        {#each cats as cat}
          <a use:link href="/store/category/{cat._id}">
            <h2
              class="text-[#777] mb-1 {cat._id == $params.catid
                ? 'font-semibold'
                : ''}"
            >
              {$LocalizedName(cat)}
            </h2></a
          >
        {/each}
        <div class="flex items-center pt-3">
          <input type="checkbox" on:click={campaign.set(!$campaign)} />
          <h2 class="text-[#777] pl-1">{$Translate("side.campaign")}</h2>
        </div>
      {/if}
    </div>
  </div>

<div class="h-full top-0">
  <div class="sticky top-5 border p-4 my-4  ">
    <h3 class="text-lg font-bold pb-2">{$Translate("cart.title")}</h3>
    {#if $salesItems && $salesItems.length > 0}
      <div class="flex flex-col gap-y-2">
        {#each $salesItems as salesItem, i}
          <div class="flex">
            <span class="text-sm text-[#777] truncate overflow-hidden w-1/2 ">
              {salesItem.productName}
            </span>
            <span class="text-sm text-[#777] w-1/2 text-right pr-1"
              >{$FormatQuantity(salesItem)}</span
            >
            <button
              on:click={() => {
                deleteItemApprove(i);
              }}
              type="button"
            >
              <i
                class=" flex justify-start  hover:text-red-600 text-red-500 bi bi-bag-x-fill ease-linear transition-all duration-150"
              />
            </button>
          </div>
        {/each}
        <div class="w-full flex justify-end pt-3">
          <span class="text-sm font-medium text-right text-[#777] w-2/3"
            >{$Translate("cart.net")}
          </span>
          <span class="text-sm font-medium text-[#777] w-1/3 pl-1 flex justify-end"
            >{Number(total).toFixed(2)} €</span
          >
        </div>
        <div class="w-full flex justify-end pt-1">
          <span class="text-sm font-medium text-right text-[#777] w-2/3"
            >{customers && customers[0].country=="de"?"19 %":""} {$Translate("cart.vatLabel")}:
          </span>
          <span class="text-sm font-medium text-[#777] w-1/3 pl-1 flex justify-end"
            >{customers && customers[0].country=="de"?Number(total*0.19).toFixed(2):0} €</span
          >
        </div>
        <div class="w-full flex justify-end pt-1">
          <span class="text-sm font-medium text-right text-[#777] w-2/3"
            >{$Translate("cart.total")}
          </span>
          <span class="text-sm font-medium text-[#777] w-1/3 pl-1 flex justify-end"
            >{Number(Number(total)+ Number((customers && customers[0].country=="de"?Number(total*0.19).toFixed(2):0))).toFixed(2)}€</span
          >
        </div>
        {#if customers && customers.length > 1}
          <div class="flex">
            <Select
              bind:value={customerId}
              values={customers}
              title={$Translate("cart.selectCompany")}
              valuesKey={"_id"}
              valuesTitleKey={"name"}
              customClass={"w-full focus:ring-0 ring-0 border-2 border-green-500"}
            />
          </div>
        {/if}

        <div class="flex">
          <button
            on:click={() => {
              approveBasket();
            }}
            class="w-full bottom-2 mb-4 border-2 border-green-500 hover:bg-green-500 px-4 py-2 text-black hover:text-white active:bg-dark-300 text-sm font-bold uppercase rounded outline-none focus:outline-none  ease-linear transition-all duration-150"
            type="button"
            disabled={loading}
          >
            {$Translate("cart.submit")}
          </button>
        </div>
      </div>
    {/if}
  </div>
</div>
</div>