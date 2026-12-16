<script>
  // Edit page: the add form in edit mode (it loads the record by id)
  import { useParams } from "svelte-navigator";
  import Form from "./CreateCat.svelte";

  const params = useParams();
</script>

{#key $params.catId}
  <Form id={$params.catId} />
{/key}
