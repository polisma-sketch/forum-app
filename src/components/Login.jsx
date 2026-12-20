import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './Auth.css';

function generateAvatar(name, size = 100) {
  const colors = ['#e67e22','#2980b9','#27ae60','#8e44ad','#c0392b','#16a085','#d35400','#2c3e50'];
  const nameStr = name || '?';
  const initials = nameStr.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const color = colors[nameStr.charCodeAt(0) % colors.length];
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#fff';
  ctx.font = `bold ${size * 0.4}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(initials, size / 2, size / 2);
  return canvas.toDataURL('image/png');
}

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, login } = useAuth();

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setAvatar(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleAvatarReset = () => {
    setAvatar('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const finalAvatar = avatar || generateAvatar(displayName);
      if (isRegister) {
        await register(email, password, displayName, finalAvatar);
      } else {
        await login(email, password);
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const previewAvatar = avatar || generateAvatar(displayName);

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>{isRegister ? 'Регистрация' : 'Вход'}</h1>
        {error && <div className="auth-error">{error}</div>}
        
        {!isRegister && (
          <div className="admin-notice">
            <strong>Администратор:</strong> TANIGAL<br />
            <strong>Пароль:</strong> Polismasd2009
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <div className="avatar-upload">
                <img src={previewAvatar} alt="Аватар" className="avatar-preview" />
                <input type="file" accept="image/*" onChange={handleAvatarUpload} id="avatar-input" />
                {avatar && <button type="button" className="avatar-reset" onClick={handleAvatarReset}>✕</button>}
                <label htmlFor="avatar-input" className="avatar-label">📷 Загрузить фото</label>
              </div>
              <input
                type="text"
                placeholder="Логин"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            </>
          )}
          <input
            type="text"
            placeholder="Логин"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
          <button type="submit" disabled={loading}>
            {loading ? '...' : isRegister ? 'Зарегистрироваться' : 'Войти'}
          </button>
        </form>
        <p className="auth-toggle">
          {isRegister
            ? 'Уже есть аккаунт? '
            : 'Нет аккаунта? '}
          <button type="button" onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Войти' : 'Регистрация'}
          </button>
        </p>
      </div>
    </div>
  );
}
