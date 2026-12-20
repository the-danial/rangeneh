"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useStore, Product } from "@/store/useStore";
import { sampleProducts, sampleCategories, sampleCustomers, sampleOrders, sampleDiscountCodes, sampleAnnouncements } from "@/data/seed";
import LandingPage from "@/components/LandingPage";
import TopBar from "@/components/TopBar";
import NavBar, { TabId } from "@/components/NavBar";
import HomePage from "@/components/pages/HomePage";
import CategoriesPage from "@/components/pages/CategoriesPage";
import WishlistPage from "@/components/pages/WishlistPage";
import AboutPage from "@/components/pages/AboutPage";
import ProductDetail from "@/components/pages/ProductDetail";
import CartPage from "@/components/pages/CartPage";
import ProductCard from "@/components/ProductCard";
import Toast from "@/components/Toast";
import Logo from "@/components/Logo";
import { Search, X } from "lucide-react";

type ViewSnapshot = {
  tab: TabId;
  productId: string | null;
  cart: boolean;
  categoryId?: string;
  subcategoryId?: string;
};

const homeView: ViewSnapshot = { tab: "home", productId: null, cart: false };

export default function Page() {
  const setHasSeenLanding = useStore((s) => s.setHasSeenLanding);
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const saveScrollPosition = useStore((s) => s.saveScrollPosition);
  const getScrollPosition = useStore((s) => s.getScrollPosition);
  const searchQuery = useStore((s) => s.searchQuery);
  const setSearchQuery = useStore((s) => s.setSearchQuery);

  const [showLanding, setShowLanding] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>();
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string | undefined>();
  const [categoriesResetKey, setCategoriesResetKey] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const navIndexRef = useRef(0);

  const selectedProduct = selectedProductId
    ? products.find((product) => product.id === selectedProductId) ?? null
    : null;

  useEffect(() => {
    setHydrated(true);
    setShowLanding(!useStore.getState().hasSeenLanding);
    useStore.getState().seedCatalog({
      products: sampleProducts,
      categories: sampleCategories,
      customers: sampleCustomers,
      orders: sampleOrders,
      discountCodes: sampleDiscountCodes,
      announcements: sampleAnnouncements,
    });
    const sharedProductId = new URLSearchParams(window.location.search).get("product");
    if (sharedProductId && useStore.getState().products.some((product) => product.id === sharedProductId)) {
      setSelectedProductId(sharedProductId);
      setShowLanding(false);
    }
  }, []);

  const viewKey = useCallback((view: ViewSnapshot) => {
    if (view.productId) return `product-${view.productId}`;
    if (view.cart) return "cart";
    return `tab-${view.tab}`;
  }, []);

  const currentView = useCallback((): ViewSnapshot => ({
    tab: activeTab,
    productId: selectedProductId,
    cart: showCart,
    categoryId: selectedCategoryId,
    subcategoryId: selectedSubcategoryId,
  }), [activeTab, selectedProductId, showCart, selectedCategoryId, selectedSubcategoryId]);

  const restoreScroll = useCallback((key: string) => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      window.scrollTo({ top: getScrollPosition(key), behavior: "instant" });
    }));
  }, [getScrollPosition]);

  const applyView = useCallback((view: ViewSnapshot, restore = true) => {
    setActiveTab(view.tab);
    setSelectedProductId(view.productId);
    setShowCart(view.cart);
    setSelectedCategoryId(view.categoryId);
    setSelectedSubcategoryId(view.subcategoryId);
    if (view.tab === "categories") setCategoriesResetKey((key) => key + 1);
    if (restore) restoreScroll(viewKey(view));
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [restoreScroll, viewKey]);

  const navigate = useCallback((next: ViewSnapshot) => {
    saveScrollPosition(viewKey(currentView()), window.scrollY);
    const index = navIndexRef.current + 1;
    navIndexRef.current = index;
    window.history.pushState({ rangeneh: true, index, view: next }, "");
    applyView(next, false);
  }, [applyView, currentView, saveScrollPosition, viewKey]);

  useEffect(() => {
    if (!hydrated) return;
    window.history.replaceState({ rangeneh: true, index: navIndexRef.current, view: currentView() }, "");
    const handlePopState = (event: PopStateEvent) => {
      saveScrollPosition(viewKey(currentView()), window.scrollY);
      const state = event.state;
      if (state?.rangeneh && state.view) {
        navIndexRef.current = state.index ?? 0;
        applyView(state.view as ViewSnapshot);
      } else {
        navIndexRef.current = 0;
        applyView(homeView);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [hydrated, applyView, currentView, saveScrollPosition, viewKey]);

  const handleBack = () => {
    if (navIndexRef.current > 0) window.history.back();
    else applyView({ ...homeView, tab: activeTab });
  };

  const handleLandingComplete = () => {
    setShowLanding(false);
    setHasSeenLanding(true);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleTabChange = (tab: TabId) => {
    setSearchQuery("");
    if (tab === activeTab && !selectedProductId && !showCart && tab !== "cart") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    navigate({
      tab: tab === "cart" ? activeTab : tab,
      productId: null,
      cart: tab === "cart",
      categoryId: tab === "categories" ? selectedCategoryId : undefined,
      subcategoryId: tab === "categories" ? selectedSubcategoryId : undefined,
    });
  };

  const handleProductClick = (product: Product) => {
    navigate({ tab: activeTab, productId: product.id, cart: false, categoryId: selectedCategoryId, subcategoryId: selectedSubcategoryId });
  };

  const handleCategoryClick = (categoryId: string, subcategoryId?: string) => {
    setSearchQuery("");
    navigate({
      tab: "categories",
      productId: null,
      cart: false,
      categoryId: categoryId === "all" ? undefined : categoryId,
      subcategoryId,
    });
  };

  const query = searchQuery.trim().toLocaleLowerCase("fa-IR");
  const searchResults = query
    ? products.filter((product) =>
        [product.name, product.nameEn, product.brand, ...(product.tags ?? [])]
          .filter(Boolean)
          .some((value) => value!.toLocaleLowerCase("fa-IR").includes(query))
      )
    : [];

  if (!hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#faf8f6]">
        <Logo size={58} className="animate-pulse" />
      </div>
    );
  }

  if (showLanding) return <LandingPage onComplete={handleLandingComplete} />;

  return (
    <div className="min-h-dvh bg-[#faf8f6]">
      <Toast />
      {selectedProduct ? (
        <ProductDetail product={selectedProduct} onBack={handleBack} />
      ) : showCart ? (
        <CartPage
          onBack={handleBack}
          onProductClick={(id) => {
            const product = products.find((item) => item.id === id);
            if (product) handleProductClick(product);
          }}
        />
      ) : (
        <>
          <TopBar onCartClick={() => handleTabChange("cart")} />
          <main className="pb-32 md:pb-36">
            {query ? (
              <div className="site-container pt-5 pb-10">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <h1 className="text-base font-black text-neutral-900 md:text-xl">نتیجه جستجو برای «{searchQuery.trim()}»</h1>
                    <p className="mt-1 text-xs text-neutral-500">{searchResults.length.toLocaleString("fa-IR")} کالا پیدا شد</p>
                  </div>
                  <button onClick={() => setSearchQuery("")} className="flex min-h-10 items-center gap-1 rounded-full bg-white px-3 text-xs font-bold text-neutral-600 shadow-sm">
                    <X size={14} /> بستن جستجو
                  </button>
                </div>
                {searchResults.length > 0 ? (
                  <div className="product-grid">
                    {searchResults.map((product, index) => (
                      <ProductCard key={product.id} product={product} index={index} onClick={handleProductClick} layout="zigzag" />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[2rem] bg-white px-6 py-20 text-center shadow-sm">
                    <Search size={42} className="mx-auto mb-4 text-primary-300" />
                    <h2 className="font-black text-neutral-900">چیزی با این اسم پیدا نشد</h2>
                    <p className="mt-2 text-xs leading-6 text-neutral-500">یه کلمه دیگه یا اسم برند رو امتحان کن.</p>
                  </div>
                )}
              </div>
            ) : (
              <>
                {activeTab === "home" && <HomePage products={products} categories={categories} onProductClick={handleProductClick} onCategoryClick={handleCategoryClick} />}
                {activeTab === "categories" && (
                  <CategoriesPage
                    key={`${categoriesResetKey}-${selectedCategoryId ?? "all"}-${selectedSubcategoryId ?? "all"}`}
                    categories={categories}
                    products={products}
                    onProductClick={handleProductClick}
                    initialCategory={selectedCategoryId}
                    initialSubcategory={selectedSubcategoryId}
                    onCategoryChange={(categoryId, subcategoryId) => {
                      setSelectedCategoryId(categoryId);
                      setSelectedSubcategoryId(subcategoryId);
                    }}
                  />
                )}
                {activeTab === "wishlist" && <WishlistPage onProductClick={handleProductClick} />}
                {activeTab === "about" && <AboutPage />}
              </>
            )}
          </main>
          <NavBar activeTab={activeTab} onTabChange={handleTabChange} />
        </>
      )}
    </div>
  );
}
