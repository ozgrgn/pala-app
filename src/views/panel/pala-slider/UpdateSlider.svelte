<script>
  // Edit page: the add form in edit mode (it loads the record by id)
  import { useParams } from "svelte-navigator";
  import Form from "./CreateSlider.svelte";

  const params = useParams();
</script>

{#key $params.sliderId}
  <Form id={$params.sliderId} />
{/key}
