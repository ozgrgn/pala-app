<script>
  import { useParams, link } from "svelte-navigator";
  import RestService from "$services/rest";
  import { Translate, LocalizedName, LocalizedUnitName, LocalizedProductName } from "$services/language";
  import { orderUnits } from "$services/cart";
  import BuyBox from "$components/Store/BuyBox.svelte";
  import Card from "../Products-Page/Card.svelte";
  import ProductsSide from "../ProductsSide.svelte";

  const params = useParams();

  let product = null;
  let failed = false;
  let active = 0;
  let related = [];
  let relatedFor = null;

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
  // Packaging only: a unit of a single piece says nothing new
  $: units = product ? orderUnits(product).filter((u) => Number(u.number) > 1) : [];

  // YouTube id from watch?v=, youtu.be/, shorts/ or embed/ links; null when there is none
  const youtubeId = (url) => {
    try {
      const u = new URL(url);
      const id = u.hostname.endsWith("youtu.be")
        ? u.pathname.slice(1)
        : u.searchParams.get("v") || (u.pathname.match(/^\/(?:shorts|embed|live)\/([^/?]+)/) || [])[1];
      return id && /^[\w-]{6,20}$/.test(id) ? id : null;
    } catch (e) {
      return null;
    }
  };
  $: videoId = product?.videoUrl ? youtubeId(product.videoUrl) : null;

  // Other products from the same category, loaded once per product
  const loadRelated = async (p, cat) => {
    relatedFor = p._id;
    related = [];
    if (!cat) return;
    const res = await RestService.getProducts(9, 0, true, cat);
    if (relatedFor !== p._id) return;
    related = (res?.status ? res.products || [] : []).filter((x) => x._id !== p._id).slice(0, 4);
  };
  $: if (product && product._id !== relatedFor) loadRelated(product, catId);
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
            <img src={images[active]?.image || "/assets/img/gorsel.jpeg"} alt={$LocalizedProductName(product)} />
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
          {#if videoId}
            <div class="video">
              <iframe
                src="https://www.youtube-nocookie.com/embed/{videoId}?rel=0"
                title={$LocalizedProductName(product)}
                loading="lazy"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowfullscreen
              />
            </div>
          {/if}
        </div>

        <div class="info">
          <span class="no">{product.no}</span>
          <h1>{$LocalizedProductName(product)}</h1>
          <div class="buy"><BuyBox {product} large /></div>

          <dl class="specs">
            {#if product.brand?.name}
              <div><dt>{$Translate("detail.brand")}</dt><dd>{product.brand.name}</dd></div>
            {/if}
            {#if product.cat?.name}
              <div>
                <dt>{$Translate("detail.category")}</dt>
                <dd><a use:link href="/store/category/{catId}">{$LocalizedName(product.cat)}</a></dd>
              </div>
            {/if}
            {#if units.length}
              <div>
                <dt>{$Translate("detail.packaging")}</dt>
                <dd>
                  {#each units as u, i}
                    {i ? " · " : ""}{$LocalizedUnitName(u._id, u.name)}: {u.number} {$Translate("unit.piece")}
                  {/each}
                </dd>
              </div>
            {/if}
          </dl>
        </div>
      </div>

      {#if related.length}
        <section class="related">
          <header>
            <h2>{$Translate("detail.related")}</h2>
            <a use:link href="/store/category/{catId}">{$Translate("detail.seeAll")} <i class="bi bi-arrow-right" /></a>
          </header>
          <div class="rgrid">
            {#each related as p (p._id)}<Card product={p} />{/each}
          </div>
        </section>
      {/if}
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
  .buy {
    margin-top: 22px;
    padding: 18px;
    border-radius: 16px;
    background: #faf8f5;
    border: 1px solid #f1eee9;
  }
  .video {
    margin-top: 14px;
    aspect-ratio: 16 / 9;
    border-radius: 14px;
    overflow: hidden;
    background: #000;
  }
  .video iframe {
    width: 100%;
    height: 100%;
    border: 0;
    display: block;
  }
  .specs {
    margin-top: 18px;
    border-top: 1px solid #f1eee9;
  }
  .specs div {
    display: flex;
    gap: 16px;
    padding: 10px 2px;
    border-bottom: 1px solid #f1eee9;
    font-size: 14px;
  }
  .specs dt {
    flex: 0 0 120px;
    color: #8a827c;
  }
  .specs dd {
    color: #1c1a19;
    font-weight: 600;
  }
  .specs a:hover {
    color: #bc0d0d;
  }
  .related {
    margin-top: 28px;
  }
  .related header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
  }
  .related h2 {
    font-size: 18px;
    font-weight: 800;
    color: #1c1a19;
  }
  .related header a {
    font-size: 13.5px;
    font-weight: 700;
    color: #bc0d0d;
    white-space: nowrap;
  }
  .rgrid {
    display: grid;
    gap: 14px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  @media (min-width: 700px) {
    .rgrid {
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
    }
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
