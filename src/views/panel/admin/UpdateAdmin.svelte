<script>
  // Edit page: the add form in edit mode (it loads the record by id)
  import { useParams } from "svelte-navigator";
  import Form from "./CreateAdmin.svelte";

  const params = useParams();
</script>

{#key $params.adminId}
  <Form id={$params.adminId} />
{/key}
