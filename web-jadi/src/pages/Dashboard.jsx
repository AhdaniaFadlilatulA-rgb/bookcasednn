import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../components/Productcard';

const Dashboard = () => {
    const navigate = useNavigate();
    const [books, setBooks] = useState([]);
    const [filteredBooks, setFilteredBooks] = useState([]); 
    const [selectedCategory, setSelectedCategory] = useState('Semua');
    const [showMenu, setShowMenu] = useState(false);
    const [cartCount, setCartCount] = useState(0); 

    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username') || 'User';
    const role = localStorage.getItem('role') || 'user';

    useEffect(() => {
        if (!token) {
            navigate('/');
        } else {
            fetchBooks();
            updateCartCount();
        }
    }, [token, navigate]);

    const fetchBooks = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/products');
            const data = await response.json();
            setBooks(data);
            setFilteredBooks(data); 
        } catch (error) {
            console.error('Gagal mengambil data:', error);
        }
    };

    const handleFilter = (category) => {
        setSelectedCategory(category);
        if (category === 'Semua') {
            setFilteredBooks(books);
        } else {
            const filtered = books.filter(book => book.nama_kategori === category);
            setFilteredBooks(filtered);
        }
    };

    const updateCartCount = () => {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        setCartCount(cart.length);
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    return (
        <div style={{ backgroundColor: '#f0f8ff', minHeight: '100vh', fontFamily: "'Poppins', sans-serif" }}>
            
            {/* HEADER */}
            <div style={{ backgroundColor: '#80c3dd', padding: '40px 20px', textAlign: 'center', color: 'white', position: 'relative' }}>
                
                {/* ICON KERANJANG & FAVORIT */}
                <div style={{ position: 'absolute', top: '20px', left: '20px', display: 'flex', gap: '15px' }}>
                    <button onClick={() => navigate('/favorites')} style={iconButtonStyle}>
                        ❤️ Favorit
                    </button>
                    <button onClick={() => navigate('/cart')} style={iconButtonStyle}>
                        🛒 Keranjang ({cartCount})
                    </button>
                </div>

                {/* TOMBOL USERNAME DROPDOWN */}
                <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 1000 }}>
                    <button 
                        onClick={() => setShowMenu(!showMenu)}
                        style={userButtonStyle}
                    >
                        {username} ({role}) ▾
                    </button>

                    {showMenu && (
                        <div style={dropdownStyle}>
                            <button onClick={() => { navigate('/dashboard'); setShowMenu(false); }} style={menuItemStyle}>🏠 Dashboard</button>
                            {role === 'admin' && (
                                <>
                                    <button onClick={() => { navigate('/users'); setShowMenu(false); }} style={menuItemStyle}>👥 Kelola User</button>
                                    <button onClick={() => { navigate('/products'); setShowMenu(false); }} style={menuItemStyle}>📚 Kelola Produk</button>
                                </>
                            )}
                            <button onClick={handleLogout} style={{ ...menuItemStyle, color: '#ff4d4d' }}>🚪 Logout</button>
                        </div>
                    )}
                </div>

                <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '48px', margin: '10px 0' }}>Bookcase</h1>
                <p style={{ fontSize: '18px', opacity: 0.9 }}>Temukan koleksi buku terbaikmu di sini</p>

                {/* TAB KATEGORI */}
                <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
                    {['Semua', 'Romansa', 'Sejarah', 'Filsafat', 'Self Improvement'].map((cat) => (
                        <button 
                            key={cat}
                            onClick={() => handleFilter(cat)}
                            style={{
                                ...filterBtnStyle,
                                backgroundColor: selectedCategory === cat ? 'white' : 'rgba(255,255,255,0.2)',
                                color: selectedCategory === cat ? '#80c3dd' : 'white'
                            }}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

           {/* GRID PRODUK */}
<div style={gridStyle}>
    {filteredBooks.length > 0 ? (
        filteredBooks.map((book) => (
            <ProductCard 
                key={book.id_produk} 
                book={{
                    id: book.id_produk, 
                    judul: book.judul, // Sudah benar sesuai pgAdmin
                    harga: parseFloat(book.harga || 0),
                    image: book.image,
                    penulis: book.penulis,
                    penerbit: book.penerbit,
                    stok: book.stok
                }} 
                onCartUpdate={updateCartCount}
            />
        ))
    ) : (
        /* Tampilan jika buku kosong */
        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '50px', color: '#666' }}>
            <h3>Buku belum tersedia ૮◞ ‸ ◟ ა</h3>
        </div>
    )}
            </div>
        </div>
    );
}; 

// --- STYLES ---
const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '30px',
    padding: '40px'
};

const userButtonStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    color: 'white',
    border: '1px solid white',
    padding: '8px 20px',
    borderRadius: '20px',
    cursor: 'pointer',
    fontWeight: 'bold'
};

const iconButtonStyle = {
    backgroundColor: 'white',
    color: '#80c3dd',
    border: 'none',
    padding: '8px 15px',
    borderRadius: '15px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
};

const filterBtnStyle = {
    border: '1px solid white',
    padding: '8px 20px',
    borderRadius: '20px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.3s'
};

const dropdownStyle = {
    position: 'absolute',
    right: '0',
    marginTop: '10px',
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    width: '200px',
    zIndex: 1001,
    overflow: 'hidden'
};

const menuItemStyle = {
    display: 'block',
    width: '100%',
    padding: '12px 15px',
    backgroundColor: 'transparent',
    border: 'none',
    textAlign: 'left',
    cursor: 'pointer',
    color: '#333',
    fontSize: '14px'
};

export default Dashboard;