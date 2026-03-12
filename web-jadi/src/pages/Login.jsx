import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react'; 

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false); 
    
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            // Pastikan URL ini sesuai dengan route di server.js kamu
            const response = await fetch('http://localhost:5000/api/login', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('id_user', data.id_user);
                localStorage.setItem('username', data.username);
                localStorage.setItem('role', data.role);
                localStorage.setItem('token', data.token); 

                alert(`Halo ${data.username}, Login Berhasil! ૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა`);
                navigate('/dashboard'); 
            } else {
                // Biar tidak muncul "Halo undefined" lagi:
                alert(data.error || "Username atau Password salah!");
            }
        } catch (error) {
            console.error("Login error:", error);
            alert("Gagal terhubung ke server. Pastikan Backend sudah jalan!");
        }
    };

    return (
        <div style={containerStyle}>
            <div style={cardStyle}>
                <h2 style={{ color: '#80c3dd', marginBottom: '20px', fontFamily: "'Playfair Display', serif" }}>
                    ୨ৎ Welcome to Bookcase ୨ৎ
                </h2>
                <form onSubmit={handleLogin}>
                    <div style={{ marginBottom: '15px', textAlign: 'left' }}>
                        <label>Username</label>
                        <input 
                            type="text" 
                            style={inputStyle} 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                    
                    <div style={{ position: 'relative', textAlign: 'left', marginBottom: '20px' }}>
                        <label>Password</label>
                        <input 
                            type={showPassword ? "text" : "password"} 
                            style={inputStyle} 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        <button 
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={eyeButtonStyle}
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>

                    <button type="submit" style={buttonStyle}>
                        Login
                    </button>
                </form>
            </div>
        </div>
    );
};

// --- STYLING ---
const containerStyle = {
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    height: '100vh', backgroundColor: '#f0f8ff', fontFamily: "'Poppins', sans-serif"
};

const cardStyle = {
    backgroundColor: 'white', padding: '40px', borderRadius: '20px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.1)', textAlign: 'center', width: '350px'
};

const inputStyle = {
    width: '100%', padding: '10px', marginTop: '5px', borderRadius: '8px',
    border: '1px solid #ddd', boxSizing: 'border-box'
};

const eyeButtonStyle = {
    position: 'absolute', right: '10px', top: '35px', background: 'none',
    border: 'none', cursor: 'pointer', color: '#80c3dd'
};

const buttonStyle = {
    width: '100%', padding: '12px', backgroundColor: '#80c3dd', color: 'white',
    border: 'none', borderRadius: '25px', cursor: 'pointer', fontWeight: 'bold',
    fontSize: '16px', transition: '0.3s'
};

export default Login;