<script>
  import { useParams, link } from "svelte-navigator";
  import RestService from "$services/rest";
  import { Translate, LocalizedName } from "$services/language";
  import BuyBox from "$components/Store/BuyBox.svelte";
  import ProductsSide from "../ProductsSide.svelte";

  const params = useParams();

  let product = null;
  let failed = false;
  let active = 0;

  const load = async (id) => {
    product = null;
    failed = false;
    active = 0;
    const res = await RestService.getProductById(id);
    if (res?.status && res.product && res.product.isActive !== false) product = res.product;
    else failed = true;
  };
  $: load($params.productid);

  $: images = [...(product?.images || [])]
    .filter((i) => i?.image)
    .sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));
  $: catId = product?.cat?._id || product?.cat;
</script>

<div class="wrap">
  <aside><ProductsSide catid={catId} /></aside>

  <main>
    {#if failed}
      <div class="none">
        <i class="bi bi-box-seam" />
        <b>{$Translate("detail.notFound")}</b>
        <a use:link href="/store/category/all">{$Translate("common.allProducts")}</a>
      </div>
    {:else if !product}
      <div class="ghost" />
    {:else}
      <nav class="crumbs">
        <a use:link href="/store/category/all">{$Translate("common.allProducts")}</a>
        {#if product.cat?.name}
          <i class="bi bi-chevron-right" />
          <a use:link href="/store/category/{catId}">{$LocalizedName(product.cat)}</a>
        {/if}
      </nav>

      <div class="detail">
        <div class="gallery">
          <div class="main">
            <img src={images[active]?.image || "/assets/img/gorsel.jpeg"} alt={product.name} />
            {#if product.campaign}<span class="badge">{$Translate("side.campaignBadge")}</span>{/if}
          </div>
          {#if images.length > 1}
            <div class="thumbs">
              {#each images as img, i}
                <button type="button" class:on={i === active} on:click={() => (active = i)}>
                  <img src={img.image} alt="" loading="lazy" />
                </button>
              {/each}
            </div>
          {/if}
        </div>

        <div class="info">
          <span class="no">{product.no}</span>
          <h1>{product.name}</h1>
          {#if product.brand?.name}<p class="brand">{product.brand.name}</p>{/if}
          <div class="buy"><BuyBox {product} large /></div>
          {#if product.catalogDesc1 || product.catalogDesc2}
            <ul class="facts">
              {#if product.catalogDesc1}<li>{product.catalogDesc1}</li>{/if}
              {#if product.catalogDesc2}<li>{product.catalogDesc2}</li>{/if}
            </ul>
          {/if}
        </div>
      </div>
    {/if}
  </main>
</div>

<style>
  .wrap {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    max-width: 1320px;
    margin: 0 auto;
    padding: 20px 12px 48px;
  }
  @media (min-width: 900px) {
    .wrap {
      grid-template-columns: 290px minmax(0, 1fr);
    }
  }
  aside {
    order: 2;
  }
  @media (min-width: 900px) {
    aside {
      order: 0;
    }
  }
  .crumbs {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #8a827c;
    margin-bottom: 12px;
  }
  .crumbs a:hover {
    color: #bc0d0d;
  }
  .crumbs i {
    font-size: 10px;
  }
  .detail {
    display: grid;
    grid-template-columns: 1fr;
    gap: 24px;
    background: #fff;
    border: 1px solid #ece9e4;
    border-radius: 20px;
    padding: 20px;
  }
  @media (min-width: 1100px) {
    .detail {
      grid-template-columns: 1.1fr 1fr;
      padding: 28px;
      gap: 36px;
    }
  }
  .main {
    position: relative;
    overflow: hidden;
    aspect-ratio: 1 / 1;
    border-radius: 14px;
    background: #fff;
    border: 1px solid #f1eee9;
  }
  .main img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    padding: 20px;
  }
  .badge {
    position: absolute;
    top: 12px;
    left: 12px;
    background: #bc0d0d;
    color: #fff;
    font-size: 12px;
    font-weight: 800;
    text-transform: uppercase;
    padding: 4px 10px;
    border-radius: 6px;
  }
  .thumbs {
    display: flex;
    gap: 8px;
    margin-top: 10px;
    flex-wrap: wrap;
  }
  .thumbs button {
    width: 68px;
    height: 68px;
    border-radius: 10px;
    border: 2px solid #ece9e4;
    background: #fff;
    overflow: hidden;
  }
  .thumbs button.on {
    border-color: #bc0d0d;
  }
  .thumbs img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    padding: 4px;
  }
  .no {
    font-size: 13px;
    font-weight: 700;
    color: #9a928c;
    letter-spacing: 0.03em;
  }
  h1 {
    margin-top: 4px;
    font-size: 26px;
    font-weight: 800;
    line-height: 1.25;
    color: #1c1a19;
  }
  .brand {
    margin-top: 6px;
    font-size: 14px;
    color: #7a726d;
  }
  .buy {
    margin-top: 22px;
    padding: 18px;
    border-radius: 16px;
    background: #faf8f5;
    border: 1px solid #f1eee9;
  }
  .facts {
    margin-top: 18px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 14px;
    color: #3a3533;
  }
  .facts li::before {
    content: "•";
    color: #bc0d0d;
    margin-right: 8px;
  }
  .ghost {
    height: 520px;
    border-radius: 20px;
    background: #f3f0ec;
  }
  .none {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 64px 16px;
    background: #fff;
    border: 1px solid #ece9e4;
    border-radius: 16px;
    color: #8a827c;
  }
  .none i {
    font-size: 28px;
    color: #c9c2bb;
  }
  .none b {
    color: #1c1a19;
  }
  .none a {
    color: #bc0d0d;
    font-weight: 700;
  }
</style>
