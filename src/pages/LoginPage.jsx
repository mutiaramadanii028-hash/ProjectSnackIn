import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Flame,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  KeyRound,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import '../styles/auth.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { addToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Auto-fill akun demo
  const handleFillDemo = () => {
    setEmail('demo@snack.in');
    setPassword('password123');
    setErrorMessage('');
    addToast('Kredensial demo berhasil diisikan otomatis!', 'info');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Email dan kata sandi wajib diisi.');
      return;
    }

    setIsLoading(true);

    try {
      const user = await login(email, password);
      addToast(`Selamat datang kembali, ${user.name}!`, 'success');

      const from = location.state?.from?.pathname || '/profil';
      navigate(from, { replace: true });
    } catch (err) {
      setErrorMessage(err.message || 'Login gagal. Periksa email dan password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page-wrap">
      <div className="auth-container">
        {/* Sisi Kiri: Branding & Informasi Snack.in */}
        <div className="auth-hero-side">
          <div className="auth-hero-badge">
            <Flame size={16} fill="currentColor" />
            <span>Snack.in Member Club</span>
          </div>
          <h2 className="auth-hero-title">
            Nikmati Sensasi Cemilan Pedas & Gurih Juara
          </h2>
          <p className="auth-hero-desc">
            Masuk ke akun Snack.in untuk menikmati gratis ongkir, promo flash sale cemilan, dan kemudahan melacak pesanan basreng & keripik kaca favorit Anda.
          </p>

          <div className="auth-snack-bullets">
            <div className="auth-bullet-item">
              <span className="auth-bullet-icon">✓</span>
              <span>100% Menggunakan Cabai Asli & Daun Jeruk Segar</span>
            </div>
            <div className="auth-bullet-item">
              <span className="auth-bullet-icon">✓</span>
              <span>Klaim Voucher Diskon s.d 50% Khusus Member</span>
            </div>
            <div className="auth-bullet-item">
              <span className="auth-bullet-icon">✓</span>
              <span>Garansi Renyah & Pengiriman Cepat Aman</span>
            </div>
          </div>
        </div>

        {/* Sisi Kanan: Form Login */}
        <div className="auth-form-side">
          <h1 className="auth-form-title">Masuk ke Akun</h1>
          <p className="auth-form-subtitle">
            Gunakan email dan kata sandi terdaftar Anda
          </p>

          {/* Kotak Petunjuk Akun Demo */}
          <div className="demo-account-hint">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, marginBottom: '2px' }}>
              <KeyRound size={14} /> Akun Pengujian / Demo:
            </div>
            <div>Email: <strong>demo@snack.in</strong></div>
            <div>Password: <strong>password123</strong></div>
            <button type="button" onClick={handleFillDemo}>
              ⚡ Klik untuk Mengisi Akun Demo
            </button>
          </div>

          {errorMessage && (
            <div className="auth-error-alert" role="alert">
              <AlertCircle size={16} />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit}>
            <div className="auth-input-group">
              <label className="auth-input-label">Email Pengguna</label>
              <div className="auth-input-wrapper">
                <input
                  type="email"
                  className="auth-input"
                  placeholder="contoh: nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label className="auth-input-label" style={{ margin: 0 }}>Kata Sandi</label>
                <a
                  href="#lupa-password"
                  onClick={(e) => { e.preventDefault(); alert('Untuk reset kata sandi, hubungi customer service Snack.in via WhatsApp 0858-4004-3843'); }}
                  style={{ fontSize: '0.78rem', color: 'var(--snak-orange)' }}
                >
                  Lupa Kata Sandi?
                </a>
              </div>
              <div className="auth-input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="Masukkan kata sandi Anda"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Lihat kata sandi"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={isLoading}
            >
              {isLoading ? 'Memverifikasi...' : 'Masuk Sekarang'}
            </button>
          </form>

          <div className="auth-switch-link">
            Belum punya akun Snack.in? <Link to="/register">Daftar di sini</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
