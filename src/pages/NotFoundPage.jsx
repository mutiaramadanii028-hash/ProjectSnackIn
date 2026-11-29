import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Flame } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="container" style={{ padding: '80px 16px', textAlign: 'center' }}>
      <div style={{ fontSize: '4rem', marginBottom: '12px' }}>🍿</div>
      <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>404 - Halaman Tidak Ditemukan</h1>
      <p style={{ color: 'var(--snak-text-muted)', marginBottom: '24px' }}>
        Halaman yang Anda tuju mungkin sudah dipindahkan atau tidak ada.
      </p>
      <Link to="/" className="btn btn-primary">
        <ArrowLeft size={16} /> Kembali ke Beranda Snack.in
      </Link>
    </div>
  );
};

export default NotFoundPage;
