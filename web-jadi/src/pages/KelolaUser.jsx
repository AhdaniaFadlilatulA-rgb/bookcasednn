import AddUserModal from '../components/AddUserModal';
import React, { useState } from 'react';
import { Eye, EyeOff, UserPlus, X } from 'lucide-react';

const AddUserModal = ({ isOpen, onClose, onRefresh }) => {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        nama_lengkap: '',
        role: 'user'
    });
    
    // State untuk show/hide password
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok) {
                alert("User baru berhasil ditambahkan! ✨");
                setFormData({ username: '', password: '', nama_lengkap: '', role: 'user' });
                onClose(); 
                onRefresh(); 
            } else {
                alert("Gagal: " + result.message);
            }
        } catch (error) {
            console.error("Error add user:", error);
            alert("Terjadi kesalahan pada server.");
        }
    };

    if (!isOpen) return null;

    return (
        <div style={modalOverlayStyle}>
            <div style={modalContentStyle}>
                <div style={headerStyle}>
                    <h3 style={{ margin: 0, color: '#80c3dd' }}>✨ Tambah User Baru</h3>
                    <button onClick={onClose} style={closeButtonStyle}><X size={20} /></button>
                </div>

                <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
                    <div style={inputGroupStyle}>
                        <label>Nama Lengkap</label>
                        <input 
                            type="text" 
                            name="nama_lengkap" 
                            style={inputStyle} 
                            onChange={handleChange} 
                            required 
                        />
                    </div>

                    <div style={inputGroupStyle}>
                        <label>Username</label>
                        <input 
                            type="text" 
                            name="username" 
                            style={inputStyle} 
                            onChange={handleChange} 
                            required 
                        />
                    </div>

                    {/* FIELD PASSWORD DENGAN MATA */}
                    <div style={{ ...inputGroupStyle, position: 'relative' }}>
                        <label>Password</label>
                        <input 
                            type={showPassword ? "text" : "password"} 
                            name="password" 
                            style={inputStyle} 
                            onChange={handleChange} 
                            required 
                        />
                        <button 
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={eyeButtonStyle}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    <div style={inputGroupStyle}>
                        <label>Role</label>
                        <select name="role" style={inputStyle} onChange={handleChange}>
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                            <option value="kasir">Kasir</option>
                        </select>
                    </div>

                    <button type="submit" style={submitButtonStyle}>
                        <UserPlus size={18} style={{ marginRight: '8px' }} />
                        Simpan User
                    </button>
                </form>
            </div>
        </div>
    );
};

// --- STYLES ---
const modalOverlayStyle = {
    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center',
    alignItems: 'center', zIndex: 2000, backdropFilter: 'blur(3px)'
};

const modalContentStyle = {
    backgroundColor: 'white', padding: '30px', borderRadius: '20px',
    width: '400px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
};

const headerStyle = {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    borderBottom: '2px solid #f0f8ff', paddingBottom: '10px'
};

const inputGroupStyle = { marginBottom: '15px', textAlign: 'left' };

const inputStyle = {
    width: '100%', padding: '10px', marginTop: '5px', borderRadius: '8px',
    border: '1px solid #ddd', boxSizing: 'border-box'
};

const eyeButtonStyle = {
    position: 'absolute', right: '10px', top: '35px', background: 'none',
    border: 'none', cursor: 'pointer', color: '#80c3dd'
};

const submitButtonStyle = {
    width: '100%', padding: '12px', backgroundColor: '#80c3dd', color: 'white',
    border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold',
    display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '10px'
};

const closeButtonStyle = { background: 'none', border: 'none', cursor: 'pointer', color: '#ff4d4d' };

export default AddUserModal;