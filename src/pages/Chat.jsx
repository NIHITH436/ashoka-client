import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState(null);
  const [emotion, setEmotion] = useState('neutral');
  const bottomRef = useRef(null);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('ashokaUser') || '{}');
  const token = localStorage.getItem('ashokaToken');

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    setMessages([{
      role: 'assistant',
      content: `Namaste ${user.name} 🙏\n\nI am ASHOKA — your guide rooted in the wisdom of Sanatan Dharm.\n\nShare what troubles your heart, or ask me anything about our Itihasas. I am here.`,
    }]);
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post(
        'https://beautiful-learning-production-a8a6.up.railway.app/api/chat/message',
        { message: input, chatId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEmotion(res.data.emotion);
      setChatId(res.data.chatId);
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Forgive me, I am unable to respond at this moment. Please try again.'
      }]);
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const emotionColor = {
    sad: '#6b9fff',
    angry: '#ff6b6b',
    anxious: '#ffd93d',
    stressed: '#ff9f43',
    lonely: '#a29bfe',
    happy: '#6bcb77',
    neutral: '#DAA520',
  };

  return (
    <div style={styles.container}>
      <div style={styles.bg} />

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.om}>ॐ</span>
          <h1 className="ashoka-title" style={styles.title}>ASHOKA</h1>
        </div>
        <div style={styles.headerRight}>
          {emotion !== 'neutral' && (
            <div style={{ ...styles.emotionBadge, borderColor: emotionColor[emotion] }}>
              <span style={{ color: emotionColor[emotion], fontSize: '12px' }}>
                {emotion}
              </span>
            </div>
          )}
          <span style={styles.userName}>{user.name}</span>
          {user.role === 'admin' && (
            <button style={styles.adminBtn} onClick={() => navigate('/admin')}>
              Admin
            </button>
          )}
          <button style={styles.logoutBtn} onClick={logout}>Logout</button>
        </div>
      </div>

      {/* Messages */}
      <div style={styles.messagesContainer}>
        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              style={msg.role === 'user' ? styles.userMsgWrapper : styles.asMsgWrapper}
            >
              {msg.role === 'assistant' && (
                <div style={styles.ashokaAvatar}>ॐ</div>
              )}
              <div style={msg.role === 'user' ? styles.userMsg : styles.asMsg}>
                {msg.content.split('\n').map((line, j) => (
                  <span key={j}>{line}<br /></span>
                ))}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={styles.asMsgWrapper}
          >
            <div style={styles.ashokaAvatar}>ॐ</div>
            <div style={styles.asMsg}>
              <div style={styles.typingDots}>
                <span /><span /><span />
              </div>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={styles.inputArea}>
        <div style={styles.inputWrapper}>
          <textarea
            style={styles.input}
            placeholder="Share what is in your heart..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={styles.sendBtn}
            onClick={sendMessage}
            disabled={loading}
          >
            🪷
          </motion.button>
        </div>
        <p style={styles.hint}>Press Enter to send • Shift+Enter for new line</p>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
        .typing-dots span {
          display: inline-block;
          width: 6px;
          height: 6px;
          background: #DAA520;
          border-radius: 50%;
          margin: 0 2px;
          animation: bounce 1.2s infinite;
        }
        .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
        .typing-dots span:nth-child(3) { animation-delay: 0.4s; }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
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
    top: 0,
    left: 0,
    right: 0,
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
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  emotionBadge: {
    padding: '4px 10px',
    borderRadius: '20px',
    border: '1px solid',
    background: 'rgba(255,255,255,0.03)',
  },
  userName: {
    fontSize: '13px',
    color: '#a0845c',
  },
  adminBtn: {
    padding: '6px 14px',
    background: 'rgba(218,165,32,0.15)',
    border: '1px solid rgba(218,165,32,0.4)',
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
  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '100px 20px 140px',
    maxWidth: '780px',
    width: '100%',
    margin: '0 auto',
    position: 'relative',
    zIndex: 1,
  },
  userMsgWrapper: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginBottom: '18px',
  },
  asMsgWrapper: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    marginBottom: '18px',
  },
  ashokaAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'rgba(218,165,32,0.1)',
    border: '1px solid rgba(218,165,32,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    flexShrink: 0,
    filter: 'drop-shadow(0 0 6px rgba(218,165,32,0.4))',
  },
  userMsg: {
    maxWidth: '70%',
    padding: '14px 18px',
    background: 'linear-gradient(135deg, rgba(139,69,19,0.4), rgba(218,165,32,0.2))',
    border: '1px solid rgba(218,165,32,0.25)',
    borderRadius: '18px 18px 4px 18px',
    fontSize: '15px',
    lineHeight: '1.6',
    color: '#f0e6d3',
  },
  asMsg: {
    maxWidth: '75%',
    padding: '14px 18px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(218,165,32,0.12)',
    borderRadius: '4px 18px 18px 18px',
    fontSize: '15px',
    lineHeight: '1.8',
    color: '#e8d5b7',
  },
  typingDots: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 0',
  },
  inputArea: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    padding: '16px 20px 24px',
    background: 'rgba(10,7,5,0.95)',
    borderTop: '1px solid rgba(218,165,32,0.1)',
    backdropFilter: 'blur(12px)',
  },
  inputWrapper: {
    maxWidth: '780px',
    margin: '0 auto',
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    padding: '14px 18px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(218,165,32,0.25)',
    borderRadius: '14px',
    color: '#f0e6d3',
    fontSize: '15px',
    outline: 'none',
    resize: 'none',
    fontFamily: 'Inter, sans-serif',
    lineHeight: '1.5',
  },
  sendBtn: {
    width: '48px',
    height: '48px',
    borderRadius: '14px',
    background: 'linear-gradient(135deg, #8B4513, #DAA520)',
    border: 'none',
    fontSize: '22px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    textAlign: 'center',
    fontSize: '11px',
    color: '#4a3820',
    marginTop: '8px',
  },
};