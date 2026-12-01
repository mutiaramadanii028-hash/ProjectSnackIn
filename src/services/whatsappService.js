// Service untuk formatting dan pengiriman pesanan WhatsApp Snack.in
import { STORE_INFO, formatRupiah } from '../data/productsData';
import { generateOrderNumber, buildWhatsAppOrderMessage, createOrder, resolveOrderItemImage } from './orderService';
import { parseWeightInGrams, formatWeightDisplay } from '../utils/weightHelper';

/**
 * Format pesan pesanan WhatsApp untuk checkout
 * @param {Array} items - Daftar item keranjang [{ product, size, price, quantity, variant }]
 * @param {Object} options - Opsi tambahan: customer, paymentMethod, notes, subtotal, shippingCost, grandTotal, orderNumber, status
 */
export const generateWhatsAppOrderUrl = (items, options = {}) => {
  const {
    customer = {},
    paymentMethod = 'QRIS',
    notes = '',
    subtotal = 0,
    shippingCost = 0,
    discount = 0,
    grandTotal = 0,
    orderNumber = null,
    status = 'Menunggu Konfirmasi'
  } = options;

  // Nomor pesanan dihasilkan jika belum ada
  const finalOrderNumber = orderNumber || generateOrderNumber();

  // Konstruksi objek pesanan terstandar
  const orderObj = {
    orderNumber: finalOrderNumber,
    status,
    customerName: customer.name || 'Pelanggan Snack.in',
    customerPhone: customer.phone || '-',
    customerAddress: customer.fullAddress ? `${customer.fullAddress}${customer.city ? `, ${customer.city}` : ''}` : '',
    items: items.map((i) => ({
      name: i.product?.name || i.name,
      size: i.size,
      variant: i.variant,
      quantity: i.quantity,
      price: i.price,
      total: i.price * i.quantity
    })),
    subtotal,
    shippingCost,
    discount,
    grandTotal,
    paymentMethod,
    notes
  };

  return buildWhatsAppOrderMessage(orderObj);
};

/**
 * Format pesan WhatsApp untuk 1 produk langsung (Direct Buy Now via WhatsApp)
 */
export const generateSingleProductWhatsAppUrl = (product, selectedVariant, selectedSize, quantity) => {
  const sizeObj = product.sizeVariants?.find((s) => s.size === selectedSize) || {
    size: selectedSize || '150 gram',
    price: product.minPrice || 6000
  };

  const isPaketan = Boolean(sizeObj.bundlePrice && quantity >= 2);
  const unitPrice = isPaketan ? sizeObj.bundlePrice : sizeObj.price;
  const totalPrice = unitPrice * quantity;
  const variantName = selectedVariant?.name || selectedVariant || 'Original';
  const orderNumber = generateOrderNumber();
  const weightPerUnit = parseWeightInGrams(selectedSize);
  const totalWeightInGrams = weightPerUnit * quantity;
  const variantStr = variantName && variantName !== 'Original' ? ` (${variantName})` : '';

  // Simpan pesanan otomatis ke database dengan status awal "Menunggu Konfirmasi" (Ketentuan 1)
  try {
    const itemImage = sizeObj.image || product.mainImage || product.image;
    createOrder({
      orderNumber,
      customerName: (typeof localStorage !== 'undefined' && localStorage.getItem('snakin_last_customer_name')) || 'Pelanggan Snack.in',
      customerPhone: (typeof localStorage !== 'undefined' && localStorage.getItem('snakin_last_customer_phone')) || '',
      customerAddress: '',
      items: [
        {
          productId: product.id,
          name: product.name,
          size: selectedSize,
          variant: variantName,
          quantity,
          price: unitPrice,
          total: totalPrice,
          image: itemImage
        }
      ],
      subtotal: totalPrice,
      grandTotal: totalPrice,
      paymentMethod: 'QRIS / COD',
      status: 'Menunggu Konfirmasi'
    });
  } catch (err) {
    console.error('Error auto-creating single product order:', err);
  }

  let message = `HALO ADMIN SNACK.IN, SAYA MAU PESAN CAMILAN!\n\n`;
  message += `No. Pesanan: ${orderNumber}\n`;
  message += `Status: Menunggu Konfirmasi\n\n`;
  message += `------------------------------\n\n`;

  message += `RINCIAN PEMBELIAN:\n`;
  message += `1. ${product.name}${variantStr}\n`;
  message += `- Ukuran: ${selectedSize}\n`;
  message += `- Jumlah: ${quantity} bungkus\n`;
  message += `- Harga Satuan: ${formatRupiah(unitPrice)}${isPaketan ? ' (Harga Paketan)' : ''}\n`;
  message += `- Subtotal: ${formatRupiah(totalPrice)}\n\n`;

  message += `------------------------------\n\n`;
  message += `TOTAL PEMBAYARAN:\n`;
  message += `- Subtotal Produk: ${formatRupiah(totalPrice)}\n`;
  message += `- Ongkos Kirim: GRATIS (Rp 0)\n`;
  message += `- TOTAL TAGIHAN: ${formatRupiah(totalPrice)}\n`;
  if (totalWeightInGrams > 0) {
    message += `- Total Berat: ${formatWeightDisplay(totalWeightInGrams)}\n`;
  }

  if (totalWeightInGrams > 1000) {
    message += `\nInformasi Pesanan: Total pesanan Anda melebihi 1 kg. Pesanan membutuhkan waktu persiapan sekitar 2-3 hari sebelum dikirim. Terima kasih atas pengertiannya.\n`;
  }

  message += `\nMetode Pembayaran: QRIS / Transfer / COD\n`;
  message += `\nMohon konfirmasi pesanan saya agar segera diproses ya Admin. Terima kasih!`;

  const phone = STORE_INFO.whatsapp.number;
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${phone}?text=${encoded}`;
};

export { WHATSAPP_AUTO_REPLY_MESSAGE, buildAdminAutoReplyWhatsAppUrl } from './orderService';
