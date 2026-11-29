import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Lock, User, Eye, EyeOff, AlertCircle, ArrowLeft, KeyRound } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { apiService } from '../../services/api';
import SnakLogo from '../../components/SnakLogo';
import '../../styles/admin.css';

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleFillAdminDemo = () => {
    setIdentifier('admin');
    setPassword('admin123');
    setErrorMessage('');
    addToast('Kredensial Admin Snack.in otomatis diisikan!', 'info');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!identifier.trim() || !password) {
      setErrorMessage('Username/Email dan kata sandi admin wajib diisi.');
      return;
    }

    setIsLoading(true);

    try {
      // Autentikasi ke backend PHP dengan verifikasi password_hash BCRYPT
      const result = await apiService.adminLogin(identifier.trim(), password);
      addToast(result.message || 'Login Admin Berhasil! Selamat datang di Panel Snack.in.', 'success');
      // Arahkan ke dashboard admin
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setErrorMessage(err.message || 'Login admin gagal. Periksa username dan password Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        {/* Header & Logo Portal Admin Snack.in */}
        <div className="admin-login-header">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
            <SnakLogo size="md" showTagline={false} />
          </div>
          <div className="admin-badge-icon">
            <ShieldCheck size={28} />
          </div>
          <h1 className="admin-login-title">Portal Admin Snack.in</h1>
          <p className="admin-login-subtitle">
            Masuk untuk mengelola produk, foto, varian ukuran, stok, pesanan pelanggan, dan informasi toko.
          </p>
        </div>

        {/* Petunjuk Kredensial Login Admin (Verifikasi Password Hash) */}
        <div className="admin-hint-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, marginBottom: '4px' }}>
            <KeyRound size={14} /> Akses Login Khusus Administrator:
          </div>
          <div>Username / Email: <strong>admin</strong> (atau <strong>admin@snack.in</strong>)</div>
          <div>Password: <strong>admin123</strong> <em>(Terverifikasi via BCRYPT Hash di Database)</em></div>
          <button type="button" className="btn-fill-admin" onClick={handleFillAdminDemo}>
            ⚡ Klik untuk Mengisi Otomatis
          </button>
        </div>

        {errorMessage && (
          <div className="auth-error-alert" role="alert" style={{ marginBottom: '16px' }}>
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleLoginSubmit}>
          <div className="auth-input-group">
            <label className="auth-input-label">Username atau Email Admin</label>
            <div className="auth-input-wrapper">
              <input
                type="text"
                className="auth-input"
                placeholder="admin atau admin@snack.in"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="auth-input-group">
            <label className="auth-input-label">Kata Sandi</label>
            <div className="auth-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                className="auth-input"
                placeholder="Masukkan kata sandi admin"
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
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '10px' }}
            disabled={isLoading}
          >
            {isLoading ? 'Memverifikasi Akses...' : 'Masuk ke Dashboard Admin'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <Link to="/" style={{ fontSize: '0.85rem', color: 'var(--snak-text-muted)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ArrowLeft size={14} /> Kembali ke Halaman Utama Toko
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
