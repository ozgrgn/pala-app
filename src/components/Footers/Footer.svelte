<script>
  import { link } from "svelte-navigator";
  import { Translate, LocalizedName } from "$services/language";
  import { cats } from "$services/store";

  const CATEGORY_LIMIT = 8;
  const year = new Date().getFullYear();

  const links = [
    { href: "/store/category/all", key: "header.products" },
    { href: "/store/history", key: "header.orders" },
    { href: "/store/member-info", key: "header.account" },
  ];

  $: shown = ($cats || []).slice(0, CATEGORY_LIMIT);
</script>

<footer class="ft">
  <div class="in">
    <div class="cols">
      <section class="about">
        <a use:link href="/store/home" class="logo"><img src="/assets/img/logos/logo-light.png" alt="Pala Export" /></a>
        <p>{$Translate("footer.about")}</p>
      </section>

      <section class="cats">
        <h3>{$Translate("footer.categories")}</h3>
        <ul>
          {#each shown as cat (cat._id)}
            <li><a use:link href="/store/category/{cat._id}">{$LocalizedName(cat)}</a></li>
          {/each}
        </ul>
        <a use:link href="/store/category/all" class="more">
          {$Translate("common.allProducts")} <i class="bi bi-arrow-right" />
        </a>
      </section>

      <section>
        <h3>{$Translate("footer.account")}</h3>
        <ul>
          {#each links as l}
            <li><a use:link href={l.href}>{$Translate(l.key)}</a></li>
          {/each}
        </ul>
      </section>

      <section class="contact">
        <h3>{$Translate("footer.contact")}</h3>
        <ul>
          <li><i class="bi bi-telephone" /><a href="tel:+490203559526">+49 203 55 95 26</a></li>
          <li><i class="bi bi-whatsapp" /><a href="https://wa.me/491726687392" target="_blank" rel="noopener">+49 172 668 73 92</a></li>
          <li><i class="bi bi-envelope" /><a href="mailto:info@palaexport.de">info@palaexport.de</a></li>
          <li><i class="bi bi-geo-alt" /><span>Hufstraße 80<br />47166 Duisburg, {$Translate("footer.country")}</span></li>
        </ul>
      </section>
    </div>

    <div class="bottom">
      <p>© {year} Pala Export GmbH · {$Translate("footer.rights")}</p>
      <div class="social">
        <a
          href="https://www.facebook.com/pages/category/Business-Service/Pala-Export-GmbH-444190548980214/"
          target="_blank"
          rel="noopener"
          aria-label="Facebook"><i class="bi bi-facebook" /></a
        >
        <a href="https://www.instagram.com/pala_gmbh/" target="_blank" rel="noopener" aria-label="Instagram"
          ><i class="bi bi-instagram" /></a
        >
        <a href="https://wa.me/491726687392" target="_blank" rel="noopener" aria-label="WhatsApp"
          ><i class="bi bi-whatsapp" /></a
        >
      </div>
    </div>
  </div>
</footer>

<style>
  .ft {
    margin-top: 24px;
    background: #fff;
    border-top: 1px solid #ece9e4;
    color: #5f5853;
    font-size: 14px;
  }
  .in {
    max-width: 1320px;
    margin: 0 auto;
    padding: 40px 16px 20px;
  }
  .cols {
    display: grid;
    gap: 32px;
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 640px) {
    .cols {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (min-width: 1024px) {
    .cols {
      grid-template-columns: 1.3fr 1.6fr 1fr 1.3fr;
      gap: 40px;
    }
  }
  .logo img {
    height: 34px;
    width: auto;
  }
  .about p {
    margin-top: 14px;
    line-height: 1.6;
    max-width: 34ch;
  }
  h3 {
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #1c1a19;
    margin-bottom: 14px;
  }
  ul {
    display: flex;
    flex-direction: column;
    gap: 9px;
  }
  .cats ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 16px;
  }
  .cats li a {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  a:hover {
    color: #bc0d0d;
  }
  .more {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 14px;
    font-weight: 700;
    color: #bc0d0d;
  }
  .contact li {
    display: flex;
    gap: 10px;
    align-items: flex-start;
  }
  .contact i {
    color: #bc0d0d;
    font-size: 15px;
    line-height: 1.4;
  }
  .contact span {
    line-height: 1.5;
  }
  .bottom {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 32px;
    padding-top: 18px;
    border-top: 1px solid #f1eee9;
    font-size: 13px;
    color: #8a827c;
  }
  .social {
    display: flex;
    gap: 8px;
  }
  .social a {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: #f6f4f1;
    color: #1c1a19;
    font-size: 16px;
  }
  .social a:hover {
    background: #bc0d0d;
    color: #fff;
  }
</style>
