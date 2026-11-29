import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { VOUCHERS, isProductActive } from '../data/productsData';
import { useToast } from './ToastContext';
import { calculateTotalWeightInGrams, isOverWeightLimit, formatWeightDisplay, parseWeightInGrams } from '../utils/weightHelper';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { addToast } = useToast();

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('snakin_cart');
      const parsed = saved ? JSON.parse(saved) : [];
      return parsed.filter((item) => isProductActive(item.productId || item.product?.id || item.product?.slug));
    } catch {
      return [];
    }
  });

  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [, setProductVersion] = useState(0);

  // Dengarkan perubahan status produk dari Admin & sinkronkan keranjang jika ada produk yang dihapus
  useEffect(() => {
    const handleProductsUpdated = () => {
      setProductVersion((v) => v + 1);
      setCartItems((prevItems) => {
        const filtered = prevItems.filter((item) =>
          isProductActive(item.productId || item.product?.id || item.product?.slug)
        );
        if (filtered.length !== prevItems.length) {
          try {
            localStorage.setItem('snakin_cart', JSON.stringify(filtered));
          } catch (e) {
            console.error('Error saving filtered cart:', e);
          }
        }
        return filtered;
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
  const addToCart = (product, variant = null, size = '75 gram', quantity = 1) => {
    if (!product || !isProductActive(product.id || product.slug)) {
      addToast('Mohon maaf, camilan ini sudah tidak tersedia atau telah dihapus dari katalog.', 'error');
      return;
    }

    const variantName = variant?.name || variant || 'Original';

    // Cari info ukuran spesifik untuk harga, foto, dan stok
    const sizeObj = product.sizeVariants?.find((s) => s.size === size) || {
      size: size || '75 gram',
      price: product.minPrice || 5000,
      stock: 50,
      image: product.image
    };

    const cartItemId = `${product.id}-${variantName}-${size}`;
    const unitPrice = sizeObj.price;
    const itemImage = sizeObj.image || product.image;
    const maxStock = sizeObj.stock || 50;

    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item.cartItemId === cartItemId);

      if (existingIndex > -1) {
        const updated = [...prevItems];
        const newQty = updated[existingIndex].quantity + quantity;
        const finalQty = Math.min(newQty, maxStock);
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: finalQty,
          price: unitPrice,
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
            price: unitPrice,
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
    const voucher = VOUCHERS.find(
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

  // Total jumlah barang di keranjang
  const totalItemCount = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  }, [cartItems]);

  // Subtotal semua item terpilih dan masih aktif tersedia
  const selectedSubtotal = useMemo(() => {
    return cartItems
      .filter((item) => item.selected && isProductActive(item.productId || item.product?.id))
      .reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [cartItems]);

  // Jumlah item yang dicentang dan masih aktif tersedia
  const selectedItemCount = useMemo(() => {
    return cartItems
      .filter((item) => item.selected && isProductActive(item.productId || item.product?.id))
      .reduce((acc, item) => acc + item.quantity, 0);
  }, [cartItems]);

  // Ongkos kirim standar flat
  const baseShippingCost = selectedItemCount > 0 ? 12000 : 0;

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

  // Potongan ongkir voucher
  const shippingDiscount = useMemo(() => {
    if (!appliedVoucher || !appliedVoucher.shippingDiscount) return 0;
    return Math.min(appliedVoucher.shippingDiscount, baseShippingCost);
  }, [appliedVoucher, baseShippingCost]);

  const finalShippingCost = Math.max(0, baseShippingCost - shippingDiscount);

  // Perhitungan Berat Pesanan (Ketentuan Estimasi Waktu Pesanan > 1 Kg)
  // Total berat seluruh item di keranjang (dalam satuan gram)
  const totalWeightInGrams = useMemo(() => {
    return calculateTotalWeightInGrams(cartItems);
  }, [cartItems]);

  // Total berat dari seluruh produk terpilih/dicentang yang masih aktif tersedia (dalam satuan gram)
  const selectedTotalWeightInGrams = useMemo(() => {
    return calculateTotalWeightInGrams(
      cartItems.filter((item) => item.selected && isProductActive(item.productId || item.product?.id))
    );
  }, [cartItems]);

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
        cartItems,
        totalItemCount,
        selectedItemCount,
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
