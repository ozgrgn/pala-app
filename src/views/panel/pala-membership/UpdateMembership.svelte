<script>
  // Edit page: the add form in edit mode (it loads the record by id)
  import { useParams } from "svelte-navigator";
  import Form from "./CreateMembership.svelte";

  const params = useParams();
</script>

{#key $params.membershipId}
  <Form id={$params.membershipId} />
{/key}
