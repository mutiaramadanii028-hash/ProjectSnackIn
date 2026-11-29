import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { 
  User, 
  MapPin, 
  Package, 
  LogOut, 
  Edit3, 
  Plus, 
  Check, 
  AlertCircle, 
  Truck, 
  Info, 
  ArrowRight 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatRupiah } from '../data/productsData';
import ProductImage from '../components/ProductImage';
import '../styles/profile.css';

const ProfilePage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, isAuthenticated, logout, updateProfile, addAddress } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('profil');

  // Form states untuk Biodata
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('Perempuan');
  const [birthDate, setBirthDate] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Form state untuk Tambah Alamat Baru
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddrLabel, setNewAddrLabel] = useState('Rumah');
  const [newAddrRecipient, setNewAddrRecipient] = useState('');
  const [newAddrPhone, setNewAddrPhone] = useState('');
  const [newAddrFull, setNewAddrFull] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('');
  const [newAddrPostal, setNewAddrPostal] = useState('');
  const [newAddrIsDefault, setNewAddrIsDefault] = useState(false);

  // Sync data profil saat user loaded
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setPhone(currentUser.phone || '');
      setGender(currentUser.gender || 'Perempuan');
      setBirthDate(currentUser.birthDate || '');
      setNewAddrRecipient(currentUser.name || '');
      setNewAddrPhone(currentUser.phone || '');
    }
  }, [currentUser]);

  // Tab dari query URL jika ada
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'pesanan') setActiveTab('pesanan');
    if (tabParam === 'alamat') setActiveTab('alamat');
  }, [location.search]);

  if (!isAuthenticated || !currentUser) {
    return (
      <div className="container" style={{ padding: '60px 16px', textAlign: 'center' }}>
        <User size={56} color="var(--snak-orange)" style={{ margin: '0 auto 16px' }} />
        <h2>Anda Belum Masuk ke Akun</h2>
        <p style={{ margin: '10px 0 24px', color: 'var(--snak-text-muted)' }}>
          Silakan masuk atau daftar terlebih dahulu untuk mengakses profil, alamat pengiriman, dan riwayat pesanan Anda.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <Link to="/login" className="btn btn-primary">
            Masuk ke Akun
          </Link>
          <Link to="/register" className="btn btn-outline">
            Daftar Akun Baru
          </Link>
        </div>
      </div>
    );
  }

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setIsSaving(true);

    setTimeout(() => {
      updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        gender,
        birthDate
      });
      setIsSaving(false);
      addToast('Profil Anda berhasil diperbarui!', 'success');
    }, 400);
  };

  const handleCreateAddress = (e) => {
    e.preventDefault();
    if (!newAddrFull.trim() || !newAddrCity.trim() || !newAddrRecipient.trim()) {
      addToast('Mohon lengkapi data alamat pengiriman', 'warning');
      return;
    }

    addAddress({
      label: newAddrLabel,
      recipient: newAddrRecipient,
      phone: newAddrPhone,
      fullAddress: newAddrFull,
      city: newAddrCity,
      postalCode: newAddrPostal,
      isDefault: newAddrIsDefault
    });

    setShowAddressModal(false);
    setNewAddrFull('');
    setNewAddrCity('');
    setNewAddrPostal('');
    addToast('Alamat baru berhasil ditambahkan!', 'success');
  };

  const handleLogout = () => {
    logout();
    addToast('Anda telah keluar dari akun.', 'info');
    navigate('/');
  };

  return (
    <div className="container profile-page-wrap">
      {/* Notice backend integration */}
      <div className="demo-data-notice" style={{ marginBottom: '20px' }}>
        <Info size={18} />
        <span>
          <strong>Antarmuka Akun Pengguna:</strong> Seluruh data pengguna, riwayat belanja, dan alamat pengiriman disimpan terstruktur dalam modul siap integrasi ke database MySQL dan API backend PHP.
        </span>
      </div>

      <div className="profile-layout">
        {/* Sidebar Akun */}
        <aside className="profile-sidebar-card">
          <div className="profile-user-summary">
            <img
              src={currentUser.avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=Snak'}
              alt={currentUser.name}
              className="profile-avatar-lg"
            />
            <div>
              <div className="profile-user-name">{currentUser.name}</div>
              <div className="profile-user-status">Member Setia Snack.in</div>
            </div>
          </div>

          <nav className="profile-nav-list">
            <button
              type="button"
              className={`profile-nav-btn ${activeTab === 'profil' ? 'active' : ''}`}
              onClick={() => setActiveTab('profil')}
            >
              <User size={18} />
              <span>Profil Saya</span>
            </button>

            <button
              type="button"
              className={`profile-nav-btn ${activeTab === 'alamat' ? 'active' : ''}`}
              onClick={() => setActiveTab('alamat')}
            >
              <MapPin size={18} />
              <span>Alamat Pengiriman</span>
            </button>

            <button
              type="button"
              className={`profile-nav-btn ${activeTab === 'pesanan' ? 'active' : ''}`}
              onClick={() => setActiveTab('pesanan')}
            >
              <Package size={18} />
              <span>Riwayat Pesanan</span>
            </button>

            <button
              type="button"
              className="profile-nav-btn logout"
              onClick={handleLogout}
            >
              <LogOut size={18} />
              <span>Keluar dari Akun</span>
            </button>
          </nav>
        </aside>

        {/* Konten Utama Sesuai Tab */}
        <main className="profile-main-card">
          {/* TAB 1: PROFIL SAYA */}
          {activeTab === 'profil' && (
            <div>
              <h2 className="profile-tab-title">Profil Saya</h2>
              <p className="profile-tab-desc">
                Kelola informasi data diri Anda untuk kenyamanan berbelanja di Snack.in
              </p>

              <form onSubmit={handleSaveProfile} className="profile-form-grid">
                <span className="profile-field-label">Email Pengguna</span>
                <div>
                  <strong style={{ color: 'var(--snak-text-dark)' }}>{currentUser.email}</strong>
                  <span style={{ fontSize: '0.78rem', color: '#2E7D32', marginLeft: '8px' }}>✓ Terverifikasi</span>
                </div>

                <label className="profile-field-label">Nama Lengkap</label>
                <input
                  type="text"
                  className="price-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <label className="profile-field-label">Nomor WhatsApp / HP</label>
                <input
                  type="tel"
                  className="price-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />

                <label className="profile-field-label">Jenis Kelamin</label>
                <div style={{ display: 'flex', gap: '20px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.9rem' }}>
                    <input
                      type="radio"
                      name="gender"
                      value="Laki-laki"
                      checked={gender === 'Laki-laki'}
                      onChange={(e) => setGender(e.target.value)}
                    />
                    Laki-laki
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.9rem' }}>
                    <input
                      type="radio"
                      name="gender"
                      value="Perempuan"
                      checked={gender === 'Perempuan'}
                      onChange={(e) => setGender(e.target.value)}
                    />
                    Perempuan
                  </label>
                </div>

                <label className="profile-field-label">Tanggal Lahir</label>
                <input
                  type="date"
                  className="price-input"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                />

                <div></div>
                <div style={{ marginTop: '12px' }}>
                  <button type="submit" className="btn btn-primary" disabled={isSaving}>
                    {isSaving ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: ALAMAT PENGIRIMAN */}
          {activeTab === 'alamat' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h2 className="profile-tab-title" style={{ margin: 0 }}>Alamat Pengiriman</h2>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setShowAddressModal(!showAddressModal)}
                >
                  <Plus size={16} /> Tambah Alamat Baru
                </button>
              </div>
              <p className="profile-tab-desc">
                Daftar alamat pengiriman untuk mempermudah pemesanan cemilan favorit Anda
              </p>

              {/* Form Tambah Alamat Baru */}
              {showAddressModal && (
                <div style={{ background: '#FFFDF9', border: '1px solid #FFE4D5', borderRadius: '8px', padding: '18px', marginBottom: '24px' }}>
                  <h4 style={{ marginBottom: '14px', color: 'var(--snak-orange)' }}>Tambah Alamat Baru</h4>
                  <form onSubmit={handleCreateAddress}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '10px' }}>
                      <input
                        type="text"
                        className="price-input"
                        placeholder="Label Alamat (cth: Rumah, Kantor)"
                        value={newAddrLabel}
                        onChange={(e) => setNewAddrLabel(e.target.value)}
                        required
                      />
                      <input
                        type="text"
                        className="price-input"
                        placeholder="Nama Penerima"
                        value={newAddrRecipient}
                        onChange={(e) => setNewAddrRecipient(e.target.value)}
                        required
                      />
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      <input
                        type="tel"
                        className="price-input"
                        placeholder="Nomor Telepon Penerima"
                        value={newAddrPhone}
                        onChange={(e) => setNewAddrPhone(e.target.value)}
                        required
                      />
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      <textarea
                        className="price-input"
                        rows={2}
                        placeholder="Alamat Lengkap (Jalan, RT/RW, Patokan)"
                        value={newAddrFull}
                        onChange={(e) => setNewAddrFull(e.target.value)}
                        required
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '12px' }}>
                      <input
                        type="text"
                        className="price-input"
                        placeholder="Kota / Kabupaten"
                        value={newAddrCity}
                        onChange={(e) => setNewAddrCity(e.target.value)}
                        required
                      />
                      <input
                        type="text"
                        className="price-input"
                        placeholder="Kode Pos"
                        value={newAddrPostal}
                        onChange={(e) => setNewAddrPostal(e.target.value)}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button type="submit" className="btn btn-primary btn-sm">
                        Simpan Alamat
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setShowAddressModal(false)}
                      >
                        Batal
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Daftar Alamat Tersimpan */}
              <div className="address-card-list">
                {currentUser.addresses && currentUser.addresses.length > 0 ? (
                  currentUser.addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`address-item-card ${addr.isDefault ? 'default' : ''}`}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <strong style={{ fontSize: '0.95rem' }}>{addr.recipient}</strong>
                          <span style={{ fontSize: '0.85rem', color: '#777' }}>({addr.label})</span>
                          {addr.isDefault && (
                            <span className="address-badge-default">Utama</span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#555', marginBottom: '4px' }}>
                          {addr.phone}
                        </div>
                        <div style={{ fontSize: '0.86rem', color: '#444' }}>
                          {addr.fullAddress}, {addr.city} {addr.postalCode}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--snak-text-muted)' }}>Belum ada alamat pengiriman yang disimpan.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: RIWAYAT PESANAN */}
          {activeTab === 'pesanan' && (
            <div>
              <h2 className="profile-tab-title">Riwayat Pesanan Cemilan</h2>
              <p className="profile-tab-desc">
                Pantau seluruh daftar pembelian cemilan dan status pengiriman Anda
              </p>

              {currentUser.orders && currentUser.orders.length > 0 ? (
                <div>
                  {currentUser.orders.map((order) => (
                    <div key={order.id} className="order-history-card">
                      <div className="order-card-header">
                        <div>
                          <strong style={{ fontSize: '0.95rem' }}>{order.id}</strong>
                          <span style={{ fontSize: '0.8rem', color: '#888', marginLeft: '12px' }}>
                            {order.date}
                          </span>
                        </div>
                        <span className={`order-badge-status ${order.statusColor || 'success'}`}>
                          {order.status}
                        </span>
                      </div>

                      {/* Item produk */}
                      <div>
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="order-item-mini">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <ProductImage
                                src={item.image}
                                alt={item.name}
                                category="basreng"
                                style={{ width: '44px', height: '44px', borderRadius: '6px', objectFit: 'cover' }}
                              />
                              <div>
                                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{item.name}</div>
                                <div style={{ fontSize: '0.78rem', color: '#777' }}>
                                  {item.variant} • {item.size} × {item.quantity} bungkus
                                </div>
                              </div>
                            </div>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                              {formatRupiah(item.price * item.quantity)}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Footer Pesanan */}
                      <div className="order-card-footer">
                        <div style={{ fontSize: '0.82rem', color: 'var(--snak-text-muted)' }}>
                          No. Resi: <strong>{order.trackingNumber || 'SNK-EXP-12345'}</strong>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '0.85rem', color: '#777', marginRight: '8px' }}>
                            Total Pesanan:
                          </span>
                          <strong style={{ color: 'var(--snak-orange)', fontSize: '1.15rem' }}>
                            {formatRupiah(order.total)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 10px' }}>
                  <Package size={48} color="#CCC" style={{ margin: '0 auto 12px' }} />
                  <h4>Belum Ada Pesanan Cemilan</h4>
                  <p style={{ color: 'var(--snak-text-muted)', fontSize: '0.88rem', margin: '8px 0 20px' }}>
                    Yuk, rasakan gurih dan renyahnya cemilan juara dari Snack.in sekarang!
                  </p>
                  <Link to="/katalog" className="btn btn-primary">
                    Beli Cemilan Sekarang <ArrowRight size={16} />
                  </Link>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProfilePage;
