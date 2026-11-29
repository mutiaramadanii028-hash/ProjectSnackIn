import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

const INITIAL_DEMO_USERS = [
  {
    id: 'usr-001',
    name: 'Siti Rahmawati (Demo)',
    email: 'demo@snack.in',
    password: 'password123',
    phone: '085840043843',
    gender: 'Perempuan',
    birthDate: '1998-05-14',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    addresses: [
      {
        id: 'addr-01',
        label: 'Rumah',
        recipient: 'Siti Rahmawati',
        phone: '085840043843',
        fullAddress: 'Jl. Cemilan Enak No. 12, RT 03 / RW 05, Kel. Sukamaju, Kec. Cilendek',
        city: 'Kota Bandung',
        postalCode: '40123',
        isDefault: true
      },
      {
        id: 'addr-02',
        label: 'Kantor',
        recipient: 'Siti (Penerima Paket)',
        phone: '085840043843',
        fullAddress: 'Gedung Wisma Niaga Lt. 4, Jl. Merdeka No. 88',
        city: 'Jakarta Selatan',
        postalCode: '12190',
        isDefault: false
      }
    ],
    orders: [
      {
        id: 'SNK-20261020-001',
        date: '2026-10-20 14:30',
        status: 'Selesai',
        statusColor: 'success',
        items: [
          {
            name: 'Basreng Stik Pedas Daun Jeruk Juara',
            variant: 'Pedas Daun Jeruk (Sedang)',
            size: '250g',
            price: 18000,
            quantity: 2,
            image: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=600&auto=format&fit=crop&q=80'
          },
          {
            name: 'Makaroni Bantet Pedas Renyah Daun Jeruk',
            variant: 'Pedas Level 3 (Sedang)',
            size: '250g',
            price: 13500,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281145?w=600&auto=format&fit=crop&q=80'
          }
        ],
        subtotal: 49500,
        shippingCost: 10000,
        discount: 5000,
        total: 54500,
        paymentMethod: 'ShopeePay',
        trackingNumber: 'SNK-EXP-99281726'
      }
    ]
  }
];

export const AuthProvider = ({ children }) => {
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('snakin_users');
      return saved ? JSON.parse(saved) : INITIAL_DEMO_USERS;
    } catch {
      return INITIAL_DEMO_USERS;
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('snakin_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('snakin_users', JSON.stringify(users));
    } catch (e) {
      console.error('Error saving users to localStorage:', e);
    }
  }, [users]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('snakin_current_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('snakin_current_user');
      }
    } catch (e) {
      console.error('Error saving current user:', e);
    }
  }, [currentUser]);

  // Login dengan validasi kredensial nyata
  const login = (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const found = users.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase()
        );

        if (!found) {
          reject(new Error('Email tidak ditemukan. Silakan registrasi terlebih dahulu.'));
          return;
        }

        if (found.password !== password) {
          reject(new Error('Kata sandi salah. Silakan coba lagi.'));
          return;
        }

        setCurrentUser(found);
        resolve(found);
      }, 400);
    });
  };

  // Registrasi pengguna baru
  const register = (userData) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const existing = users.find(
          (u) => u.email.toLowerCase() === userData.email.trim().toLowerCase()
        );

        if (existing) {
          reject(new Error('Email ini sudah terdaftar. Silakan login atau gunakan email lain.'));
          return;
        }

        const newUser = {
          id: `usr-${Date.now()}`,
          name: userData.name.trim(),
          email: userData.email.trim().toLowerCase(),
          password: userData.password,
          phone: userData.phone.trim(),
          gender: userData.gender || 'Tidak ditentukan',
          birthDate: userData.birthDate || '',
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(userData.name)}`,
          addresses: [
            {
              id: `addr-${Date.now()}`,
              label: 'Rumah Utama',
              recipient: userData.name.trim(),
              phone: userData.phone.trim(),
              fullAddress: userData.address || 'Alamat belum diatur',
              city: userData.city || 'Kota Bandung',
              postalCode: userData.postalCode || '40000',
              isDefault: true
            }
          ],
          orders: []
        };

        setUsers((prev) => [...prev, newUser]);
        setCurrentUser(newUser);
        resolve(newUser);
      }, 400);
    });
  };

  const logout = () => {
    setCurrentUser(null);
  };

  // Update data profil
  const updateProfile = (updatedFields) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...updatedFields };
    setCurrentUser(updatedUser);
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? updatedUser : u))
    );
  };

  // Tambah alamat pengiriman baru
  const addAddress = (newAddress) => {
    if (!currentUser) return;
    const addressId = `addr-${Date.now()}`;
    const addressToAdd = { ...newAddress, id: addressId };

    let updatedAddresses = [...(currentUser.addresses || [])];
    if (addressToAdd.isDefault) {
      updatedAddresses = updatedAddresses.map((a) => ({ ...a, isDefault: false }));
    }
    updatedAddresses.push(addressToAdd);

    updateProfile({ addresses: updatedAddresses });
  };

  // Tambah riwayat pesanan setelah checkout
  const addOrder = (orderData) => {
    if (!currentUser) return null;
    const newOrder = {
      id: `SNK-${Date.now()}`,
      date: new Date().toLocaleString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      status: 'Sedang Diproses',
      statusColor: 'warning',
      trackingNumber: `SNK-EXP-${Math.floor(10000000 + Math.random() * 90000000)}`,
      ...orderData
    };

    const updatedOrders = [newOrder, ...(currentUser.orders || [])];
    updateProfile({ orders: updatedOrders });
    return newOrder;
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        login,
        register,
        logout,
        updateProfile,
        addAddress,
        addOrder
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return context;
};
