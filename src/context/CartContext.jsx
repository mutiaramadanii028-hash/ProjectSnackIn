import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  getActiveVouchers,
  isProductActive,
  getActiveProducts,
  fetchCatalogFromSupabase
} from '../data/productsData';
import { useToast } from './ToastContext';
import { calculateTotalWeightInGrams, isOverWeightLimit, formatWeightDisplay, parseWeightInGrams } from '../utils/weightHelper';

const CartContext = createContext();

const getPackCountFromSize = (sizeStr = '') => {
  const m = String(sizeStr).match(/(\d+)\s*x/i);
  return m ? Math.max(1, parseInt(m[1], 10)) : 1;
};

const syncCartItemsWithProducts = (items) => {
  const activeProds = getActiveProducts();
  return (items || [])
    .filter((item) => isProductActive(item.productId || item.product?.id || item.product?.slug))
    .map((item) => {
      const pid = item.productId || item.product?.id || item.product?.slug;
      const freshProd = activeProds.find((p) => p.id === pid || p.slug === pid);
      if (!freshProd) return item;
      const sizeObj = freshProd.sizeVariants?.find((s) => s.size === item.size);
      if (!sizeObj) return { ...item, productId: freshProd.id, product: freshProd };
      const freshMaxStock = Number(sizeObj.stock) || 0;
      return {
        ...item,
        productId: freshProd.id,
        product: freshProd,
        regularPrice: sizeObj.price,
        bundlePrice: sizeObj.bundlePrice || null,
        price: sizeObj.price,
        image: sizeObj.image || freshProd.mainImage || freshProd.image,
        maxStock: freshMaxStock,
        quantity: freshMaxStock > 0 ? Math.min(item.quantity, freshMaxStock) : item.quantity
      };
    });
};

export const CartProvider = ({ children }) => {
  const { addToast } = useToast();

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('snakin_cart');
      const parsed = saved ? JSON.parse(saved) : [];
      return syncCartItemsWithProducts(parsed);
    } catch {
      return [];
    }
  });

  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [, setProductVersion] = useState(0);

  // Muat katalog terbaru dari Supabase saat aplikasi pertama kali dibuka
  useEffect(() => {
    fetchCatalogFromSupabase();
  }, []);

  // Dengarkan perubahan status produk dari Admin & sinkronkan keranjang jika ada produk yang dihapus/diubah
  useEffect(() => {
    const handleProductsUpdated = () => {
      setProductVersion((v) => v + 1);
      setCartItems((prevItems) => {
        const synced = syncCartItemsWithProducts(prevItems);
        try {
          localStorage.setItem('snakin_cart', JSON.stringify(synced));
        } catch (e) {
          console.error('Error saving filtered cart:', e);
        }
        return synced;
      });
    };

    window.addEventListener('snakin_products_updated', handleProductsUpdated);
    window.addEventListener('snakin_cart_updated', handleProductsUpdated);
    window.addEventListener('storage', handleProductsUpdated);
    return () => {
      window.removeEventListener('snakin_products_updated', handleProductsUpdated);
      window.removeEventListener('snakin_cart_updated', handleProductsUpdated);
      window.removeEventListener('storage', handleProductsUpdated);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('snakin_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error('Error saving cart to localStorage:', e);
    }
  }, [cartItems]);

  /**
   * Tambah produk ke keranjang
   * Catatan: Produk dengan ukuran berbeda dianggap sebagai item berbeda
   */
  const addToCart = (product, variant = null, size = '150 gram', quantity = 1) => {
    if (!product || !isProductActive(product.id || product.slug)) {
      addToast('Mohon maaf, camilan ini sudah tidak tersedia atau telah dihapus dari katalog.', 'error');
      return;
    }

    const variantName = variant?.name || variant || 'Original';

    // Cari info ukuran spesifik untuk harga, foto, dan stok
    const sizeObj = product.sizeVariants?.find((s) => s.size === size) || {
      size: size || '150 gram',
      price: product.minPrice || 6000,
      bundlePrice: null,
      stock: 0,
      image: product.image
    };

    const cartItemId = `${product.id}-${variantName}-${size}`;
    const regularPrice = sizeObj.price;
    const bundlePrice = sizeObj.bundlePrice || null;
    const itemImage = sizeObj.image || product.image;
    const maxStock = Number(sizeObj.stock) || 0;

    if (maxStock <= 0) {
      addToast(`Maaf, stok untuk "${product.name}" (${size}) sedang habis!`, 'error');
      return;
    }

    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item.cartItemId === cartItemId);

      if (existingIndex > -1) {
        const updated = [...prevItems];
        const newQty = updated[existingIndex].quantity + quantity;
        const finalQty = Math.min(newQty, maxStock);
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: finalQty,
          regularPrice,
          bundlePrice,
          price: regularPrice,
          image: itemImage,
          maxStock: maxStock
        };
        return updated;
      } else {
        return [
          ...prevItems,
          {
            cartItemId,
            productId: product.id,
            product,
            variant: variantName,
            size,
            regularPrice,
            bundlePrice,
            price: regularPrice,
            image: itemImage,
            maxStock: maxStock,
            quantity: Math.min(quantity, maxStock),
            selected: true
          }
        ];
      }
    });

    addToast(`"${product.name}" (${size}) ditambahkan ke keranjang!`, 'success');
  };

  // Ubah jumlah item
  const updateQuantity = (cartItemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => {
        if (item.cartItemId === cartItemId) {
          const maxStock = item.maxStock || 99;
          return {
            ...item,
            quantity: Math.min(newQuantity, maxStock)
          };
        }
        return item;
      })
    );
  };

  // Hapus item dari keranjang
  const removeFromCart = (cartItemId) => {
    setCartItems((prev) => {
      const itemToRemove = prev.find((i) => i.cartItemId === cartItemId);
      if (itemToRemove) {
        addToast(`"${itemToRemove.product.name}" (${itemToRemove.size}) dihapus`, 'info');
      }
      return prev.filter((item) => item.cartItemId !== cartItemId);
    });
  };

  // Toggle checklist item
  const toggleSelectItem = (cartItemId) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, selected: !item.selected } : item
      )
    );
  };

  // Toggle checklist semua item
  const toggleSelectAll = () => {
    const allSelected = cartItems.length > 0 && cartItems.every((item) => item.selected);
    setCartItems((prev) => prev.map((item) => ({ ...item, selected: !allSelected })));
  };

  // Bersihkan keranjang
  const clearCart = () => {
    setCartItems([]);
    setAppliedVoucher(null);
  };

  // Pasang voucher diskon
  const applyVoucher = (code) => {
    const voucher = getActiveVouchers().find(
      (v) => v.code.toUpperCase() === code.trim().toUpperCase()
    );

    if (!voucher) {
      addToast('Kode voucher tidak valid atau sudah kadaluarsa', 'error');
      return false;
    }

    if (voucher.minPurchase && selectedSubtotal < voucher.minPurchase) {
      addToast(
        `Minimal belanja Rp ${voucher.minPurchase.toLocaleString('id-ID')} untuk voucher ini`,
        'warning'
      );
      return false;
    }

    setAppliedVoucher(voucher);
    addToast(`Voucher ${voucher.code} berhasil digunakan!`, 'success');
    return true;
  };

  const removeVoucher = () => {
    setAppliedVoucher(null);
    addToast('Voucher dihapus', 'info');
  };

  // Total bungkus terpilih (termasuk isi Paket Bundling mis. 2x / 3x)
  const totalSelectedPouches = useMemo(() => {
    return cartItems
      .filter((item) => item.selected && isProductActive(item.productId || item.product?.id))
      .reduce((acc, item) => acc + item.quantity * getPackCountFromSize(item.size), 0);
  }, [cartItems]);

  // Harga Paketan aktif otomatis jika total pembelian >= 2 bungkus
  const isPaketanActive = totalSelectedPouches >= 2;

  const pricedCartItems = useMemo(() => {
    return cartItems.map((item) => {
      const regularPrice = Number(item.regularPrice ?? item.price) || 0;
      const bundlePrice = Number(item.bundlePrice) || null;
      const isPaketanApplied = Boolean(
        isPaketanActive && item.selected && bundlePrice && bundlePrice < regularPrice
      );
      return {
        ...item,
        regularPrice,
        bundlePrice,
        isPaketanApplied,
        price: isPaketanApplied ? bundlePrice : regularPrice
      };
    });
  }, [cartItems, isPaketanActive]);

  // Total jumlah barang di keranjang
  const totalItemCount = useMemo(() => {
    return pricedCartItems.reduce((acc, item) => acc + item.quantity, 0);
  }, [pricedCartItems]);

  // Subtotal semua item terpilih dan masih aktif tersedia
  const selectedSubtotal = useMemo(() => {
    return pricedCartItems
      .filter((item) => item.selected && isProductActive(item.productId || item.product?.id))
      .reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [pricedCartItems]);

  // Total hemat dari harga paketan
  const paketanSavings = useMemo(() => {
    return pricedCartItems
      .filter((item) => item.selected && isProductActive(item.productId || item.product?.id) && item.isPaketanApplied)
      .reduce((acc, item) => acc + (item.regularPrice - item.price) * item.quantity, 0);
  }, [pricedCartItems]);

  // Jumlah item yang dicentang dan masih aktif tersedia
  const selectedItemCount = useMemo(() => {
    return pricedCartItems
      .filter((item) => item.selected && isProductActive(item.productId || item.product?.id))
      .reduce((acc, item) => acc + item.quantity, 0);
  }, [pricedCartItems]);

  // Ongkos kirim dibuat 0 semua (Gratis Ongkir ke seluruh Indonesia)
  const baseShippingCost = 0;

  // Hitung diskon voucher
  const voucherDiscount = useMemo(() => {
    if (!appliedVoucher) return 0;
    if (appliedVoucher.discountPercent) {
      const discount = (selectedSubtotal * appliedVoucher.discountPercent) / 100;
      return appliedVoucher.maxDiscount
        ? Math.min(discount, appliedVoucher.maxDiscount)
        : discount;
    }
    return 0;
  }, [appliedVoucher, selectedSubtotal]);

  // Potongan ongkir voucher (ongkir sudah Rp 0)
  const shippingDiscount = 0;
  const finalShippingCost = 0;

  // Perhitungan Berat Pesanan (Ketentuan Estimasi Waktu Pesanan > 1 Kg)
  // Total berat seluruh item di keranjang (dalam satuan gram)
  const totalWeightInGrams = useMemo(() => {
    return calculateTotalWeightInGrams(pricedCartItems);
  }, [pricedCartItems]);

  // Total berat dari seluruh produk terpilih/dicentang yang masih aktif tersedia (dalam satuan gram)
  const selectedTotalWeightInGrams = useMemo(() => {
    return calculateTotalWeightInGrams(
      pricedCartItems.filter((item) => item.selected && isProductActive(item.productId || item.product?.id))
    );
  }, [pricedCartItems]);

  // Status apakah total pesanan melebihi 1 kg (> 1000 gram)
  // Jika <= 1 kg: proses normal; jika > 1 kg: estimasi persiapan 2–3 hari
  const isOverOneKilogram = useMemo(() => {
    return isOverWeightLimit(selectedTotalWeightInGrams);
  }, [selectedTotalWeightInGrams]);

  // Total akhir
  const grandTotal = Math.max(0, selectedSubtotal - voucherDiscount + finalShippingCost);

  return (
    <CartContext.Provider
      value={{
        cartItems: pricedCartItems,
        totalItemCount,
        selectedItemCount,
        totalSelectedPouches,
        isPaketanActive,
        paketanSavings,
        selectedSubtotal,
        totalWeightInGrams,
        selectedTotalWeightInGrams,
        isOverOneKilogram,
        baseShippingCost,
        shippingDiscount,
        finalShippingCost,
        voucherDiscount,
        grandTotal,
        appliedVoucher,
        addToCart,
        updateQuantity,
        removeFromCart,
        toggleSelectItem,
        toggleSelectAll,
        clearCart,
        applyVoucher,
        removeVoucher,
        parseWeightInGrams,
        formatWeightDisplay
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart harus digunakan di dalam CartProvider');
  }
  return context;
};
