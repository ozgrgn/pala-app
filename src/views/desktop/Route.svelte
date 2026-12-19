<script>
  import Footer from "$components/Footers/Footer.svelte";
  import { onDestroy } from "svelte";
  import { Route, Router } from "svelte-navigator";
  import Modal from "svelte-simple-modal";
  import { modal, unitCatalog } from "../../services/store";
  import Header from "./Header/Header.svelte";
  import Home from "./Home/Home.svelte";
  import { user } from "$services/store";
  import { navigate, useLocation } from "svelte-navigator";
  import RestService from "$services/rest";
  import ProductDetailPage from "./ProductDetail-Page/ProductDetailPage.svelte";
  import ProductsPage from "./Products-Page/ProductsPage.svelte";
  import MemberInfo from "./MemberInfo-Page/MemberInfo.svelte";
  import History from "./History/History.svelte";
  import ToastService from "$services/toast";
  import { Translate } from "$services/language";
  import { refreshCart } from "$services/cart";

  const location = useLocation();

  // Load unit master data once for translated unit names (public endpoint).
  RestService.getUnits().then((res) => {
    const map = {};
    (res?.units || []).forEach((u) => (map[u._id] = u));
    unitCatalog.set(map);
  });

  let userAuthSubscription;

  userAuthSubscription = user.subscribe(async (auth) => {
    if (!auth) {
      // Remember a deep link (e.g. a shared product) to return to after login
      const path = `${window.location.pathname}${window.location.search}`;
      const keep = path.startsWith("/store/") && !path.startsWith("/store/home");
      navigate(keep ? `/auth/login?next=${encodeURIComponent(path)}` : "/auth/login");
    } else {
      let response = await RestService.userVerifyToken();
      if (response && response.status) {
        if ($location?.pathname?.indexOf("store/") == -1) {
          navigate("/store/home");
        }
        // A saved cart may hold old prices: re-price it once per login check
        refreshCart((id) => RestService.getProductById(id)).then(({ dropped }) => {
          if (dropped) ToastService.error(`${dropped} ${$Translate("history.reorderDropped")}`);
        });
      } else if (!response?.networkError) {
        // Only a real auth answer logs out; a network blip keeps the session
        user.set(null);
      }
    }
  });

  const onAuthExpired = (e) => {
    if (e.detail?.tokenType === "user") user.set(null);
  };
  window.addEventListener("pala:auth-expired", onAuthExpired);

  onDestroy(() => {
    userAuthSubscription();
    window.removeEventListener("pala:auth-expired", onAuthExpired);
  });
</script>
<Modal show={$modal} />

<div class="store min-h-screen">
  <Header />

  <div class="relative">
    <Router>
      <Route path="/">
        <Home />
      </Route>
      <Route path="/home">
        <Home />
      </Route>
      <Route path="/category/:catid">
        <ProductsPage />
      </Route>
      <Route path="/product/:productid">
        <ProductDetailPage />
      </Route>
      <Route path="/member-info">
        <MemberInfo />
      </Route>
      <Route path="/history">
        <History />
      </Route>
    </Router>
  </div>
</div>
<Footer />

<style>
  .store {
    background: #f7f5f2;
  }
</style>
