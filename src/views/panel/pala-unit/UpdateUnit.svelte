<script>
  // Edit page: the add form in edit mode (it loads the record by id)
  import { useParams } from "svelte-navigator";
  import Form from "./CreateUnit.svelte";

  const params = useParams();
</script>

{#key $params.unitId}
  <Form id={$params.unitId} />
{/key}
