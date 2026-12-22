import Http from "./http";
import ENV from "../env";
const login = (email, password) => {
  return Http.post(`${ENV.API_URL}/admin/login`, { email, password });
};
const userLogin = (email, password) => {
  return Http.post(`${ENV.API_URL}/user/login`, { email, password });
};
const userVerifyToken = () => {
  return Http.post(`${ENV.API_URL}/user/verifyToken`, {}, "user");
};
const getMe = () => {
  return Http.get(`${ENV.API_URL}/user/me/me`, {}, "user");
};

const uploadImage = (file) => {
  const formData = new FormData();

  formData.append("file", file);

  return Http.postFormData(
    `${ENV.API_URL}/services/file-upload`,
    formData,
    "admin"
  );
};

// Cats
const getCats = (limit, skip, isActive) => {
  let data = {};
  if (limit) {
    data.limit = limit;
  }
  if (skip) {
    data.skip = skip;
  }
  if (isActive) {
    data.isActive = isActive;
  }
  return Http.get(`${ENV.API_URL}/cat`, { ...data });
};
const addCat = (data) => {
  return Http.post(`${ENV.API_URL}/cat`, data, "admin");
};

const updateCat = (catId, data) => {
  return Http.put(
    `${ENV.API_URL}/cat/${catId}`,
    {
      cat: data,
    },
    "admin"
  );
};

const getCat = (catId) => {
  return Http.get(`${ENV.API_URL}/cat/${catId}`, {}, "admin");
};

const deleteCat = (catId) => {
  return Http.delete(`${ENV.API_URL}/cat/${catId}`, {}, "admin");
};

// Brands
const getBrands = (limit, skip, isActive) => {
  let data = {};
  if (limit) {
    data.limit = limit;
  }
  if (skip) {
    data.skip = skip;
  }
  if (isActive) {
    data.isActive = isActive;
  }
  return Http.get(`${ENV.API_URL}/brand`, { ...data });
};
const addBrand = (data) => {
  return Http.post(`${ENV.API_URL}/brand`, data, "admin");
};

const updateBrand = (brandId, data) => {
  return Http.put(
    `${ENV.API_URL}/brand/${brandId}`,
    {
      brand: data,
    },
    "admin"
  );
};

const getBrand = (brandId) => {
  return Http.get(`${ENV.API_URL}/brand/${brandId}`, {}, "admin");
};

const deleteBrand = (brandId) => {
  return Http.delete(`${ENV.API_URL}/brand/${brandId}`, {}, "admin");
};
// CatalogPages
const getCatalogPages = (limit, skip, isActive, category, visibleOnly) => {
  let data = {};
  // Catalog/PDF view: only products that are active and shown in the catalog.
  if (visibleOnly) {
    data.visibleOnly = true;
  }
  if (limit) {
    data.limit = limit;
  }
  if (skip) {
    data.skip = skip;
  }
  if (isActive) {
    data.isActive = isActive;
  }
  if (category) {
    data.category = category;
  }
  return Http.get(`${ENV.API_URL}/catalogPage`, { ...data }, "admin");
};
// Block-based catalog (new model). tokenType "admin" returns every price group.
const getCatalogSections = (visibleOnly, tokenType = "admin") => {
  const data = {};
  if (visibleOnly) data.visibleOnly = true;
  return Http.get(`${ENV.API_URL}/catalogSection`, data, tokenType);
};
// Catalog share links
const getSharedCatalog = (token, print) =>
  Http.get(`${ENV.API_URL}/catalogShare/public/${token}`, print ? { print: true } : {});
const buildSharedCatalogPdf = (token) => Http.post(`${ENV.API_URL}/catalogShare/public/${token}/pdf`, {});
const getCatalogShares = () => Http.get(`${ENV.API_URL}/catalogShare`, {}, "admin");
// Direct PDF bytes (same origin rules as the API), used to attach the PDF to a share.
const sharedCatalogPdfFileUrl = (token) => `${ENV.API_URL}/catalogShare/public/${token}/pdf/file`;
const createCatalogShare = (data) => Http.post(`${ENV.API_URL}/catalogShare`, data, "admin");
const revokeCatalogShare = (shareId) => Http.put(`${ENV.API_URL}/catalogShare/${shareId}/revoke`, {}, "admin");
const getCatalogSection = (sectionId) =>
  Http.get(`${ENV.API_URL}/catalogSection/${sectionId}`, {}, "admin");
const addCatalogSection = (data) => Http.post(`${ENV.API_URL}/catalogSection`, data, "admin");
const updateCatalogSection = (sectionId, data) =>
  Http.put(`${ENV.API_URL}/catalogSection/${sectionId}`, data, "admin");
const reorderCatalogSections = (sectionIds) =>
  Http.put(`${ENV.API_URL}/catalogSection/order`, { sectionIds }, "admin");
const deleteCatalogSection = (sectionId) =>
  Http.delete(`${ENV.API_URL}/catalogSection/${sectionId}`, {}, "admin");
const addCatalogPage = (data) => {
  return Http.post(`${ENV.API_URL}/catalogPage`, data, "admin");
};

const updateCatalogPage = (catalogPageId, data) => {
  console.log(catalogPageId, data);
  return Http.put(
    `${ENV.API_URL}/catalogPage/${catalogPageId}`,
    {
      catalogPage: data,
    },
    "admin"
  );
};

const getCatalogPage = (catalogPageId) => {
  return Http.get(`${ENV.API_URL}/catalogPage/${catalogPageId}`, {}, "admin");
};

const deleteCatalogPage = (catalogPageId) => {
  return Http.delete(
    `${ENV.API_URL}/catalogPage/${catalogPageId}`,
    {},
    "admin"
  );
};
// CatalogImages
const getCatalogImages = (limit, skip, isActive) => {
  let data = {};
  if (limit) {
    data.limit = limit;
  }
  if (skip) {
    data.skip = skip;
  }
  if (isActive) {
    data.isActive = isActive;
  }
  return Http.get(`${ENV.API_URL}/catalogImage`, { ...data });
};
const addCatalogImage = (data) => {
  return Http.post(`${ENV.API_URL}/catalogImage`, data, "admin");
};

const updateCatalogImage = (catalogImageId, data) => {
  return Http.put(
    `${ENV.API_URL}/catalogImage/${catalogImageId}`,
    {
      catalogImage: data,
    },
    "admin"
  );
};

const getCatalogImage = (catalogImageId) => {
  return Http.get(`${ENV.API_URL}/catalogImage/${catalogImageId}`, {}, "admin");
};

const deleteCatalogImage = (catalogImageId) => {
  return Http.delete(
    `${ENV.API_URL}/catalogImage/${catalogImageId}`,
    {},
    "admin"
  );
};

// Memberships
const getMemberships = (limit, skip, isActive) => {
  let data = {};
  if (limit) {
    data.limit = limit;
  }
  if (skip) {
    data.skip = skip;
  }
  if (isActive) {
    data.isActive = isActive;
  }
  return Http.get(`${ENV.API_URL}/membership`, { ...data });
};
const addMembership = (data) => {
  return Http.post(`${ENV.API_URL}/membership`, data, "admin");
};

const updateMembership = (membershipId, data) => {
  return Http.put(
    `${ENV.API_URL}/membership/${membershipId}`,
    {
      membership: data,
    },
    "admin"
  );
};

const getMembership = (membershipId) => {
  return Http.get(`${ENV.API_URL}/membership/${membershipId}`, {}, "admin");
};

const deleteMembership = (membershipId) => {
  return Http.delete(`${ENV.API_URL}/membership/${membershipId}`, {}, "admin");
};

// Units
const getUnits = (limit, skip) => {
  let data = {};
  if (limit) {
    data.limit = limit;
  }
  if (skip) {
    data.skip = skip;
  }

  return Http.get(`${ENV.API_URL}/unit`, { ...data });
};
const addUnit = (data) => {
  return Http.post(`${ENV.API_URL}/unit`, data, "admin");
};

const updateUnit = (unitId, data) => {
  return Http.put(
    `${ENV.API_URL}/unit/${unitId}`,
    {
      unit: data,
    },
    "admin"
  );
};

const getUnit = (unitId) => {
  return Http.get(`${ENV.API_URL}/unit/${unitId}`, {}, "admin");
};

const deleteUnit = (unitId) => {
  return Http.delete(`${ENV.API_URL}/unit/${unitId}`, {}, "admin");
};

// Products
const getProducts = (limit, skip, isActive, cat, brand, search, campaign, catalogActive, sort) => {
  let data = {};
  if (limit) {
    data.limit = limit;
  }
  if (skip) {
    data.skip = skip;
  }
  if (isActive != undefined) {
    data.isActive = isActive;
  }
  if (cat) {
    data.cat = cat;
  }
  if (brand) {
    data.brand = brand;
  }
  if (campaign) {
    data.campaign = campaign;
  }
  if (search) {
    data.search = search;
  }
  if (catalogActive!= undefined) {
    data.catalogActive = catalogActive;
  }
  if (sort) {
    data.sort = sort;
  }

  // The API scopes prices by requester: the store sends the customer token,
  // panel/catalog pages send the admin token.
  const tokenType = window.location.pathname.startsWith("/store") ? "user" : "admin";
  return Http.get(`${ENV.API_URL}/product`, { ...data }, tokenType);
};
const addProduct = (data) => {
  return Http.post(`${ENV.API_URL}/product`, data, "admin");
};

const updateProduct = (productId, data) => {
  return Http.put(
    `${ENV.API_URL}/product/${productId}`,
    {
      product: data,
    },
    "admin"
  );
};

const getProductById = (productId) => {
  return Http.get(`${ENV.API_URL}/product/user/${productId}`, {}, "user");
};

const getProduct = (productId) => {
  return Http.get(`${ENV.API_URL}/product/${productId}`, {}, "admin");
};
const deleteProduct = (productId) => {
  return Http.delete(`${ENV.API_URL}/product/${productId}`, {}, "admin");
};
const setCampaign = (productId, campaign) => {
  return Http.put(
    `${ENV.API_URL}/product/setCampaign/${productId}`,
    {
      campaign: campaign,
    },
    "admin"
  );
};
const updatePrices = (products) => {
  return Http.put(
    `${ENV.API_URL}/product/update/updatePrices`,
    {
      newProducts: products,
    },
    "admin"
  );
};
// const tmp = () => {
//   return Http.put(
//     `${ENV.API_URL}/product/rrr/tmp`,
//  {},
//     "admin"
//   );
// };

// Customers
const getCustomers = (limit, skip, isActive, search, sortValue) => {
  let data = {};
  if (limit) {
    data.limit = limit;
  }
  if (skip) {
    data.skip = skip;
  }
  if (isActive) {
    data.isActive = isActive;
  }

  if (search!=undefined) {
    data.search = search;
  }
  if (sortValue) {
    data.sortValue = sortValue;
  }
  return Http.get(`${ENV.API_URL}/customer`, { ...data }, "admin");
};

const getCustomersByUserId = () => {
  return Http.get(`${ENV.API_URL}/customer/byUserId`, {}, "user");
};
const addCustomer = (data) => {
  return Http.post(`${ENV.API_URL}/customer`, data, "admin");
};

const updateCustomer = (customerId, data) => {
  return Http.put(
    `${ENV.API_URL}/customer/${customerId}`,
    {
      customer: data,
    },
    "admin"
  );
};

const getCustomer = (customerId) => {
  return Http.get(`${ENV.API_URL}/customer/${customerId}`, {}, "admin");
};

// One-click approval: activates company + user and assigns the price group.
const approveCustomer = (customerId, membership) => {
  return Http.post(`${ENV.API_URL}/customer/${customerId}/approve`, { membership }, "admin");
};

const deleteCustomer = (customerId) => {
  return Http.delete(`${ENV.API_URL}/customer/${customerId}`, {}, "admin");
};

// Transactions
const getTransactions = (limit, skip, phase) => {
  let data = {};
  if (phase) {
    data.phase = phase;
  }
  if (limit) {
    data.limit = limit;
  }
  if (skip) {
    data.skip = skip;
  }

  return Http.get(`${ENV.API_URL}/transaction`, { ...data }, "admin");
};
const addTransaction = (data) => {
  return Http.post(`${ENV.API_URL}/transaction`, data, "admin");
};

const addTransactionByUser = (data) => {
  return Http.post(`${ENV.API_URL}/transaction/byUserId`, data, "user");
};

const updateTransaction = (transactionId, data) => {
  return Http.put(
    `${ENV.API_URL}/transaction/${transactionId}`,
    {
      transaction: data,
    },
    "admin"
  );
};

const getTransaction = (transactionId) => {
  return Http.get(`${ENV.API_URL}/transaction/${transactionId}`, {}, "admin");
};

const deleteTransaction = (transactionId) => {
  return Http.delete(
    `${ENV.API_URL}/transaction/${transactionId}`,
    {},
    "admin"
  );
};

const getTransactionsByUserId = () => {
  return Http.get(`${ENV.API_URL}/transaction/user/byUserId`, {}, "user");
};
//USER
const signup = (customer, name, surname, email, phone, password) => {
  let fullName = name + " " + surname;
  return Http.post(`${ENV.API_URL}/user/signup`, {
    customer,
    fullName,
    email,
    phone,
    password,
  });
};

const changePassword = (oldPassword, newPassword) => {
  return Http.post(`${ENV.API_URL}/user/change-password`, { oldPassword, newPassword }, "user");
};
const resetPasswordRequestWithEmail = (email, lang) => {
  return Http.post(`${ENV.API_URL}/user/resetPasswordRequestWithEmail`, { email, lang });
};
const resetPasswordVerify = (email, authCode, newPassword) => {
  return Http.post(`${ENV.API_URL}/user/resetPasswordVerify`, { email, authCode, newPassword });
};

// Users
const getUsers = (limit, skip, isActive, search) => {
  let data = {};
  if (limit) {
    data.limit = limit;
  }
  if (skip) {
    data.skip = skip;
  }
  if (isActive != undefined) {
    data.isActive = isActive;
  }
  if (search) {
    data.search = search;
  }
  return Http.get(`${ENV.API_URL}/user`, { ...data }, "admin");
};
const addUser = (data) => {
  return Http.post(`${ENV.API_URL}/user`, data, "admin");
};

// Store side: a customer edits their own account with the user token
const updateOwnUser = (userId, data) => {
  return Http.patch(`${ENV.API_URL}/user/${userId}`, { user: data }, "user");
};

const updateUser = (userId, data) => {
  return Http.patch(
    `${ENV.API_URL}/user/${userId}`,
    {
      user: data,
    },
    "admin"
  );
};

const getUser = (userId) => {
  return Http.get(`${ENV.API_URL}/user/${userId}`, {}, "admin");
};

const deleteUser = (userId) => {
  return Http.delete(`${ENV.API_URL}/user/${userId}`, {}, "admin");
};

// Sliders
const getSliders = (limit, skip, lang) => {
  let data = {};
  if (limit) {
    data.limit = limit;
  }
  if (skip) {
    data.skip = skip;
  }
  if (lang) {
    data.lang = lang;
  }
  // The panel sends its token so hidden slides are listed too
  const tokenType = window.location.pathname.startsWith("/panel") ? "admin" : undefined;
  return Http.get(`${ENV.API_URL}/slider`, { ...data }, tokenType);
};
const addSlider = (data) => {
  return Http.post(`${ENV.API_URL}/slider`, data, "admin");
};

const updateSlider = (sliderId, data) => {
  return Http.put(
    `${ENV.API_URL}/slider/${sliderId}`,
    {
      slider: data,
    },
    "admin"
  );
};

const getSlider = (sliderId) => {
  return Http.get(`${ENV.API_URL}/slider/${sliderId}`, {}, "admin");
};

const deleteSlider = (sliderId) => {
  return Http.delete(`${ENV.API_URL}/slider/${sliderId}`, {}, "admin");
};

// Admins
const getPermissions = () => {
  return Http.get(`${ENV.API_URL}/admin/permissions`, {}, "admin");
};

const getAdmins = (limit, skip, customQuery = {}) => {
  // customQuery is no longer accepted by the API
  let data = {};
  if (limit) {
    data.limit = limit;
  }
  if (skip) {
    data.skip = skip;
  }
  return Http.get(`${ENV.API_URL}/admin`, { ...data }, "admin");
};

const getAdmin = (adminId) => {
  return Http.get(`${ENV.API_URL}/admin/${adminId}`, {}, "admin");
};

const updateAdminStatusById = (adminId, isActive) => {
  return Http.patch(`${ENV.API_URL}/admin/${adminId}/status/${isActive}`, {}, "admin");
};

const deleteAdmin = (adminId) => {
  return Http.delete(`${ENV.API_URL}/admin/${adminId}`, {}, "admin");
};

const getPermissionGroups = () => {
  return Http.get(`${ENV.API_URL}/admin/permissionGroup`, {}, "admin");
};

const addAdmin = (data) => {
  return Http.post(`${ENV.API_URL}/admin`, data, "admin");
};
const updateAdmin = (adminId, data) => {
  return Http.put(`${ENV.API_URL}/admin/${adminId}`, { admin: data }, "admin");
};

const setAdminPermissionGroup = (adminId, permissionGroup) => {
  return Http.patch(`${ENV.API_URL}/admin/${adminId}/permissionGroup`, { permissionGroup }, "admin");
};

const renewPassword = (adminId, newPassword) => {
  return Http.patch(`${ENV.API_URL}/admin/${adminId}/renewPassword`, { newPassword }, "admin");
};

const verifyToken = () => {
  return Http.post(`${ENV.API_URL}/admin/verifyToken`, {}, "admin");
};

export default {
  uploadImage,
  //User
  login,
  userLogin,
  signup,
  changePassword,
  resetPasswordRequestWithEmail,
  resetPasswordVerify,
  userVerifyToken,
  getMe,

  //Cats
  getCats,
  getCatalogSections,
  getCatalogSection,
  getSharedCatalog,
  buildSharedCatalogPdf,
  getCatalogShares,
  createCatalogShare,
  sharedCatalogPdfFileUrl,
  revokeCatalogShare,
  addCatalogSection,
  updateCatalogSection,
  reorderCatalogSections,
  deleteCatalogSection,
  getCat,
  addCat,
  updateCat,
  deleteCat,

  //Brands
  getBrands,
  getBrand,
  addBrand,
  updateBrand,
  deleteBrand,

  //CatalogPages
  getCatalogPages,
  getCatalogPage,
  addCatalogPage,
  updateCatalogPage,
  deleteCatalogPage,

  //CatalogImages
  getCatalogImages,
  getCatalogImage,
  addCatalogImage,
  updateCatalogImage,
  deleteCatalogImage,
  //Memberships
  getMemberships,
  getMembership,
  addMembership,
  updateMembership,
  deleteMembership,
  //Units
  getUnits,
  getUnit,
  addUnit,
  updateUnit,
  deleteUnit,

  //Users
  getUsers,
  getUser,
  addUser,
  updateUser,
  updateOwnUser,
  deleteUser,
  //Products
  getProducts,
  getProduct,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
  setCampaign,
  updatePrices,
  //Customers
  getCustomers,
  getCustomersByUserId,
  getCustomer,
  addCustomer,
  updateCustomer,
  deleteCustomer,
  approveCustomer,
  //Transactions
  getTransactions,
  getTransaction,
  addTransaction,
  addTransactionByUser,
  updateTransaction,
  deleteTransaction,
  getTransactionsByUserId,

  //admin
  verifyToken,
  getPermissions,
  renewPassword,
  setAdminPermissionGroup,
  addAdmin,
  getPermissionGroups,
  updateAdmin,
  updateAdminStatusById,
  getAdmins,
  getAdmin,
  deleteAdmin,

  //slider
  getSliders,
  getSlider,
  addSlider,
  updateSlider,
  deleteSlider,
};
