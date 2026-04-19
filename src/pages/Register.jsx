import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('https://beautiful-learning-production-a8a6.up.railway.app/api/auth/register', form);
      localStorage.setItem('ashokaToken', res.data.token);
      localStorage.setItem('ashokaUser', JSON.stringify(res.data.user));
      res.data.user.role === 'admin' ? navigate('/admin') : navigate('/chat');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.bg} />
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        style={styles.card}
      >
        <div style={styles.om}>ॐ</div>
        <h1 className="ashoka-title" style={styles.title}>ASHOKA</h1>
        <p style={styles.subtitle}>Begin your journey</p>

        <div style={styles.divider} />

        {error && <p style={styles.error}>{error}</p>}

        <input
          style={styles.input}
          placeholder="Full Name"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
        />
        <input
          style={styles.input}
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
        />
        <input
          style={styles.input}
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
        />

        <select
          style={styles.select}
          value={form.role}
          onChange={e => setForm({ ...form, role: e.target.value })}
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          style={loading ? { ...styles.btn, opacity: 0.7 } : styles.btn}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'Creating...' : 'Create Account'}
        </motion.button>

        <p style={styles.link}>
          Already have an account?{' '}
          <Link to="/login" style={styles.linkText}>Login</Link>
        </p>
      </motion.div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  bg: {
    position: 'fixed',
    inset: 0,
    background: 'radial-gradient(ellipse at 50% 0%, #3d1a00 0%, #0a0705 60%)',
    zIndex: 0,
  },
  card: {
    position: 'relative',
    zIndex: 1,
    background: 'rgba(20, 10, 3, 0.85)',
    border: '1px solid rgba(218, 165, 32, 0.3)',
    borderRadius: '20px',
    padding: '48px 40px',
    width: '100%',
    maxWidth: '420px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    backdropFilter: 'blur(12px)',
    boxShadow: '0 0 60px rgba(218,165,32,0.08)',
  },
  om: {
    fontSize: '48px',
    marginBottom: '12px',
    filter: 'drop-shadow(0 0 12px rgba(218,165,32,0.6))',
  },
  title: {
    fontSize: '36px',
    letterSpacing: '8px',
    marginBottom: '6px',
  },
  subtitle: {
    fontSize: '13px',
    color: '#a0845c',
    letterSpacing: '2px',
    marginBottom: '28px',
  },
  divider: {
    width: '60px',
    height: '1px',
    background: 'linear-gradient(90deg, transparent, #DAA520, transparent)',
    marginBottom: '28px',
  },
  error: {
    color: '#ff6b6b',
    fontSize: '13px',
    marginBottom: '12px',
    textAlign: 'center',
  },
  input: {
    width: '100%',
    padding: '14px 18px',
    marginBottom: '14px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(218,165,32,0.2)',
    borderRadius: '10px',
    color: '#f0e6d3',
    fontSize: '15px',
    outline: 'none',
  },
  select: {
    width: '100%',
    padding: '14px 18px',
    marginBottom: '14px',
    background: 'rgba(20,10,3,0.9)',
    border: '1px solid rgba(218,165,32,0.2)',
    borderRadius: '10px',
    color: '#f0e6d3',
    fontSize: '15px',
    outline: 'none',
    cursor: 'pointer',
  },
  btn: {
    width: '100%',
    padding: '14px',
    marginTop: '8px',
    background: 'linear-gradient(135deg, #8B4513, #DAA520)',
    border: 'none',
    borderRadius: '10px',
    color: '#fff',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    letterSpacing: '1px',
  },
  link: {
    marginTop: '20px',
    fontSize: '13px',
    color: '#7a6040',
  },
  linkText: {
    color: '#DAA520',
    textDecoration: 'none',
    fontWeight: '500',
  },
};