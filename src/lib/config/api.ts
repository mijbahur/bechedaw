export const apiPaths = {
  categories: "categories",
  listings: "listings",
  orders: "orders",
  payments: "payments",
  sellerSales: "seller/sales",
  wishlist: "me/wishlist",
  adminUsers: "admin/users",
  adminSellers: "admin/sellers",
  adminSellerApplications: "admin/seller-applications",
  adminListings: "admin/listings",
  adminCategories: "admin/categories",
  adminOrders: "admin/orders",
  adminTransactions: "admin/transactions",
  adminReviews: "admin/reviews",
  notifications: "notifications",
  userDashboard: "dashboard/user",
  sellerDashboard: "dashboard/seller",
  adminDashboard: "dashboard/admin",
  reviews: "reviews",
  sellerListings: "seller/listings",
  mySellerApplication: "seller-applications/me",
  sellerApplications: "seller-applications",
  uploadSignature: "uploads/sign",
  me: "me",
}

export function getApiUrl(path: string) {
  const apiUrl = process.env.API_URL
  if (!apiUrl) {
    throw new Error("API_URL is not configured.")
  }

  return new URL(`api/${path.replace(/^\/+/, "")}`, `${apiUrl.replace(/\/+$/, "")}/`).toString()
}
