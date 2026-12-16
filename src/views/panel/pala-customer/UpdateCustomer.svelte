<script>
  // Edit page: the add form in edit mode (it loads the record by id)
  import { useParams } from "svelte-navigator";
  import Form from "./CreateCustomer.svelte";

  const params = useParams();
</script>

{#key $params.customerId}
  <Form id={$params.customerId} />
{/key}
