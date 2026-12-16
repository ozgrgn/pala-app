<script>
  import { Router, Route } from "svelte-navigator";
  import Login from "./Login.svelte";
</script>

<Router url="auth">
  <Route path="login" component={Login} />
</Router>
