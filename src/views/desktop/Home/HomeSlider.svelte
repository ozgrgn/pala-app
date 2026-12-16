<script>
  import RestService from "$services/rest";
  import { Splide, SplideSlide } from "@splidejs/svelte-splide";
  import "@splidejs/svelte-splide/css";

  let sliders = [];
  RestService.getSliders().then((r) => (sliders = r?.sliders || []));
</script>

{#if sliders.length}
  <div class="hero">
    <Splide
      options={{
        type: "loop",
        autoplay: true,
        perPage: 1,
        arrows: sliders.length > 1,
        pagination: sliders.length > 1,
        speed: 800,
        interval: 5000,
      }}
    >
      {#each sliders as slider (slider._id)}
        <SplideSlide>
          <img src={slider.image} alt="" />
        </SplideSlide>
      {/each}
    </Splide>
  </div>
{/if}

<style>
  .hero {
    border-radius: 20px;
    overflow: hidden;
    background: #1c1a19;
  }
  .hero img {
    display: block;
    width: 100%;
    height: clamp(220px, 38vw, 460px);
    object-fit: cover;
  }
  .hero :global(.splide__pagination__page.is-active) {
    background: #bc0d0d;
  }
  .hero :global(.splide__arrow) {
    background: rgba(255, 255, 255, 0.85);
    width: 40px;
    height: 40px;
  }
</style>
