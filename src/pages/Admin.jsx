import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

export default function Admin() {
  const [shlokas, setShlokas] = useState([]);
  const [form, setForm] = useState({
    source: '', chapter: '', shloka: '', meaning: '', situation: '', tags: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('add');
  const navigate = useNavigate();
  const token = localStorage.getItem('ashokaToken');

  useEffect(() => {
    if (activeTab === 'view') fetchShlokas();
  }, [activeTab]);

  const fetchShlokas = async () => {
    try {
      const res = await axios.get('https://beautiful-learning-production-a8a6.up.railway.app/api/admin/shlokas', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShlokas(res.data);
    } catch {
      setError('Failed to fetch shlokas');
    }
  };

  const handleAdd = async () => {
    if (!form.source || !form.shloka || !form.meaning) {
      setError('Source, Shloka and Meaning are required');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await axios.post(
        'https://beautiful-learning-production-a8a6.up.railway.app/api/admin/shloka',
        { ...form, tags: form.tags.split(',').map(t => t.trim()) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess('Shloka added to ASHOKA memory successfully');
      setForm({ source: '', chapter: '', shloka: '', meaning: '', situation: '', tags: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add shloka');
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`https://beautiful-learning-production-a8a6.up.railway.app/api/admin/shloka/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShlokas(prev => prev.filter(s => s._id !== id));
    } catch {
      setError('Failed to delete');
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div style={styles.container}>
      <div style={styles.bg} />

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.om}>ॐ</span>
          <h1 className="ashoka-title" style={styles.title}>ASHOKA</h1>
          <span style={styles.adminTag}>Admin</span>
        </div>
        <div style={styles.headerRight}>
          <button style={styles.chatBtn} onClick={() => navigate('/chat')}>Go to Chat</button>
          <button style={styles.logoutBtn} onClick={logout}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.pageTitle}>
          <h2 style={styles.pageTitleText}>Knowledge Center</h2>
          <p style={styles.pageTitleSub}>Teach ASHOKA the wisdom of Itihasas</p>
        </div>

        {/* Tabs */}
        <div style={styles.tabs}>
          <button
            style={activeTab === 'add' ? { ...styles.tab, ...styles.activeTab } : styles.tab}
            onClick={() => setActiveTab('add')}
          >
            Add Shloka
          </button>
          <button
            style={activeTab === 'view' ? { ...styles.tab, ...styles.activeTab } : styles.tab}
            onClick={() => setActiveTab('view')}
          >
            View All Shlokas
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'add' && (
            <motion.div
              key="add"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={styles.card}
            >
              {success && <div style={styles.success}>{success}</div>}
              {error && <div style={styles.error}>{error}</div>}

              <div style={styles.formGrid}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Source *</label>
                  <select
                    style={styles.select}
                    value={form.source}
                    onChange={e => setForm({ ...form, source: e.target.value })}
                  >
                    <option value="">Select Itihasa</option>
                    <option value="Bhagavad Gita">Bhagavad Gita</option>
                    <option value="Mahabharata">Mahabharata</option>
                    <option value="Ramayana">Ramayana</option>
                    <option value="Vishnu Puran">Vishnu Puran</option>
                    <option value="Shrimad Bhagavatam">Shrimad Bhagavatam</option>
                    <option value="Upanishads">Upanishads</option>
                    <option value="Rigveda">Rigveda</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Chapter / Section</label>
                  <input
                    style={styles.input}
                    placeholder="e.g. Chapter 2, Verse 47"
                    value={form.chapter}
                    onChange={e => setForm({ ...form, chapter: e.target.value })}
                  />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Shloka (Sanskrit) *</label>
                <textarea
                  style={{ ...styles.input, ...styles.textarea }}
                  placeholder="Enter the shloka in Sanskrit or original language..."
                  value={form.shloka}
                  onChange={e => setForm({ ...form, shloka: e.target.value })}
                  rows={3}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Meaning *</label>
                <textarea
                  style={{ ...styles.input, ...styles.textarea }}
                  placeholder="Enter the full meaning and explanation..."
                  value={form.meaning}
                  onChange={e => setForm({ ...form, meaning: e.target.value })}
                  rows={3}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Situation (when to use this)</label>
                <textarea
                  style={{ ...styles.input, ...styles.textarea }}
                  placeholder="e.g. When someone is facing grief, loss of a loved one, feeling hopeless..."
                  value={form.situation}
                  onChange={e => setForm({ ...form, situation: e.target.value })}
                  rows={2}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Tags (comma separated)</label>
                <input
                  style={styles.input}
                  placeholder="e.g. grief, duty, karma, stress, family"
                  value={form.tags}
                  onChange={e => setForm({ ...form, tags: e.target.value })}
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={loading ? { ...styles.btn, opacity: 0.7 } : styles.btn}
                onClick={handleAdd}
                disabled={loading}
              >
                {loading ? 'Adding to Memory...' : '+ Teach ASHOKA this Shloka'}
              </motion.button>
            </motion.div>
          )}

          {activeTab === 'view' && (
            <motion.div
              key="view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {shlokas.length === 0 ? (
                <div style={styles.empty}>
                  No shlokas added yet. Start teaching ASHOKA.
                </div>
              ) : (
                shlokas.map((s, i) => (
                  <motion.div
                    key={s._id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    style={styles.shlokaCard}
                  >
                    <div style={styles.shlokaHeader}>
                      <div>
                        <span style={styles.sourceTag}>{s.source}</span>
                        {s.chapter && <span style={styles.chapter}>{s.chapter}</span>}
                      </div>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => handleDelete(s._id)}
                      >
                        Remove
                      </button>
                    </div>
                    <p style={styles.shlokaText}>{s.shloka}</p>
                    <p style={styles.meaningText}>{s.meaning}</p>
                    {s.situation && (
                      <p style={styles.situationText}>📍 {s.situation}</p>
                    )}
                    {s.tags?.length > 0 && (
                      <div style={styles.tagRow}>
                        {s.tags.map((tag, j) => (
                          <span key={j} style={styles.tag}>{tag}</span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    position: 'relative',
  },
  bg: {
    position: 'fixed',
    inset: 0,
    background: 'radial-gradient(ellipse at 50% 0%, #2a1000 0%, #0a0705 70%)',
    zIndex: 0,
  },
  header: {
    position: 'fixed',
    top: 0, left: 0, right: 0,
    zIndex: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 28px',
    background: 'rgba(10,7,5,0.9)',
    borderBottom: '1px solid rgba(218,165,32,0.15)',
    backdropFilter: 'blur(12px)',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  om: {
    fontSize: '24px',
    filter: 'drop-shadow(0 0 8px rgba(218,165,32,0.7))',
  },
  title: {
    fontSize: '22px',
    letterSpacing: '6px',
  },
  adminTag: {
    padding: '3px 10px',
    background: 'rgba(218,165,32,0.15)',
    border: '1px solid rgba(218,165,32,0.4)',
    borderRadius: '20px',
    color: '#DAA520',
    fontSize: '11px',
    letterSpacing: '1px',
  },
  headerRight: {
    display: 'flex',
    gap: '10px',
  },
  chatBtn: {
    padding: '6px 14px',
    background: 'rgba(218,165,32,0.1)',
    border: '1px solid rgba(218,165,32,0.3)',
    borderRadius: '8px',
    color: '#DAA520',
    fontSize: '13px',
    cursor: 'pointer',
  },
  logoutBtn: {
    padding: '6px 14px',
    background: 'rgba(255,100,100,0.1)',
    border: '1px solid rgba(255,100,100,0.3)',
    borderRadius: '8px',
    color: '#ff8080',
    fontSize: '13px',
    cursor: 'pointer',
  },
  content: {
    maxWidth: '820px',
    margin: '0 auto',
    padding: '100px 20px 60px',
    position: 'relative',
    zIndex: 1,
  },
  pageTitle: {
    marginBottom: '28px',
  },
  pageTitleText: {
    fontFamily: 'Cinzel, serif',
    fontSize: '28px',
    color: '#DAA520',
    marginBottom: '6px',
  },
  pageTitleSub: {
    color: '#7a6040',
    fontSize: '14px',
  },
  tabs: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
  },
  tab: {
    padding: '10px 24px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(218,165,32,0.15)',
    borderRadius: '10px',
    color: '#7a6040',
    fontSize: '14px',
    cursor: 'pointer',
  },
  activeTab: {
    background: 'rgba(218,165,32,0.12)',
    border: '1px solid rgba(218,165,32,0.4)',
    color: '#DAA520',
  },
  card: {
    background: 'rgba(20,10,3,0.7)',
    border: '1px solid rgba(218,165,32,0.15)',
    borderRadius: '16px',
    padding: '32px',
  },
  success: {
    background: 'rgba(107,203,119,0.1)',
    border: '1px solid rgba(107,203,119,0.3)',
    borderRadius: '8px',
    color: '#6bcb77',
    padding: '12px 16px',
    marginBottom: '20px',
    fontSize: '14px',
  },
  error: {
    background: 'rgba(255,107,107,0.1)',
    border: '1px solid rgba(255,107,107,0.3)',
    borderRadius: '8px',
    color: '#ff6b6b',
    padding: '12px 16px',
    marginBottom: '20px',
    fontSize: '14px',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    marginBottom: '16px',
  },
  formGroup: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    fontSize: '12px',
    color: '#a0845c',
    marginBottom: '8px',
    letterSpacing: '1px',
    textTransform: 'uppercase',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(218,165,32,0.2)',
    borderRadius: '10px',
    color: '#f0e6d3',
    fontSize: '14px',
    outline: 'none',
    fontFamily: 'Inter, sans-serif',
  },
  textarea: {
    resize: 'vertical',
    lineHeight: '1.6',
  },
  select: {
    width: '100%',
    padding: '12px 16px',
    background: 'rgba(10,7,5,0.9)',
    border: '1px solid rgba(218,165,32,0.2)',
    borderRadius: '10px',
    color: '#f0e6d3',
    fontSize: '14px',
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
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    letterSpacing: '1px',
  },
  empty: {
    textAlign: 'center',
    color: '#4a3820',
    padding: '60px 0',
    fontSize: '15px',
  },
  shlokaCard: {
    background: 'rgba(20,10,3,0.7)',
    border: '1px solid rgba(218,165,32,0.15)',
    borderRadius: '14px',
    padding: '24px',
    marginBottom: '16px',
  },
  shlokaHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '14px',
  },
  sourceTag: {
    padding: '4px 12px',
    background: 'rgba(218,165,32,0.15)',
    border: '1px solid rgba(218,165,32,0.3)',
    borderRadius: '20px',
    color: '#DAA520',
    fontSize: '12px',
    marginRight: '8px',
  },
  chapter: {
    fontSize: '12px',
    color: '#7a6040',
  },
  deleteBtn: {
    padding: '5px 12px',
    background: 'rgba(255,100,100,0.08)',
    border: '1px solid rgba(255,100,100,0.25)',
    borderRadius: '8px',
    color: '#ff8080',
    fontSize: '12px',
    cursor: 'pointer',
  },
  shlokaText: {
    fontSize: '15px',
    color: '#DAA520',
    marginBottom: '10px',
    lineHeight: '1.7',
    fontStyle: 'italic',
  },
  meaningText: {
    fontSize: '14px',
    color: '#c8b89a',
    lineHeight: '1.7',
    marginBottom: '10px',
  },
  situationText: {
    fontSize: '13px',
    color: '#7a6040',
    marginBottom: '10px',
  },
  tagRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },
  tag: {
    padding: '3px 10px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(218,165,32,0.15)',
    borderRadius: '20px',
    color: '#7a6040',
    fontSize: '11px',
  },
};