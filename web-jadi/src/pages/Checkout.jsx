import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Checkout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const book = location.state?.book;

    if (!book) {
        return (
            <div style={{ padding: '50px', textAlign: 'center', fontFamily: 'Quicksand' }}>
                <h2>Wah, data buku tidak ditemukan! ｡Ó﹏Ò｡ </h2>
                <p>Silakan pilih buku kembali dari halaman utama.</p>
                <button 
                    onClick={() => navigate('/dashboard')} 
                    style={{ padding: '10px 20px', borderRadius: '10px', cursor: 'pointer', backgroundColor: '#d81b60', color: 'white', border: 'none' }}
                >
                    Kembali Belanja
                </button>
            </div>
        );
    }

    return (
        <div style={{ padding: '40px', maxWidth: '600px', margin: '0 auto', fontFamily: 'Quicksand', textAlign: 'center' }}>
            <h1 style={{ color: '#d81b60' }}>Halaman Pembayaran 🛍️</h1>
            <div style={{ border: '2px solid #fbcfe8', padding: '20px', borderRadius: '25px', backgroundColor: '#fff5f8', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                <img src={book.image} alt={book.judul} style={{ width: '150px', borderRadius: '15px', marginBottom: '15px' }} />
                <h2>{book.judul}</h2>
                <p><strong>Penulis:</strong> {book.penulis || "Tidak diketahui"}</p>
                <h3 style={{ color: '#c5178b', fontSize: '24px' }}>Total: Rp {book.harga?.toLocaleString()}</h3>
                
                <div style={{ marginTop: '20px' }}>
                    <button 
                        onClick={() => { 
                            alert('Terima Kasih! Pembayaran Sedang Diproses ✨'); 
                            navigate('/dashboard'); 
                        }}
                        style={{ width: '100%', backgroundColor: '#28a745', color: 'white', padding: '15px', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}
                    >
                        Konfirmasi & Bayar
                    </button>
                    
                    <button 
                        onClick={() => navigate('/dashboard')} 
                        style={{ marginTop: '15px', background: 'none', border: 'none', color: '#666', cursor: 'pointer', textDecoration: 'underline' }}
                    >
                        Batal & Kembali
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Checkout;