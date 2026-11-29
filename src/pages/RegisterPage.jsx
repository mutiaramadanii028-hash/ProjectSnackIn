import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Flame, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  CheckCircle, 
  UserPlus 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import '../styles/auth.css';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    address: '',
    city: 'Kota Bandung'
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    // Validasi
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setErrorMessage('Semua bidang wajib diisi.');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMessage('Kata sandi minimal 6 karakter.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setIsLoading(true);

    try {
      const newUser = await register({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        address: formData.address,
        city: formData.city
      });

      addToast(`Selamat bergabung di Snack.in, ${newUser.name}!`, 'success');
      navigate('/profil');
    } catch (err) {
      setErrorMessage(err.message || 'Pendaftaran gagal. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page-wrap">
      <div className="auth-container">
        {/* Sisi Kiri: Branding & Informasi */}
        <div className="auth-hero-side">
          <div className="auth-hero-badge">
            <Flame size={16} fill="currentColor" />
            <span>Daftar Akun Baru</span>
          </div>
          <h2 className="auth-hero-title">
            Gabung Komunitas Pecinta Cemilan Snack.in
          </h2>
          <p className="auth-hero-desc">
            Dapatkan akses langsung ke produk cemilan terbaru, diskon eksklusif, serta gratis ongkir ke seluruh Indonesia.
          </p>

          <div className="auth-snack-bullets">
            <div className="auth-bullet-item">
              <span className="auth-bullet-icon">🎁</span>
              <span>Voucher Diskon Rp 15.000 untuk Pengguna Baru</span>
            </div>
            <div className="auth-bullet-item">
              <span className="auth-bullet-icon">🚚</span>
              <span>Simpan Alamat Pengiriman agar Belanja Lebih Cepat</span>
            </div>
            <div className="auth-bullet-item">
              <span className="auth-bullet-icon">📦</span>
              <span>Pantau Status Pengiriman Basreng & Keripik Anda</span>
            </div>
          </div>
        </div>

        {/* Sisi Kanan: Form Registrasi */}
        <div className="auth-form-side">
          <h1 className="auth-form-title">Daftar Akun Snack.in</h1>
          <p className="auth-form-subtitle">
            Lengkapi data diri Anda di bawah ini
          </p>

          {errorMessage && (
            <div className="auth-error-alert" role="alert">
              <AlertCircle size={16} />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleRegisterSubmit}>
            <div className="auth-input-group">
              <label className="auth-input-label">Nama Lengkap *</label>
              <input
                type="text"
                name="name"
                className="auth-input"
                placeholder="Contoh: Siti Rahmawati"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="auth-input-group">
                <label className="auth-input-label">Email *</label>
                <input
                  type="email"
                  name="email"
                  className="auth-input"
                  placeholder="nama@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="auth-input-group">
                <label className="auth-input-label">Nomor WhatsApp / HP *</label>
                <input
                  type="tel"
                  name="phone"
                  className="auth-input"
                  placeholder="08xxxxxxxxxx"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="auth-input-group">
                <label className="auth-input-label">Kata Sandi (Min. 6 Karakter) *</label>
                <div className="auth-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    className="auth-input"
                    placeholder="Minimal 6 karakter"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="auth-input-group">
                <label className="auth-input-label">Ulangi Kata Sandi *</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  className="auth-input"
                  placeholder="Ulangi kata sandi"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label className="auth-input-label">Alamat Pengiriman Awal</label>
              <input
                type="text"
                name="address"
                className="auth-input"
                placeholder="Nama jalan, nomor rumah, RT/RW"
                value={formData.address}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={isLoading}
            >
              {isLoading ? 'Mendaftarkan Akun...' : 'Daftar Sekarang'}
            </button>
          </form>

          <div className="auth-switch-link">
            Sudah memiliki akun? <Link to="/login">Masuk di sini</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
