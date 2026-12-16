<script>
  import RestService from "../../services/rest";
  import Loading from "../Loading.svelte";
  import ToastService from "../../services/toast";
  import { TranslateApiMessage } from "../../services/language";
  export let value;
  export let isValid;
  let loading;
  let fileinput;

  if (value) {
    isValid = true;
  }
  const onFileSelected = async (e) => {
    const image = e.target.files?.[0];
    // Cancelling the file dialog must keep the current image
    if (!image) return;
    loading = true;
    const uploadedImage = await RestService.uploadImage(image);
    if (uploadedImage?.status && uploadedImage.file) {
      value = uploadedImage.file;
      isValid = true;
    } else {
      // Keep the previous image on failure and tell the user why
      ToastService.error(
        $TranslateApiMessage(uploadedImage?.message) || "Resim yüklenemedi."
      );
    }
    loading = false;
    // Allow picking the same file again after a failure
    e.target.value = "";
  };
</script>

<div class="flex w-full justify-between items-center ">
  <img
    class="h-10 object-cover"
    src="/assets/img/625182-200.png"
    alt=""
    on:click={() => {
      fileinput.click();
    }}
  />

  {#if !loading}
    <div class="w-24 flex justify-center">
      <img class="h-12 rounded object-cover" src={value} alt="" />
    </div>
  {/if}

  {#if loading}
    <Loading />
  {/if}

  <input
    style="display:none"
    type="file"
    accept=".jpg, .jpeg, .png, .webp"
    on:change={(e) => onFileSelected(e)}
    bind:this={fileinput}
  />
</div>
