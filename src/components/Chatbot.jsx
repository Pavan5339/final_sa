import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { sendMessageToGrok, SYSTEM_INSTRUCTION } from '../utils/grok';
import { useMonitoring } from '../context/MonitoringContext';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, role: 'assistant', text: "Hi there! 👋 I'm your Active Pulse AI Assistant. Need a quick stretch routine, posture tips, or advice on taking effective breaks?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const messagesEndRef = useRef(null);
  const { postureScore, currentPosture, sedentarySeconds } = useMonitoring();

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Listen for global open events (e.g. from Insights page)
  useEffect(() => {
    const handleOpenChatbot = (e) => {
      setIsOpen(true);
      if (e.detail) {
        setInput(e.detail);
      }
    };

    window.addEventListener('open-chatbot', handleOpenChatbot);
    return () => window.removeEventListener('open-chatbot', handleOpenChatbot);
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');
    setError('');
    
    // Add user message to UI immediately
    const newMsgId = Date.now();
    const newMessages = [...messages, { id: newMsgId, role: 'user', text: userText }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // Add silent context if asking about posture
      let promptToSend = userText;
      const lowerInput = userText.toLowerCase();
      if (lowerInput.includes('my posture') || lowerInput.includes('how am i sitting') || lowerInput.includes('sitting')) {
        promptToSend = `[Context: The user's current posture score is ${postureScore}/100. Their posture state is "${currentPosture}". They have been sitting continuously for ${Math.floor(sedentarySeconds / 60)} minutes.]\nUser says: ${userText}`;
      }

      // Build message array for Grok
      const apiMessages = [
        { role: 'system', content: SYSTEM_INSTRUCTION },
        ...newMessages.map(msg => ({
          role: msg.role,
          content: msg.role === 'user' && msg.id === newMsgId ? promptToSend : msg.text
        }))
      ];

      const aiText = await sendMessageToGrok(apiMessages);
      
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', text: aiText }]);
    } catch (err) {
      console.error("Chat error:", err);
      if (err.message.includes('API key') || err.message.includes('401')) {
        setError("I need an xAI API key to chat! Please add VITE_XAI_API_KEY to your .env file.");
      } else {
        setError("Sorry, I had trouble connecting to the AI brain. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Quick action buttons
  const quickActions = [
    "Give me a 2-min desk stretch",
    "How is my posture right now?",
    "Why do my shoulders hurt?",
  ];

  return (
    <div style={{ position: 'fixed', bottom: '24px', left: '24px', zIndex: 9999, fontFamily: 'Inter, sans-serif' }}>
      
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #4f46e5, #6366f1)',
            color: 'white',
            border: 'none',
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.2s',
          }}
          onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          <Sparkles size={24} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div style={{
          width: '350px',
          height: '500px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          border: '1px solid #e2e8f0',
          animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}>
          {/* Header */}
          <div style={{
            padding: '16px',
            background: 'linear-gradient(135deg, #4f46e5, #6366f1)',
            color: 'white',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bot size={20} />
              <div style={{ fontWeight: 600, fontSize: '1rem' }}>Active Pulse AI</div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.8)', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages Area */}
          <div style={{ flex: 1, padding: '16px', overflowY: 'auto', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {messages.map(msg => (
              <div key={msg.id} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                {msg.role === 'assistant' && (
                  <div style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: '#e0e7ff', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                    <Sparkles size={14} />
                  </div>
                )}
                <div style={{
                  padding: '10px 14px',
                  borderRadius: '12px',
                  backgroundColor: msg.role === 'user' ? '#4f46e5' : '#ffffff',
                  color: msg.role === 'user' ? '#ffffff' : '#0f172a',
                  border: msg.role === 'assistant' ? '1px solid #e2e8f0' : 'none',
                  fontSize: '0.85rem',
                  lineHeight: 1.5,
                  borderTopRightRadius: msg.role === 'user' ? 4 : 12,
                  borderTopLeftRadius: msg.role === 'assistant' ? 4 : 12,
                }}>
                  {/* Super basic markdown bolding support */}
                  {msg.text.split('**').map((part, i) => i % 2 === 1 ? <strong key={i}>{part}</strong> : part)}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', maxWidth: '85%' }}>
                 <div style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: '#e0e7ff', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Loader2 size={14} className="spinning" />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Thinking...</div>
              </div>
            )}
            
            {error && (
              <div style={{ padding: '10px', backgroundColor: '#fee2e2', color: '#ef4444', borderRadius: '8px', fontSize: '0.8rem', border: '1px solid #fecaca' }}>
                {error}
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions (only show if no user messages yet) */}
          {messages.length === 1 && !isLoading && (
             <div style={{ padding: '0 16px 12px', backgroundColor: '#f8fafc', display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px' }}>
                {quickActions.map((action, i) => (
                  <button 
                    key={i}
                    onClick={() => { setInput(action); }}
                    style={{ whiteSpace: 'nowrap', padding: '6px 12px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', fontSize: '0.75rem', color: '#4f46e5', cursor: 'pointer' }}
                  >
                    {action}
                  </button>
                ))}
             </div>
          )}

          {/* Input Area */}
          <form onSubmit={handleSend} style={{ padding: '16px', borderTop: '1px solid #e2e8f0', backgroundColor: '#ffffff', display: 'flex', gap: '8px' }}>
            <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about wellness or posture..."
              disabled={isLoading}
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: '20px',
                border: '1px solid #e2e8f0',
                backgroundColor: '#f8fafc',
                outline: 'none',
                fontSize: '0.85rem',
                fontFamily: 'Inter',
              }}
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isLoading}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                backgroundColor: input.trim() && !isLoading ? '#4f46e5' : '#cbd5e1',
                color: 'white',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.2s'
              }}
            >
              <Send size={16} style={{ marginLeft: 2 }} />
            </button>
          </form>
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
};

export default Chatbot;
