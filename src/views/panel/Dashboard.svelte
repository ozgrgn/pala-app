<script>
  // Panel home: the numbers that need attention and shortcuts to the daily pages.
  import RestService from "$services/rest";
  import { admin } from "$services/store";

  let stats = null;

  const load = async () => {
    const [customers, products, sections, shares] = await Promise.all([
      // The API sorts pending customers first, so the first 50 are enough to count them.
      RestService.getCustomers(50, 0),
      RestService.getProducts(1, 0),
      RestService.getCatalogSections(false, "admin"),
      RestService.getCatalogShares(),
    ]);
    const pending = (customers?.customers || []).filter((c) => c.pending).length;
    stats = {
      pending,
      pendingMore: pending === 50,
      products: products?.active ?? products?.count ?? 0,
      sections: (sections?.catalogSections || []).length,
      shares: (shares?.shares || []).filter((s) => !s.revokedAt).length,
    };
  };
  load();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Günaydın" : hour < 18 ? "İyi günler" : "İyi akşamlar";
  $: firstName = ($admin?.fullName || "").trim().split(" ")[0];

  const SHORTCUTS = [
    { href: "/panel/customers", icon: "bi bi-shop-window", title: "Firmalar", text: "Yeni kayıtları onaylayın, fiyat grubu atayın" },
    { href: "/panel/products", icon: "bi bi-cart3", title: "Ürünler", text: "Ürün, fiyat ve kampanya" },
    { href: "/panel/transactions", icon: "bi bi-receipt", title: "Siparişler", text: "Gelen siparişler ve durumları" },
    { href: "/catalog/builder", icon: "bi bi-layout-text-window", title: "Katalog oluşturucu", text: "Bölümler, sıra, başlık ve resimler" },
    { href: "/catalog/preview", icon: "bi bi-eye", title: "Katalog önizleme", text: "Grup ve dile göre tüm katalog" },
    { href: "/panel/catalog-shares", icon: "bi bi-share", title: "Paylaşım linkleri", text: "Müşteriye özel link ve PDF" },
  ];
</script>

<div class="home">
  <section class="card hello">
    <p class="eyebrow">Pala Export GmbH · B2B</p>
    <h1>{greeting}{firstName ? `, ${firstName}` : ""}</h1>
    <p class="muted">Bugün ilgilenmeniz gerekenler ve sık kullanılan sayfalar.</p>

    <div class="stats">
      <a href="/panel/customers" class="stat" class:alert={stats?.pending > 0}>
        <b>{stats ? `${stats.pending}${stats.pendingMore ? "+" : ""}` : "…"}</b>
        <span>onay bekleyen müşteri</span>
      </a>
      <a href="/panel/products" class="stat">
        <b>{stats ? stats.products : "…"}</b>
        <span>aktif ürün</span>
      </a>
      <a href="/catalog/builder" class="stat">
        <b>{stats ? stats.sections : "…"}</b>
        <span>katalog bölümü</span>
      </a>
      <a href="/panel/catalog-shares" class="stat">
        <b>{stats ? stats.shares : "…"}</b>
        <span>aktif paylaşım linki</span>
      </a>
    </div>
  </section>

  <div class="tiles">
    {#each SHORTCUTS as s}
      <a href={s.href} class="card tile">
        <i class={s.icon} />
        <div>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
        </div>
        <i class="bi bi-arrow-right go" />
      </a>
    {/each}
  </div>
</div>

<style>
  .home {
    position: relative;
    margin: 16px 0 48px;
    padding: 0 16px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    color: #1c1a19;
  }
  .card {
    background: #fff;
    border: 1px solid #e4e2dd;
    border-radius: 10px;
    box-shadow: 0 6px 18px rgba(28, 26, 25, 0.06);
  }
  .hello {
    border-top: 5px solid #bc0d0d;
    padding: 24px 28px 26px;
  }
  .eyebrow {
    margin: 0;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #bc0d0d;
  }
  h1 {
    margin: 2px 0 4px;
    font-size: 28px;
    font-weight: 700;
  }
  .muted {
    margin: 0;
    color: #6b6764;
  }
  .stats {
    margin-top: 20px;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 12px;
  }
  @media (max-width: 600px) {
    .stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .stat {
      padding: 12px;
    }
    .stat b {
      font-size: 24px;
    }
  }
  .stat {
    padding: 14px 18px;
    border-radius: 8px;
    background: #f4f3f0;
    display: flex;
    flex-direction: column;
    transition: transform 0.15s, box-shadow 0.15s;
  }
  .stat:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 14px rgba(28, 26, 25, 0.08);
  }
  .stat b {
    font-size: 30px;
    line-height: 1.1;
    color: #1c1a19;
  }
  .stat span {
    font-size: 13px;
    color: #6b6764;
  }
  .stat.alert {
    background: #fff4e5;
    box-shadow: inset 0 0 0 2px #f59e0b;
  }
  .stat.alert b {
    color: #b45309;
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 12px;
  }
  .tile {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 18px 20px;
    transition: border-color 0.15s, transform 0.15s, box-shadow 0.15s;
  }
  .tile > i:first-child {
    flex: none;
    width: 42px;
    height: 42px;
    border-radius: 10px;
    background: #fbeaea;
    color: #bc0d0d;
    font-size: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .tile h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
  }
  .tile p {
    margin: 2px 0 0;
    font-size: 12.5px;
    color: #6b6764;
  }
  .tile .go {
    margin-left: auto;
    color: #c9c5bf;
    transition: color 0.15s, transform 0.15s;
  }
  .tile:hover {
    border-color: #bc0d0d;
    transform: translateY(-2px);
    box-shadow: 0 10px 22px rgba(28, 26, 25, 0.1);
  }
  .tile:hover .go {
    color: #bc0d0d;
    transform: translateX(3px);
  }
</style>
