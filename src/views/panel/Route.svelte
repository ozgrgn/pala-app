<script>
  import { lang } from "$services/store";
  // The panel is Turkish-only until its German translation is done.
  lang.set("tr");

  import FooterAdmin from "$components/Footers/FooterAdmin.svelte";
  import { Route, Router } from "svelte-navigator";
  import AdminNavbar from "./Navbar.svelte";

  import Dashboard from "./Dashboard.svelte";

  import CreateSlider from "./pala-slider/CreateSlider.svelte";
  import Sliders from "./pala-slider/Sliders.svelte";
  import UpdateSlider from "./pala-slider/UpdateSlider.svelte";

  import Admins from "./admin/Admins.svelte";
  import CreateAdmin from "./admin/CreateAdmin.svelte";
  import UpdateAdmin from "./admin/UpdateAdmin.svelte";
  import { panelDrawer } from "$services/store";

  import RestService from "$services/rest";
  import { onDestroy, onMount } from "svelte";
  import Modal from "svelte-simple-modal";
  import { modal } from "../../services/store";

  import Brands from "./pala-brand/Brands.svelte";
  import CreateBrand from "./pala-brand/CreateBrand.svelte";
  import UpdateBrand from "./pala-brand/UpdateBrand.svelte";
  import Cats from "./pala-category/Cats.svelte";
  import CreateCat from "./pala-category/CreateCat.svelte";
  import UpdateCat from "./pala-category/UpdateCat.svelte";
  import CreateCustomer from "./pala-customer/CreateCustomer.svelte";
  import Customers from "./pala-customer/Customers.svelte";
  import UpdateCustomer from "./pala-customer/UpdateCustomer.svelte";
  import CreateMembership from "./pala-membership/CreateMembership.svelte";
  import Memberships from "./pala-membership/Memberships.svelte";
  import UpdateMembership from "./pala-membership/UpdateMembership.svelte";
  import CreateProduct from "./pala-product/CreateProduct.svelte";
  import Products from "./pala-product/Products.svelte";
  import UpdateProduct from "./pala-product/UpdateProduct.svelte";
  import CreateTransaction from "./pala-transaction/CreateTransaction.svelte";
  import Transactions from "./pala-transaction/Transactions.svelte";
  import UpdateTransaction from "./pala-transaction/UpdateTransaction.svelte";
  import CreateUnit from "./pala-unit/CreateUnit.svelte";
  import Units from "./pala-unit/Units.svelte";
  import UpdateUnit from "./pala-unit/UpdateUnit.svelte";
  import CreateUser from "./pala-user/CreateUser.svelte";
  import UpdateUser from "./pala-user/UpdateUser.svelte";
  import Users from "./pala-user/Users.svelte";

  import { admin } from "$services/store";
  import { navigate, useLocation } from "svelte-navigator";
  import Sidebar from "./Sidebar.svelte";
  import Catalog from "../pala-catalog/Catalog.svelte";
  import CatalogImages from "./pala-catalogImage/CatalogImages.svelte";
  import CatalogShares from "./pala-catalogShare/CatalogShares.svelte";
  import CreateCatalogImage from "./pala-catalogImage/CreateCatalogImage.svelte";
  import UpdateCatalogImage from "./pala-catalogImage/UpdateCatalogImage.svelte";
  import UpdateProducts from "./pala-updatePrice/UpdateProducts.svelte";

  const location = useLocation();
  let adminAuthSubscription;

  onMount(() => {
    adminAuthSubscription = admin.subscribe(async (auth) => {
      if (!auth) {
        navigate("/panel/login");
      } else {
        let response = await RestService.verifyToken();
        if (response && response.status) {
          if ($location?.pathname?.indexOf("panel") == -1) {
            navigate("/panel/dashboard");
          }
        } else if (!response?.networkError) {
          // Only a real auth answer logs out; a network blip keeps the session
          admin.set(null);
        }
      }
    });
    window.addEventListener("pala:auth-expired", onAuthExpired);
  });

  // Any admin request that comes back "not logged in" ends the panel session
  const onAuthExpired = (e) => {
    if (e.detail?.tokenType === "admin") admin.set(null);
  };

  onDestroy(() => {
    adminAuthSubscription();
    window.removeEventListener("pala:auth-expired", onAuthExpired);
  });

  // let userAuthSubscription = user.subscribe(async (auth) => {
  //   if (!auth) {
  //     navigate("/auth/login");
  //     SOCKET.stopConnection();
  //     if (window.location.pathname.indexOf("admin") != -1) {
  //       navigate("/auth/login");
  //     }
  //   } else {
  //     let response = await RestService.verifyToken();
  //     if (response && response.status) {
  //       SOCKET.startConnection();
  //       if (
  //         window.location.pathname == "/auth/login" ||
  //         window.location.pathname == "/panel" ||

  //         window.location.pathname == "/panel/"
  //       ) {
  //         navigate("/panel/dashboard");
  //       }
  //     } else {
  //       user.set(null);
  //     }
  //   }
  // });
  // onDestroy(() => {
  //   userAuthSubscription;
  // });
</script>

<Modal show={$modal} />
<div>
  <!-- <Sidebar /> -->

  <div class="relative min-h-screen bg-[#f4f3f0]">
    <Sidebar />
    <div
      class="
      {!$panelDrawer ? 'ml-0' : ''}
      {$panelDrawer ? 'ml-[18rem]' : ''}
       transition-all flex flex-col"
    >
      <!-- Header band: page cards overlap its lower part (-m-24 below). -->
      <div class="relative md:pt-32 pb-32 pt-12 panel-band" />

      <div class="px-2 mx-auto w-full -m-24 panel-content">
        <AdminNavbar />
        <Router>
          <!-- Dashboard -->
          <Route path="dashboard" component={Dashboard} />
          <Route path="" component={Dashboard} />

          <!-- Category -->
          <Route path="update-cat/:catId" component={UpdateCat} />

          <Route path="create-cat" component={CreateCat} />

          <Route path="cats" component={Cats} />

          <!-- Brand -->
          <Route path="update-brand/:brandId" component={UpdateBrand} />

          <Route path="create-brand" component={CreateBrand} />

          <Route path="brands" component={Brands} />
          <!-- Membership -->
          <Route
            path="update-membership/:membershipId"
            component={UpdateMembership}
          />

          <Route path="create-membership" component={CreateMembership} />

          <Route path="memberships" component={Memberships} />
          <!-- products -->
          <Route path="update-product/:productId" component={UpdateProduct} />

          <Route path="create-product" component={CreateProduct} />

          <Route path="products" component={Products} />

          <!-- Unit -->
          <Route path="update-unit/:unitId" component={UpdateUnit} />

          <Route path="create-unit" component={CreateUnit} />

          <Route path="units" component={Units} />

          <!-- Customer -->
          <Route
            path="update-customer/:customerId"
            component={UpdateCustomer}
          />

          <Route path="create-customer" component={CreateCustomer} />

          <Route path="customers" component={Customers} />
          <!-- Transaction -->
          <Route
            path="update-transaction/:transactionId"
            component={UpdateTransaction}
          />

          <Route path="create-transaction" component={CreateTransaction} />

          <Route path="transactions" component={Transactions} />

          <!-- Admin -->
          <Route path="update-admin/:adminId" component={UpdateAdmin} />

          <Route path="create-admin" component={CreateAdmin} />

          <Route path="admins" component={Admins} />

          <!-- Admin -->
          <Route path="update-user/:userId" component={UpdateUser} />

          <Route path="create-user" component={CreateUser} />

          <Route path="users" component={Users} />

          <!-- Slider -->
          <Route path="update-slider/:sliderId" component={UpdateSlider} />

          <Route path="create-slider" component={CreateSlider} />

          <Route path="sliders" component={Sliders} />

          <!-- Catalog Image -->
           <!-- Slider -->
           <Route path="update-catalogImage/:catalogImageId" component={UpdateCatalogImage} />

           <Route path="create-catalogImage" component={CreateCatalogImage} />
 
           <Route path="catalogImages" component={CatalogImages} />
           <Route path="catalog-shares" component={CatalogShares} />
           <Route path="updateProducts" component={UpdateProducts} />

        </Router>

        <FooterAdmin />
      </div>
    </div>
  </div>
</div>

<style>
  .panel-band {
    background:
      radial-gradient(circle at 85% -40%, rgba(188, 13, 13, 0.55), transparent 55%),
      linear-gradient(120deg, #1c1a19 0%, #2b2725 70%, #3a1512 100%);
    border-bottom: 4px solid #bc0d0d;
  }

  /* Shared look for the template-built list and form pages (they repeat the
     same Tailwind classes, so the panel restyles them here in one place). */
  .panel-content :global(table thead th) {
    background: #faf9f7 !important;
    color: #7a726d !important;
    border-color: #ece9e4 !important;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }
  .panel-content :global(table tbody tr) {
    border-top: 1px solid #f1eee9;
    transition: background 0.12s;
  }
  .panel-content :global(table tbody tr:hover) {
    background: #fcfaf7;
  }
  .panel-content :global(table tbody td) {
    color: #2b2725;
    font-size: 13px;
  }
  .panel-content :global(table th),
  .panel-content :global(table td) {
    padding-left: 12px !important;
    padding-right: 12px !important;
  }
  /* Status cells are buttons with cursor-default: show them as soft pills */
  .panel-content :global(td button.bg-green-500),
  .panel-content :global(td button.bg-red-500) {
    padding: 3px 10px !important;
    border-radius: 999px !important;
    font-size: 11px;
    font-weight: 700;
    box-shadow: none !important;
  }
  .panel-content :global(td button.bg-green-500) {
    background: #e7f5ec !important;
    color: #1e7a45 !important;
  }
  .panel-content :global(td button.bg-red-500) {
    background: #fbeaea !important;
    color: #a3141b !important;
  }
  .panel-content :global(td button.bg-green-500:not(.cursor-default):hover),
  .panel-content :global(td button.bg-red-500:not(.cursor-default):hover) {
    filter: brightness(0.95);
    outline: 1px solid currentColor;
  }
  /* Row actions (Düzenle / Sil) */
  .panel-content :global(td button.border-blue-600) {
    background: #fff !important;
    color: #3a3533 !important;
    border: 1px solid #ddd8d1 !important;
    border-radius: 8px !important;
    box-shadow: none !important;
    margin: 0 2px;
  }
  .panel-content :global(td button.border-blue-600:hover) {
    border-color: #1c1a19 !important;
    color: #1c1a19 !important;
  }
  .panel-content :global(td button.pbtn-danger) {
    color: #a3141b !important;
    border-color: #f0d4d4 !important;
  }
  .panel-content :global(td button.pbtn-danger:hover) {
    background: #bc0d0d !important;
    border-color: #bc0d0d !important;
    color: #fff !important;
  }
  /* Top-of-page buttons (Ekle / Geri) sitting on the dark band */
  .panel-content :global(button.hover\:text-red-700.mb-2) {
    background: #fff !important;
    color: #bc0d0d !important;
    border: 0 !important;
    border-radius: 10px !important;
    padding: 9px 16px !important;
    font-size: 12.5px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18) !important;
    margin-top: 6px;
  }
  .panel-content :global(button.hover\:text-red-700.mb-2:hover) {
    background: #bc0d0d !important;
    color: #fff !important;
  }
  /* Cards */
  .panel-content :global(.shadow-lg.rounded.bg-white) {
    border-radius: 14px !important;
    box-shadow: 0 1px 2px rgba(28, 26, 25, 0.06), 0 8px 24px rgba(28, 26, 25, 0.06) !important;
    overflow: hidden;
  }
  /* Pagination */
  .panel-content :global(.bg-\[\#6e6e85\]) {
    background: #1c1a19 !important;
    border-color: #1c1a19 !important;
  }
  .panel-content :global(button.bg-white.text-blue-600.border-blue-600) {
    color: #3a3533 !important;
    border-color: #ddd8d1 !important;
  }
  .panel-content :global(select.border-blue-600) {
    border-color: #ddd8d1 !important;
    color: #3a3533 !important;
    border-radius: 8px;
  }
</style>
