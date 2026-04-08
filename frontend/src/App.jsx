import React, { useState, useContext } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home } from './pages/Home';
import { Predict } from './pages/Predict';
import { Result } from './pages/Result';
import ToolsPage from './pages/ToolsPage';
import { Activity, Sparkles, MessageCircle, Menu, X, Zap } from 'lucide-react';
import ChatDrawer from './components/ChatDrawer';
import { PredictContext } from './context/PredictContext';

const PLATFORMS = ['YouTube', 'TikTok', 'Instagram', 'Twitter', 'LinkedIn'];

function App() {
  const [chatOpen, setChatOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { predictionData, formData } = useContext(PredictContext);
  const location = useLocation();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-void)', position: 'relative' }}>
      
      {/* ========== TOP NAV ========== */}
      <nav
        className="nav-glow"
        style={{
          position: 'fixed',
          top: 0,
          width: '100%',
          zIndex: 500,
          height: '64px',
        }}
      >
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '0 24px',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          {/* Logo */}
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #a855f7, #ec4899)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--glow-purple)',
            }}>
              <Zap size={20} color="white" fill="white" />
            </div>
            <span style={{
              fontFamily: "'Orbitron', sans-serif",
              fontWeight: 800,
              fontSize: '1.1rem',
              background: 'linear-gradient(135deg, #a855f7, #ec4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>VIRAL</span>
            <span style={{ color: '#475569', fontWeight: 800, fontSize: '1.1rem', fontFamily: 'Orbitron' }}>
              PREDICTOR
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {[
              { to: '/', label: 'Home' },
              { to: '/predict', label: 'Predict' },
              { to: '/tools', label: '🔧 Tools' },
              { to: '/result', label: 'Results', disabled: !predictionData },
            ].map(link => (
              !link.disabled && (
                <Link
                  key={link.to}
                  to={link.to}
                  style={{
                    textDecoration: 'none',
                    padding: '7px 14px',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: location.pathname === link.to ? '#a855f7' : '#64748b',
                    background: location.pathname === link.to ? 'rgba(168, 85, 247, 0.1)' : 'transparent',
                    border: location.pathname === link.to ? '1px solid rgba(168, 85, 247, 0.2)' : '1px solid transparent',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { if (location.pathname !== link.to) e.currentTarget.style.color = '#94a3b8'; }}
                  onMouseLeave={e => { if (location.pathname !== link.to) e.currentTarget.style.color = '#64748b'; }}
                >
                  {link.label}
                </Link>
              )
            ))}
          </div>

          {/* Right side: Chat + Predict CTA */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* AI Chat button */}
            <button
              onClick={() => setChatOpen(true)}
              id="open-chat-btn"
              style={{
                background: 'rgba(168, 85, 247, 0.1)',
                border: '1px solid rgba(168, 85, 247, 0.25)',
                borderRadius: '10px',
                padding: '8px 14px',
                color: '#a855f7',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.8rem',
                fontWeight: 600,
                transition: 'all 0.3s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(168,85,247,0.2)'; e.currentTarget.style.boxShadow = 'var(--glow-purple)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(168,85,247,0.1)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <MessageCircle size={16} />
              AI Coach
            </button>

            <Link to="/predict" style={{ textDecoration: 'none' }}>
              <button
                id="nav-predict-btn"
                style={{
                  background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '8px 18px',
                  color: 'white',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.3s',
                  boxShadow: 'var(--glow-purple)',
                }}
              >
                <Sparkles size={15} />
                Predict
              </button>
            </Link>
          </div>
        </div>
      </nav>

      {/* ========== MAIN CONTENT ========== */}
      <main style={{ flex: 1, paddingTop: '64px' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/predict" element={<Predict />} />
          <Route path="/result" element={<Result />} />
          <Route path="/tools" element={<ToolsPage />} />
        </Routes>
      </main>

      {/* ========== FOOTER ========== */}
      <footer style={{
        borderTop: '1px solid rgba(168, 85, 247, 0.1)',
        background: 'rgba(6, 11, 23, 0.8)',
        backdropFilter: 'blur(20px)',
        padding: '24px',
        textAlign: 'center',
        fontSize: '0.8rem',
        color: '#334155',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '6px' }}>
          <Zap size={14} color="#a855f7" fill="#a855f7" />
          <span style={{ color: '#475569' }}>Viral Predictor</span>
          <span>·</span>
          <span>Built with FastAPI, XGBoost, and Claude</span>
        </div>
        <p>Add your API keys in <code style={{ color: '#a855f7', background: 'rgba(168,85,247,0.1)', padding: '2px 6px', borderRadius: '4px' }}>.env</code> to enable all AI features</p>
      </footer>

      {/* ========== CHAT DRAWER ========== */}
      <ChatDrawer
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        predictionData={predictionData}
        formData={formData}
      />
    </div>
  );
}

export default App;
