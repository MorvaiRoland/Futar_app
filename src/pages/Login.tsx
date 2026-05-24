import React from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { LogIn } from 'lucide-react';
import './Login.css';

const Login: React.FC = () => {
  const { setAccessToken } = useAuth();

  const login = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      setAccessToken(tokenResponse.access_token);
    },
    onError: (error) => {
      console.error('Login Failed', error);
      alert('Sikertelen bejelentkezés!');
    },
    scope: 'https://www.googleapis.com/auth/spreadsheets',
  });

  return (
    <div className="login-page">
      <div className="login-card glass">
        <div className="logo-container">
          <div className="logo">📦</div>
        </div>
        <h1>Futar App</h1>
        <p className="text-secondary mb-8">Kérlek jelentkezz be a Google fiókoddal a folytatáshoz.</p>
        
        <button className="btn btn-primary login-btn" onClick={() => login()}>
          <LogIn size={20} />
          Bejelentkezés Google fiókkal
        </button>
      </div>
    </div>
  );
};

export default Login;
