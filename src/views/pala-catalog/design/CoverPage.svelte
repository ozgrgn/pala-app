<script>
  // Full-page opening / closing image of the catalog (panel: "Giriş/Son Resimleri").
  export let cover;
</script>

<div class="page">
  <img src={cover.variants?.lg || cover.image} alt="" />
</div>

<style>
  .page {
    width: 210mm;
    height: 297mm;
    background: #fff;
    overflow: hidden;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
</style>
