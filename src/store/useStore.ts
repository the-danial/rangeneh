import { create } from "zustand";
import { persist } from "zustand/middleware";
import { normalizeCategoryIcon } from "@/components/CategoryIcon";

export interface ProductVariant {
  id: string;
  name: string;
  value: string;
  type: "color" | "size" | "code" | "custom";
}

export interface Product {
  id: string;
  name: string;
  nameEn?: string;
  price: number;
  discountPrice?: number;
  images: string[];
  category: string;
  subcategory?: string;
  brand?: string;
  shortDescription: string;
  fullDescription: string;
  howToUse?: string;
  ingredients?: string;
  rating?: number;
  reviewCount?: number;
  variants: ProductVariant[];
  stock: number;
  isNew?: boolean;
  isFeatured?: boolean;
  createdAt: string;
  tags?: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVariants: Record<string, string>;
  lineId?: string;
}

export interface Category {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  image?: string;
  subcategories?: { id: string; name: string }[];
}

export interface DiscountCode {
  id: string;
  code: string;
  title: string;
  type: "percent" | "fixed";
  value: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  isActive: boolean;
  expiresAt?: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  badge: string;
  text: string;
  linkLabel?: string;
  categoryId?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  ordersCount: number;
  totalSpent: number;
  registeredAt: string;
  status: "active" | "vip" | "inactive";
  address?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  items: CartItem[];
  totalAmount: number;
  discountAmount?: number;
  giftBox?: boolean;
  giftBoxPrice?: number;
  shippingAmount: number;
  finalAmount: number;
  shippingAddress: {
    fullName: string;
    phone: string;
    province: string;
    city: string;
    address: string;
    postalCode?: string;
  };
  paymentMethod: string;
  status: "pending" | "processing" | "shipped" | "delivered";
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  isAdmin: boolean;
}

export const getCartLineId = (item: Pick<CartItem, "product" | "selectedVariants" | "lineId">) => {
  if (item.lineId) return item.lineId;
  const variants = Object.entries(item.selectedVariants ?? {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, value]) => `${name}:${value}`)
    .join("|");
  return `${item.product.id}::${variants}`;
};

const reconcileCart = (cart: CartItem[], products: Product[]) => {
  const remaining = new Map(products.map((product) => [product.id, product.stock]));
  return cart.flatMap((item) => {
    const product = products.find((candidate) => candidate.id === item.product.id);
    if (!product) return [];
    const available = remaining.get(product.id) ?? 0;
    const quantity = Math.min(item.quantity, available);
    remaining.set(product.id, available - quantity);
    return quantity > 0 ? [{ ...item, product, quantity, lineId: getCartLineId({ ...item, product, lineId: undefined }) }] : [];
  });
};

const normalizePhone = (phone: string) => phone
  .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
  .replace(/\D/g, "");

let toastTimer: ReturnType<typeof setTimeout> | undefined;

interface AppState {
  hasSeenLanding: boolean;
  setHasSeenLanding: (value: boolean) => void;
  catalogSeeded: boolean;
  seedCatalog: (data: {
    products: Product[];
    categories: Category[];
    customers: Customer[];
    orders: Order[];
    discountCodes?: DiscountCode[];
    announcements?: Announcement[];
  }) => void;
  toast: { message: string; type: "success" | "info" | "error" } | null;
  showToast: (message: string, type?: "success" | "info" | "error") => void;
  hideToast: () => void;
  user: User | null;
  setUser: (user: User | null) => void;
  cart: CartItem[];
  addToCart: (item: CartItem) => number;
  removeFromCart: (lineId: string) => void;
  updateCartQuantity: (lineId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
  wishlist: Product[];
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  products: Product[];
  setProducts: (products: Product[]) => void;
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  categories: Category[];
  setCategories: (categories: Category[]) => void;
  addCategory: (category: Category) => void;
  updateCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
  discountCodes: DiscountCode[];
  addDiscountCode: (discount: DiscountCode) => void;
  updateDiscountCode: (discount: DiscountCode) => void;
  deleteDiscountCode: (id: string) => void;
  toggleDiscountCode: (id: string) => void;
  announcements: Announcement[];
  addAnnouncement: (announcement: Announcement) => void;
  updateAnnouncement: (announcement: Announcement) => void;
  deleteAnnouncement: (id: string) => void;
  toggleAnnouncement: (id: string) => void;
  customers: Customer[];
  setCustomers: (customers: Customer[]) => void;
  addCustomer: (customer: Customer) => void;
  updateCustomer: (customer: Customer) => void;
  deleteCustomer: (id: string) => void;
  orders: Order[];
  setOrders: (orders: Order[]) => void;
  addOrder: (order: Order) => boolean;
  updateOrderStatus: (orderId: string, status: Order["status"]) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  scrollPositions: Record<string, number>;
  saveScrollPosition: (key: string, position: number) => void;
  getScrollPosition: (key: string) => number;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      hasSeenLanding: false,
      setHasSeenLanding: (value) => set({ hasSeenLanding: value }),
      catalogSeeded: false,
      seedCatalog: (data) => {
        const state = get();
        if (!state.catalogSeeded) {
          set({
            products: data.products,
            categories: data.categories,
            customers: data.customers,
            orders: data.orders,
            discountCodes: data.discountCodes ?? [],
            announcements: data.announcements ?? [],
            catalogSeeded: true,
          });
          return;
        }
        const patch: Partial<AppState> = {};
        if (!state.discountCodes && data.discountCodes) patch.discountCodes = data.discountCodes;
        if (!state.announcements && data.announcements) patch.announcements = data.announcements;
        if (Object.keys(patch).length > 0) set(patch);
      },
      toast: null,
      showToast: (message, type = "success") => {
        if (toastTimer) clearTimeout(toastTimer);
        set({ toast: { message, type } });
        toastTimer = setTimeout(() => set({ toast: null }), 2800);
      },
      hideToast: () => {
        if (toastTimer) clearTimeout(toastTimer);
        set({ toast: null });
      },
      user: {
        id: "usr-demo",
        name: "کاربر مهمان",
        email: "",
        phone: "",
        isAdmin: false,
      },
      setUser: (user) => set({ user }),
      cart: [],
      addToCart: (item) => {
        const state = get();
        const currentProduct = state.products.find((product) => product.id === item.product.id) ?? item.product;
        const quantity = Math.max(1, Math.floor(item.quantity));
        const lineId = getCartLineId({ ...item, product: currentProduct, lineId: undefined });
        const existing = state.cart.find((cartItem) => getCartLineId(cartItem) === lineId);
        const quantityInCart = state.cart.filter((cartItem) => cartItem.product.id === currentProduct.id).reduce((sum, cartItem) => sum + cartItem.quantity, 0);
        const accepted = Math.min(quantity, currentProduct.stock - quantityInCart);
        if (currentProduct.stock <= 0 || accepted <= 0) return 0;

        if (existing) {
          set({
            cart: state.cart.map((cartItem) => getCartLineId(cartItem) === lineId
              ? { ...cartItem, product: currentProduct, quantity: cartItem.quantity + accepted, lineId }
              : cartItem),
          });
        } else {
          set({ cart: [...state.cart, { ...item, product: currentProduct, quantity: accepted, lineId }] });
        }
        return accepted;
      },
      removeFromCart: (lineId) => set((state) => ({
        cart: state.cart.filter((item) => getCartLineId(item) !== lineId),
      })),
      updateCartQuantity: (lineId, quantity) => set((state) => ({
        cart: state.cart.flatMap((item) => {
          if (getCartLineId(item) !== lineId) return [item];
          const currentProduct = state.products.find((product) => product.id === item.product.id) ?? item.product;
          if (quantity <= 0 || currentProduct.stock <= 0) return [];
          const otherLinesQuantity = state.cart.filter((other) => other.product.id === currentProduct.id && getCartLineId(other) !== lineId).reduce((sum, other) => sum + other.quantity, 0);
          const availableForLine = Math.max(0, currentProduct.stock - otherLinesQuantity);
          if (!availableForLine) return [];
          return [{ ...item, product: currentProduct, quantity: Math.min(Math.floor(quantity), availableForLine) }];
        }),
      })),
      clearCart: () => set({ cart: [] }),
      getCartTotal: () => get().cart.reduce((sum, item) => {
        const product = get().products.find((candidate) => candidate.id === item.product.id) ?? item.product;
        return sum + (product.discountPrice ?? product.price) * item.quantity;
      }, 0),
      getCartCount: () => get().cart.reduce((sum, item) => sum + item.quantity, 0),
      wishlist: [],
      toggleWishlist: (product) => set((state) => {
        const exists = state.wishlist.some((item) => item.id === product.id);
        const currentProduct = state.products.find((item) => item.id === product.id) ?? product;
        return {
          wishlist: exists
            ? state.wishlist.filter((item) => item.id !== product.id)
            : [...state.wishlist, currentProduct],
        };
      }),
      isInWishlist: (productId) => get().wishlist.some((item) => item.id === productId),
      products: [],
      setProducts: (products) => set({ products }),
      addProduct: (product) => set((state) => ({ products: [product, ...state.products] })),
      updateProduct: (product) => set((state) => {
        const products = state.products.map((item) => item.id === product.id ? product : item);
        return {
          products,
          wishlist: state.wishlist.map((item) => item.id === product.id ? product : item),
          cart: reconcileCart(state.cart, products),
        };
      }),
      deleteProduct: (id) => set((state) => ({
        products: state.products.filter((product) => product.id !== id),
        wishlist: state.wishlist.filter((product) => product.id !== id),
        cart: state.cart.filter((item) => item.product.id !== id),
      })),
      categories: [],
      setCategories: (categories) => set({ categories: categories.map((cat) => ({ ...cat, icon: normalizeCategoryIcon(cat.icon) })) }),
      addCategory: (category) => set((state) => ({ categories: [...state.categories, { ...category, icon: normalizeCategoryIcon(category.icon) }] })),
      updateCategory: (category) => set((state) => ({
        categories: state.categories.map((item) => item.id === category.id ? { ...category, icon: normalizeCategoryIcon(category.icon) } : item),
      })),
      deleteCategory: (id) => set((state) => {
        const hasProducts = state.products.some((product) => product.category === id);
        if (hasProducts) return state; // Prevent deleting category with active products
        return { categories: state.categories.filter((category) => category.id !== id) };
      }),
      discountCodes: [],
      addDiscountCode: (discount) => set((state) => ({
        discountCodes: [discount, ...(state.discountCodes ?? [])],
      })),
      updateDiscountCode: (discount) => set((state) => ({
        discountCodes: (state.discountCodes ?? []).map((item) => item.id === discount.id ? discount : item),
      })),
      deleteDiscountCode: (id) => set((state) => ({
        discountCodes: (state.discountCodes ?? []).filter((item) => item.id !== id),
      })),
      toggleDiscountCode: (id) => set((state) => ({
        discountCodes: (state.discountCodes ?? []).map((item) => item.id === id ? { ...item, isActive: !item.isActive } : item),
      })),
      announcements: [],
      addAnnouncement: (announcement) => set((state) => ({
        announcements: [announcement, ...(state.announcements ?? [])],
      })),
      updateAnnouncement: (announcement) => set((state) => ({
        announcements: (state.announcements ?? []).map((item) => item.id === announcement.id ? announcement : item),
      })),
      deleteAnnouncement: (id) => set((state) => ({
        announcements: (state.announcements ?? []).filter((item) => item.id !== id),
      })),
      toggleAnnouncement: (id) => set((state) => ({
        announcements: (state.announcements ?? []).map((item) => item.id === id ? { ...item, isActive: !item.isActive } : item),
      })),
      customers: [],
      setCustomers: (customers) => set({ customers }),
      addCustomer: (customer) => set((state) => ({ customers: [customer, ...state.customers] })),
      updateCustomer: (customer) => set((state) => ({
        customers: state.customers.map((item) => item.id === customer.id ? customer : item),
      })),
      deleteCustomer: (id) => set((state) => ({
        customers: state.customers.filter((customer) => customer.id !== id),
      })),
      orders: [],
      setOrders: (orders) => set({ orders }),
      addOrder: (order) => {
        const state = get();
        if (!order.items.length) return false;
        const quantities = new Map<string, number>();
        order.items.forEach((item) => quantities.set(item.product.id, (quantities.get(item.product.id) ?? 0) + item.quantity));
        const valid = [...quantities].every(([productId, quantity]) => {
          const product = state.products.find((item) => item.id === productId);
          return product && product.stock >= quantity && quantity > 0;
        });
        if (!valid) return false;

        const products = state.products.map((product) => quantities.has(product.id)
          ? { ...product, stock: product.stock - quantities.get(product.id)! }
          : product);
        const orderedLines = new Set(order.items.map(getCartLineId));
        const orderedIds = new Set(quantities.keys());
        const phone = normalizePhone(order.shippingAddress.phone);
        const customerIndex = state.customers.findIndex((customer) => normalizePhone(customer.phone) === phone);
        const customers = [...state.customers];
        if (customerIndex >= 0) {
          const customer = customers[customerIndex];
          customers[customerIndex] = {
            ...customer,
            name: order.shippingAddress.fullName,
            address: `${order.shippingAddress.city}، ${order.shippingAddress.address}`,
            ordersCount: customer.ordersCount + 1,
            totalSpent: customer.totalSpent + order.finalAmount,
            status: customer.totalSpent + order.finalAmount >= 5000000 ? "vip" : customer.status,
          };
        } else {
          customers.unshift({
            id: `cust-${Date.now()}`,
            name: order.shippingAddress.fullName,
            email: "",
            phone: order.shippingAddress.phone,
            ordersCount: 1,
            totalSpent: order.finalAmount,
            registeredAt: new Date().toISOString(),
            status: order.finalAmount >= 5000000 ? "vip" : "active",
            address: `${order.shippingAddress.city}، ${order.shippingAddress.address}`,
          });
        }

        set({
          products,
          customers,
          orders: [order, ...state.orders],
          cart: state.cart.filter((item) => !orderedLines.has(getCartLineId(item))),
          wishlist: state.wishlist.map((item) => orderedIds.has(item.id)
            ? { ...item, stock: Math.max(0, item.stock - quantities.get(item.id)!) }
            : item),
        });
        return true;
      },
      updateOrderStatus: (orderId, status) => set((state) => ({
        orders: state.orders.map((order) => order.id === orderId ? { ...order, status } : order),
      })),
      searchQuery: "",
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      scrollPositions: {},
      saveScrollPosition: (key, position) => set((state) => ({
        scrollPositions: { ...state.scrollPositions, [key]: Math.max(0, position) },
      })),
      getScrollPosition: (key) => get().scrollPositions[key] ?? 0,
    }),
    {
      name: "rangeneh-store-v2",
      version: 4,
      migrate: (persistedState, version) => {
        const state = persistedState as AppState;
        if (version < 3) return { ...state, catalogSeeded: true, hasSeenLanding: false };
        return state;
      },
      partialize: (state) => ({
        hasSeenLanding: state.hasSeenLanding,
        catalogSeeded: state.catalogSeeded,
        cart: state.cart,
        wishlist: state.wishlist,
        user: state.user,
        products: state.products,
        categories: state.categories,
        discountCodes: state.discountCodes,
        announcements: state.announcements,
        customers: state.customers,
        orders: state.orders,
        scrollPositions: state.scrollPositions,
      }),
    }
  )
);
