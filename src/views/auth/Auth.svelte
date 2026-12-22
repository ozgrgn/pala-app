<script>
  import { Router, Route } from "svelte-navigator";
  import Login from "./Login.svelte";
  import ForgotPassword from "./ForgotPassword.svelte";
</script>

<Router url="auth">
  <Route path="login" component={Login} />
  <Route path="forgot" component={ForgotPassword} />
</Router>
