import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

/**
 * Mengarahkan pelanggan yang ingin menghubungi/memesan via WhatsApp
 * agar memasukkan camilan ke keranjang dan mengisi formulir Checkout & Pemesanan WhatsApp terlebih dahulu.
 */
export const useWhatsAppCheckoutRedirect = () => {
  const navigate = useNavigate();
  const { cartItems, selectedItemCount } = useCart();
  const { addToast } = useToast();

  return () => {
    if (selectedItemCount > 0) {
      addToast('Silakan lengkapi formulir Checkout & Pemesanan WhatsApp sebelum chat ke Admin.', 'info');
      navigate('/keranjang?checkoutWa=1');
    } else if (cartItems.length > 0) {
      addToast('Pilih camilan di keranjang lalu isi Checkout & Pemesanan WhatsApp terlebih dahulu.', 'warning');
      navigate('/keranjang');
    } else {
      addToast('Masukkan camilan ke keranjang terlebih dahulu, lalu isi Checkout & Pemesanan WhatsApp.', 'warning');
      navigate('/katalog');
    }
  };
};
