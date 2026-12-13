<script>
  import { Translate, LocalizedName } from "$services/language";
  import RestService from "$services/rest";
  import { user, cats,membership } from "$services/store";
  import { link, navigate, useLocation } from "svelte-navigator";
  import { modal } from "$services/store";
  import { bind } from "svelte-simple-modal";
  import Alert from "$components/Alert.svelte";

  import { onDestroy } from "svelte";
  import AItem from "./AItem.svelte";
  import LangSwitch from "$components/LangSwitch.svelte";
  const preLogout = () => {
    modal.set(
      bind(Alert, {
        message: $Translate("header.logoutConfirm"),
        answer: (message) => {
          if (message) {
          setTimeout(() => {
            logout();
          }, 1);
          }
          modal.set(null);
        },
      })
    );
  };
  let userSub;
  const location = useLocation();
  $: {
    if ($location) {
      window.scrollTo(0, 0);
    }
  }
  let userInfo;
  const getUserInformation = async () => {
    let userInfoResponse = await RestService.getMe();

    if (userInfoResponse && userInfoResponse.status) {
      userInfo = userInfoResponse["_doc"];
      membership.set(userInfo.membership)
      console.log($membership,"$membership")
      
    }
  };

  userSub = user.subscribe((userSubValue) => {
    if (userSubValue) {
      getUserInformation();
    }
  });

  onDestroy(userSub);


  const changeNavStatus = () => {
    setTimeout(() => {
      active = !active;
    }, 50);
  };
  const logout = () => {
    user.set(null);
  };

  const getCats = async () => {
    let response = await RestService.getCats(undefined, undefined, true);
    $cats = response["cats"];
  };
  getCats();
  let hover;
</script>

<div
  class="container px-2 md:px-0 mx-auto h-20 border-b flex flex-col justify-center"
>
  <div class="flex justify-between">
    <div class="z-10">
      <img class="" src="/assets/img/logos/logo-light.png" alt="" />
    </div>
    <div class="flex justify-center self-center w-full">
   
 
      <div
        class="relative  hidden md:block  flex flex-col justify-center z-10 cursor-pointer"
        on:mouseover={() => (hover = true)}
        on:mouseout={() => (hover = false)}
        on:focus
        on:blur
      >
        <div class="w-full px-2 md:px-6 ">{$Translate("header.categories")}</div>
        <div
          class="flex flex-col absolute  min-w-full whitespace-nowrap left-0 top-6 bg-white rounded-b-lg md:p-2 box-shadow shadow-lg {hover
            ? 'opacity-100'
            : '  opacity-0 h-0'} transition-opacity ease-in-out delay:75 duration-500 z-1"
        >
        
          <AItem
            bind:hover
            customClass="justify-start w-fit pl-2  {hover
              ? 'opacity-100'
              : '  opacity-0 h-0'}"
            active={$location.pathname == `/cats/all`}
            path="/store/category/all">{$Translate("common.all")}</AItem
          >
          {#if $cats}
            {#each $cats as cat}
              <AItem
                bind:hover
                customClass="justify-start w-fit pl-2  {hover
                  ? 'opacity-100'
                  : '  opacity-0 h-0'}"
                active={$location.pathname == `/cats/${cat.perma}`}
                path="/store/category/{cat._id}">{$LocalizedName(cat)}</AItem
              >
            {/each}
          {/if}
        </div>
      </div>
      <div class="flex justify-center items-center ">
        <a use:link href={`/store/history`} class="px-2 ">{$Translate("header.orders")}</a>
      </div>
      <div class="">
        <a use:link href={`/store/member-info`} class=""
          ><span class="hidden md:block px-6">{$Translate("header.account")}</span><span
            class="flex md:hidden">{$Translate("header.accountShort")}</span
          ></a
        >
      </div>
    
    </div>
    
    <div class="w-1/4 flex items-center justify-start gap-4 px-2 md:px-0 ">
      <LangSwitch />
      {#if $user}
        <div
          on:click={() => {
            preLogout();
          }}
          class="flex cursor-pointer"
        >
          <i class="hidden md:block text-black bi bi-person-fill px-2" />
          <span class="hidden md:block">{$Translate("header.logout")}</span><span
            class="block md:hidden">{$Translate("header.logoutShort")}</span
          >
        </div>
      {:else}
        <a
          use:link
          href="/register"
          on:click={() => {}}
          class="flex cursor-pointer"
        >
          <i class="text-black bi bi-person-fill px-2" /> {$Translate("header.register")}
        </a>
      {/if}
    </div>
  </div>
</div>

<style>
</style>
