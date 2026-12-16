<script>
  // Drop or pick several images at once; they upload one by one and keep
  // their order (order = position + 1, first one is the cover).
  import RestService from "$services/rest";
  import ToastService from "$services/toast";
  import { TranslateApiMessage } from "$services/language";

  // [{ image: url, order: n }]
  export let images = [];
  // 1 for single-image forms (slider, catalog page image)
  export let max = 20;
  export let busy = false;

  let input;
  let dragging = false;
  let pending = 0;

  $: busy = pending > 0;
  $: full = images.length >= max;

  const renumber = (list) => list.map((img, i) => ({ ...img, order: i + 1 }));

  const upload = async (fileList) => {
    const files = [...(fileList || [])].filter((f) => f && f.type?.startsWith("image/"));
    if (!files.length) return;
    const room = max - images.length;
    if (files.length > room) {
      ToastService.error(
        room > 0 ? `En fazla ${max} resim; ilk ${room} tanesi yükleniyor.` : `En fazla ${max} resim eklenebilir.`
      );
    }
    for (const file of files.slice(0, Math.max(room, 0))) {
      pending += 1;
      const res = await RestService.uploadImage(file);
      pending -= 1;
      if (res?.status && res.file) {
        images = renumber([...images, { image: res.file }]);
      } else {
        ToastService.error(
          `${file.name}: ${$TranslateApiMessage(res?.message) || "yüklenemedi"}`
        );
      }
    }
  };

  const onPick = (e) => {
    upload(e.target.files);
    e.target.value = "";
  };
  const onDrop = (e) => {
    dragging = false;
    upload(e.dataTransfer?.files);
  };
  const remove = (i) => {
    images = renumber(images.filter((_, idx) => idx !== i));
  };
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    images = renumber(next);
  };
</script>

<div class="up">
  {#if images.length}
    <div class="grid">
      {#each images as img, i (img.image + i)}
        <figure class:cover={i === 0 && max > 1}>
          <img src={img.image} alt="" />
          {#if i === 0 && max > 1}<span class="badge">Kapak</span>{/if}
          <div class="tools">
            {#if max > 1}
              <button type="button" title="Sola al" disabled={i === 0} on:click={() => move(i, -1)}
                ><i class="bi bi-chevron-left" /></button
              >
              <button
                type="button"
                title="Sağa al"
                disabled={i === images.length - 1}
                on:click={() => move(i, 1)}><i class="bi bi-chevron-right" /></button
              >
            {/if}
            <button type="button" class="del" title="Kaldır" on:click={() => remove(i)}
              ><i class="bi bi-trash3" /></button
            >
          </div>
        </figure>
      {/each}
    </div>
  {/if}

  {#if !full}
    <div
      class="drop"
      class:dragging
      role="button"
      tabindex="0"
      on:click={() => input.click()}
      on:keydown={(e) => (e.key === "Enter" || e.key === " ") && input.click()}
      on:dragover|preventDefault={() => (dragging = true)}
      on:dragleave={() => (dragging = false)}
      on:drop|preventDefault={onDrop}
    >
      {#if pending}
        <i class="bi bi-arrow-repeat spin" />
        <span>{pending} resim yükleniyor...</span>
      {:else}
        <i class="bi bi-cloud-arrow-up" />
        <span
          ><b>Resim seç</b> ya da buraya sürükle
          {#if max > 1}<small>Birden çok seçebilirsin · JPG, PNG, WEBP</small>{:else}<small
              >JPG, PNG, WEBP</small
            >{/if}</span
        >
      {/if}
    </div>
  {/if}
  <input
    bind:this={input}
    type="file"
    accept="image/jpeg,image/png,image/webp"
    multiple={max > 1}
    hidden
    on:change={onPick}
  />
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 12px;
    margin-bottom: 12px;
  }
  figure {
    position: relative;
    border: 1px solid #ece8e2;
    border-radius: 12px;
    overflow: hidden;
    background: #fff;
    aspect-ratio: 1;
  }
  figure.cover {
    border-color: #1c1a19;
    box-shadow: 0 0 0 2px #1c1a19;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    padding: 8px;
  }
  .badge {
    position: absolute;
    top: 8px;
    left: 8px;
    background: #1c1a19;
    color: #fff;
    font-size: 10.5px;
    font-weight: 800;
    padding: 2px 8px;
    border-radius: 999px;
  }
  .tools {
    position: absolute;
    right: 6px;
    bottom: 6px;
    display: flex;
    gap: 4px;
  }
  .tools button {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid #ddd8d1;
    color: #3a3533;
    display: grid;
    place-items: center;
    font-size: 13px;
  }
  .tools button:disabled {
    opacity: 0.35;
  }
  .tools button.del:hover {
    background: #bc0d0d;
    border-color: #bc0d0d;
    color: #fff;
  }
  .drop {
    display: flex;
    align-items: center;
    gap: 14px;
    border: 1.5px dashed #cfc8c0;
    border-radius: 12px;
    padding: 18px 20px;
    color: #4a4441;
    cursor: pointer;
    background: #fbfaf8;
    transition: border-color 0.15s, background 0.15s;
  }
  .drop:hover,
  .drop.dragging {
    border-color: #bc0d0d;
    background: #fdf5f5;
  }
  .drop i {
    font-size: 26px;
    color: #bc0d0d;
  }
  .drop span {
    display: flex;
    flex-direction: column;
    font-size: 13.5px;
  }
  .drop small {
    font-size: 11.5px;
    color: #9a928c;
  }
  .spin {
    animation: spin 1s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
