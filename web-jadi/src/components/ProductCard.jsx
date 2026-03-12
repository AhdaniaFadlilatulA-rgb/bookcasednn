import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ProductCard = ({ book, onCartUpdate }) => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);
    
    const [isCardHovered, setIsCardHovered] = useState(false);      
    const [isDetailBtnHovered, setIsDetailBtnHovered] = useState(false); 

    const isUserLoggedIn = () => {
        return localStorage.getItem('id_user') !== null;
    };

    const handleFavorite = async (e) => {
        e.stopPropagation();
        if (!isUserLoggedIn()) {
            alert("Silakan login terlebih dahulu!");
            navigate('/login');
            return;
        }
        
        try {
            const response = await fetch('http://localhost:5000/api/favorites', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    id_produk: book.id_produk,
                    id_user: localStorage.getItem('id_user') 
                })
            });
            const result = await response.json();
            setIsFavorite(result.isFavorite);
            alert(result.message);
        } catch (error) {
            console.error("Error favorite:", error);
        }
    };

    const handleAddToCart = async () => {
        if (!isUserLoggedIn()) {
            alert("Silakan login terlebih dahulu!");
            navigate('/login');
            return;
        }
        
        try {
            const response = await fetch('http://localhost:5000/api/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    id_produk: book.id_produk,
                    id_user: localStorage.getItem('id_user'), 
                    jumlah: 1 
                })
            });

            if (response.ok) {
                alert("Berhasil masuk keranjang! 🛒");
                if (onCartUpdate) onCartUpdate(); 
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (!book) return <div>Loading...</div>;

    return (
        <div style={{ height: '100%' }}>
            {/* CARD UTAMA */}
            <div 
                onClick={() => setIsOpen(true)}
                onMouseEnter={() => setIsCardHovered(true)}
                onMouseLeave={() => setIsCardHovered(false)}
                style={{
                    background: 'linear-gradient(135deg, #bae6fd 0%, #fbcfe8 100%)',
                    padding: '5px', borderRadius: '25px', cursor: 'pointer', height: '100%', 
                    position: 'relative', transition: 'all 0.3s ease-in-out', 
                    transform: isCardHovered ? 'translateY(-10px) scale(1.02)' : 'translateY(0) scale(1)', 
                    boxShadow: isCardHovered ? '0 10px 25px rgba(0,0,0,0.2)' : '0 4px 6px rgba(0,0,0,0.05)',
                    display: 'flex', flexDirection: 'column'
                }}
            >
                <button onClick={handleFavorite} style={{ position: 'absolute', top: '15px', right: '15px', zIndex: 10, background: 'white', border: 'none', borderRadius: '50%', width: '35px', height: '35px', cursor: 'pointer' }}>
                    {isFavorite ? '❤️' : '🤍'}
                </button>

                <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', textAlign: 'center' }}>
                    <img src={book.image || '/default-book.jpg'} alt={book.judul} style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '15px' }} />
                    <h3 style={{ fontFamily: "'Quicksand', sans-serif", fontSize: '1.1rem', fontWeight: '700', margin: '15px 0 5px' }}>{book.judul}</h3>
                    <p style={{ color: '#c5178b', fontWeight: 'bold', marginBottom: '15px' }}>Rp {book.harga?.toLocaleString()}</p>
                    
                    <button style={{ marginTop: 'auto', backgroundColor: '#00b4d8', color: 'white', border: 'none', padding: '12px', borderRadius: '12px', fontWeight: '600' }}>
                        Lihat Detail
                    </button>
                </div>
            </div>

            {/* MODAL DETAIL */}
            {isOpen && (
                <div 
                    style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(5px)' }} 
                    onClick={() => setIsOpen(false)}
                >
                    <div 
                        style={{ backgroundColor: 'white', padding: '30px', borderRadius: '25px', width: '90%', maxWidth: '500px', textAlign: 'center', position: 'relative' }} 
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button onClick={() => setIsOpen(false)} style={{ position: 'absolute', top: '15px', right: '15px', border: 'none', background: 'none', fontSize: '20px', cursor: 'pointer' }}>✖</button>
                        
                        <img src={book.image} style={{ width: '120px', borderRadius: '10px', marginBottom: '15px' }} alt="" />
                        <h2 style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: '700' }}>{book.judul}</h2>
                        
                        <div style={{ textAlign: 'left', margin: '20px 0', fontSize: '14px', color: '#555', lineHeight: '1.6' }}>
                            <p><strong>Penulis:</strong> {book.penulis || "Tidak diketahui"}</p>
                            <p><strong>Penerbit:</strong> {book.penerbit || "Tidak diketahui"}</p>
                            <p><strong>Stok:</strong> {book.stok !== undefined ? book.stok : (book.Stok !== undefined ? book.Stok : "0")}</p> 
                            <p><strong>Deskripsi:</strong></p>
                            <p style={{ textAlign: 'justify', color: '#666', maxHeight: '100px', overflowY: 'auto', backgroundColor: '#f9f9f9', padding: '10px', borderRadius: '10px' }}>
                                {book.deskripsi || book.Deskripsi || "Deskripsi tidak tersedia di database."}
                                </p>
                        </div>

                        <h3 style={{ color: '#c5178b' }}>Rp {book.harga?.toLocaleString()}</h3>
                        
                        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                            <button onClick={handleAddToCart} style={{ flex: 1, backgroundColor: '#80c3dd', color: 'white', padding: '12px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                                🛒 + Keranjang 
                            </button>
                            <button onClick={() => navigate('/checkout', { state: { book } })} style={{ flex: 1, backgroundColor: '#d81b60', color: 'white', padding: '12px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                                🛍️ Buy Now
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductCard;