<script>
  // Edit page: the add form in edit mode (it loads the record by id)
  import { useParams } from "svelte-navigator";
  import Form from "./CreateCatalogImage.svelte";

  const params = useParams();
</script>

{#key $params.catalogImageId}
  <Form id={$params.catalogImageId} />
{/key}
