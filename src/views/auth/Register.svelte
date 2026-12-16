<script>
  import PhoneInput from "../../components/Form/PhoneInput.svelte";
  import { link, navigate } from "svelte-navigator";
  import Input from "../../components/Form/Input.svelte";
  import PasswordInput from "../../components/Form/PasswordInput.svelte";
  import { Translate, TranslateApiMessage } from "../../services/language";
  import RestService from "../../services/rest";
  import { user } from "../../services/store";
  import ToastService from "../../services/toast";
  import CountrySelect from "$components/Form/CountrySelect.svelte";
  let email = {};
  let phone = {};
  let mobile = {};
  let name = {};
  let surname = {};
  let password = {};
  let companyName = {};
  let country = {};
  let city = {};
  let post = {};
  let street = {};
  let companyId;
  let sent;
  let userId;
  let editedPhone;
  let editedMobile;
  let processing;

  let emailFromInputIsValid;
  let passwordIsValid;

  const companyRegister = async () => {

    let data = {};
    (data.user = userId),
      (data.name = companyName.value),
      (data.country = country.value),
      (data.street = street.value),
      (data.post = post.value),
      (data.city = city.value),
      (data.phone = phone.value);
    let customerResponse = await RestService.addCustomer(data);
    if (customerResponse && customerResponse.status) {
      ToastService.success(
        $Translate("register.success")
      );
      sent = true;
      processing = false;
    } else {
      processing = false;
      ToastService.error($TranslateApiMessage(customerResponse?.message));
    }
  };

  const register = async () => {
    if (!country.value) {
      ToastService.error($Translate("register.countryRequired"));
      return;
    }
    if (!companyName.value) {
      ToastService.error($Translate("register.companyRequired"));
      return;
    }
    if (processing) return;
    processing = true;

    // The account already exists from a previous try whose company step failed:
    // only retry the company, a second signup would fail with "user exists"
    if (userId) {
      await companyRegister();
      return;
    }

    let registerResponse = await RestService.signup(
      companyId,
      name.value,
      surname.value,
      email.value,
      mobile.value,
      password.value
    );
    if (registerResponse && registerResponse.status) {
      userId = registerResponse.userId;
      if (userId) {
        await companyRegister();
      } else {
        processing = false;
      }
    } else {
      processing = false;
      ToastService.error($TranslateApiMessage(registerResponse?.message));
    }
  };

  // function handleKeydown(event) {
  //   if (event.code == "Enter") {
  //     if (email.isValid && step == "login_email") {
  //     }
  //   }
  // }
</script>

<div class="container mx-auto">
  <div class="lg:flex gap-6">
    {#if !sent}
      <div class="w-full">
        <h1 class="text-2xl font-bold py-4">{$Translate("register.title")}</h1>
        <div
          class="grid lg:grid-cols-2 content-center items-start justify-center h-full border"
        >
          <div class="w-full px-4">
            <div
              class="relative flex flex-col min-w-0 break-words w-full rounded-lg bg-blueGray-200 border-0"
            >
              <div class="flex-auto px-4 lg:px-10 pt-0">
                <h3 class="font-bold text-black/80 text-md">
                  {$Translate("register.userInfo")}
                </h3>
              </div>
              <div class="flex-auto px-4 lg:px-10 pt-10">
                <div class="relative w-full mb-3">
                  <label
                    class="block text-blueGray-600 text-xs font-bold mb-2"
                    for="grid-email"
                  >
                    {$Translate("form.firstName")}
                  </label>

                  <Input
                    bind:value={name.value}
                    bind:isValid={name.isValid}
                    bind:isDirty={name.isDirty}
                    customClass={"text-primary placeholder:text-primary placeholder:opacity-50"}
                    placeholder={$Translate("form.firstNamePh")}
                    required={true}
                  />
                </div>

                <div class="relative w-full mb-3">
                  <label
                    class="block text-blueGray-600 text-xs font-bold mb-2"
                    for="grid-password"
                  >
                    {$Translate("form.lastName")}
                  </label>

                  <Input
                    bind:value={surname.value}
                    bind:isValid={surname.isValid}
                    bind:isDirty={surname.isDirty}
                    customClass={"text-primary placeholder:text-primary placeholder:opacity-50"}
                    placeholder={$Translate("form.lastNamePh")}
                    required={true}
                  />
                </div>
                <div class="relative w-full mb-3">
                  <label
                    class="block text-blueGray-600 text-xs font-bold mb-2"
                    for="grid-password"
                  >
                    {$Translate("form.mobile")}
                  </label>
                  <Input
                    bind:value={mobile.value}
                    bind:isValid={mobile.isValid}
                    bind:isDirty={mobile.isDirty}
                    customClass={"text-primary placeholder:text-primary placeholder:opacity-50 w-full"}
                    placeholder={$Translate("form.mobilePh")}
                    required={true}
                    name={"mobile"}
                  />
                </div>
                <div class="relative w-full mb-3">
                  <label
                    class="block text-blueGray-600 text-xs font-bold mb-2"
                    for="grid-password"
                  >
                    {$Translate("form.email")}
                  </label>

                  <Input
                    bind:value={email.value}
                    bind:isValid={email.isValid}
                    bind:isDirty={email.isDirty}
                    customClass={"text-primary placeholder:text-primary placeholder:opacity-50"}
                    placeholder={$Translate("form.emailPh")}
                    required={true}
                    type={"email"}
                    name={"email"}
                  />
                </div>

                <div class="relative w-full mb-3">
                  <label
                    class="block text-blueGray-600 text-xs font-bold mb-2"
                    for="grid-password"
                  >
                    {$Translate("form.password")}
                  </label>
                  <PasswordInput
                    bind:value={password.value}
                    bind:isValid={password.isValid}
                    bind:isDirty={password.isDirty}
                    name={"password"}
                    customClass={"text-primary placeholder:text-primary placeholder:opacity-50"}
                    placeholder={$Translate("form.password")}
                    required={true}
                    autocomplete={"new-password"}
                  />
                </div>
              </div>
            </div>
          </div>
          <div class="w-full px-4">
            <div
              class="relative flex flex-col min-w-0 break-words w-full rounded-lg bg-blueGray-200 border-0"
            >
              <div class="flex-auto px-4 lg:px-10 pt-0">
                <h3 class="font-bold text-black/80 text-md">{$Translate("register.companyInfo")}</h3>
              </div>
              <div class="flex-auto px-4 lg:px-10 pt-10">
                <div class="relative w-full mb-3">
                  <label
                    class="block text-blueGray-600 text-xs font-bold mb-2"
                    for="grid-email"
                  >
                    {$Translate("form.companyName")}
                  </label>

                  <Input
                    bind:value={companyName.value}
                    bind:isValid={companyName.isValid}
                    bind:isDirty={companyName.isDirty}
                    customClass={"text-primary placeholder:text-primary placeholder:opacity-50"}
                    placeholder={$Translate("form.companyName")}
                    required={true}
                  />
                </div>
                <div class="relative w-full mb-3">
                  <label
                    class="block text-blueGray-600 text-xs font-bold mb-2"
                    for="grid-password"
                  >
                    {$Translate("form.companyPhone")}
                  </label>
                  <Input
                    bind:value={phone.value}
                    bind:isValid={phone.isValid}
                    bind:isDirty={phone.isDirty}
                    customClass={"text-primary placeholder:text-primary placeholder:opacity-50 w-full"}
                    placeholder={$Translate("form.companyPhonePh")}
                    required={true}
                    name={"phone"}
                  />
                </div>
                <div class="flex gap-4 relative w-full mb-3">
                  <div class="w-1/2 country-select">
                    <label
                      class="block text-blueGray-600 text-xs font-bold mb-2"
                      for="grid-password"
                    >
                      {$Translate("form.country")}
                    </label>

                    <CountrySelect
                      bind:value={country.value}
                      bind:isValid={country.isValid}
                      bind:isDirty={country.isDirty}
                      customClass={"text-primary placeholder:text-primary placeholder:opacity-50 "}
                      placeholder={$Translate("form.country")}
                      required={true}
                    />
                  </div>
                  <div class="w-1/2">
                    <label
                      class="block text-blueGray-600 text-xs font-bold mb-2"
                      for="grid-password"
                    >
                      {$Translate("form.city")}
                    </label>

                    <Input
                      bind:value={city.value}
                      bind:isValid={city.isValid}
                      bind:isDirty={city.isDirty}
                      customClass={"text-primary placeholder:text-primary placeholder:opacity-50"}
                      placeholder={$Translate("form.city")}
                      required={true}
                    />
                  </div>
                </div>
                <div class="relative w-full mb-3">
                  <label
                    class="block text-blueGray-600 text-xs font-bold mb-2"
                    for="grid-password"
                  >
                    {$Translate("form.postCode")}
                  </label>
                  <Input
                    bind:value={post.value}
                    bind:isValid={post.isValid}
                    bind:isDirty={post.isDirty}
                    customClass={"text-primary placeholder:text-primary placeholder:opacity-50 w-full"}
                    placeholder={$Translate("form.postCode")}
                    required={true}
                    name={"post"}
                  />
                </div>
                <div class="relative w-full mb-3">
                  <label
                    class="block text-blueGray-600 text-xs font-bold mb-2"
                    for="grid-password"
                  >
                    {$Translate("form.address")}
                  </label>

                  <Input
                    bind:value={street.value}
                    bind:isValid={street.isValid}
                    bind:isDirty={street.isDirty}
                    customClass={"text-primary placeholder:text-primary placeholder:opacity-50"}
                    placeholder={$Translate("form.address")}
                    required={true}
                    type={"text"}
                    name={"street"}
                  />
                </div>

                <div class="flex justify-start w-full mt-6">
                  <button
                    on:click|preventDefault={register}
                    disabled={processing}
                    class="disabled:bg-blueGray-400 bg-red-500 text-white active:bg-blueGray-600 text-sm font-bold px-6 py-3 rounded shadow hover:shadow-lg outline-none focus:outline-none mb-1 w-fit"
                    type="button"
                  >
                    {$Translate("register.submit")}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    {:else}
      <div
        class="container text-center items-center h-screen mx-auto flex flex-col justify-center"
      >
        <img
          class="h-28 w-fit py-4"
          src="/assets/img/logos/logo-light.png"
          alt=""
        />
        {$Translate("register.received")}<br />
        {$Translate("register.success")}<br />
        {$Translate("register.support")}
        <a class="underline" href="mailto:info@palaexport.de">info@palaexport.de</a>
      </div>
    {/if}
  </div>
</div>
