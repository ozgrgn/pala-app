<script>
  import { Translate } from "$services/language";
  import RestService from "$services/rest";
  import { salesItems } from "$services/store";
  import moment from "moment";
  import { FormatQuantity } from "$services/language";

  let transactions;
  let filteredTransaction;

  const getTransactionsByUserId = async () => {
    let getTransactionsByUserIdResponse =
      await RestService.getTransactionsByUserId();
    if (
      getTransactionsByUserIdResponse &&
      getTransactionsByUserIdResponse["status"]
    ) {
      transactions = getTransactionsByUserIdResponse["transactions"];
    }
  };
  getTransactionsByUserId();
  const transactionFilter = async (a) => {
    filteredTransaction = transactions.find(({ _id }) => _id == a);
  };
</script>

<div
  class="container mx-auto flex flex-col justify-center items-center my-10 text-sm"
>
  <div class="w-full lg:w-2/3 ">
    <table>
      <thead>
        <tr class="border">
          <th class="w-2/12"> {$Translate("history.date")} </th>
          <th class="w-2/12"> {$Translate("history.no")} </th>
          <th class="w-3/12"> {$Translate("history.company")} </th>
          <th class="w-2/12"> {$Translate("history.total")} </th>
          <th class="w-2/12"> {$Translate("history.status")} </th>
          <th class="hidden md:block w-2/12 pr-2 "> {$Translate("history.detail")} </th>
        </tr>
      </thead>
      <tbody>
        {#if transactions}
          {#each transactions as transaction}
            <tr class="text-center border overflow-scroll cursor-pointer" on:click={() => transactionFilter(transaction._id)}>
              <td>
                {moment(transaction.date).format("DD/MM/YYYY")}
              </td>
              <td>
                {transaction.no}
              </td>
              <td>
                {transaction.customer?.name ?? "-"}
              </td>
              <td>
                {transaction.total} €
              </td>
              <td>
                {["order", "cancel", "cargo", "prepared", "delivered"].includes(transaction.phase)
                  ? $Translate("phase." + transaction.phase)
                  : "-"}
              </td>
              <td
                class="flex justify-center h-full items-center pr-2 hidden md:block "
              >
                <button
                  class="border-2 border-red-500 hover:bg-red-500 px-4 my-1 text-black hover:text-white active:bg-dark-300 text-sm font-bold uppercase rounded outline-none focus:outline-none  ease-linear transition-all duration-150"
                  type="button"
                  on:click={() => transactionFilter(transaction._id)}
                >
                  {$Translate("history.detailBtn")}
                </button>
              </td>
            </tr>
          {/each}
        {/if}
      </tbody>
    </table>
  </div>

  {#if filteredTransaction}
    <div class="mt-10 text-center w-full lg:w-2/3 ">
        <div class="w-full">
      <table class=" w-full">
        <thead>
          <tr>
            <tr class="border">
                <th class="w-5/12"> {$Translate("history.product")} </th>
                <th class="w-2/12"> {$Translate("history.unitPrice")} </th>
                <th class="w-2/12"> {$Translate("history.quantity")} </th>
                <th class="w-3/12"> {$Translate("history.total")} </th>
       
          </tr>
        </thead>
        <tbody>
          {#each filteredTransaction.salesItems as salesItem}
            <tr class="border">
              <td class="w-4/12">
                {salesItem.productName}
              </td>
              <td class="w-3/12">
                {salesItem.price} €
              </td>
              <td class="w-2/12">
                {$FormatQuantity(salesItem)}
              </td>

              <td class="w-3/12">
                {salesItem.total} €
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
</div>
  {/if}

</div>
