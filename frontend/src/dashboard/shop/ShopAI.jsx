// frontend/src/dashboard/shop/ShopAI.jsx
import { useState, useEffect, useRef } from 'react';
import aiService from '../../services/aiService';
import Button from '../../components/common/Button';
import './ShopAI.css';

const SUGGESTIONS = [
  'How are my sales this month?',
  'Which products sold the most?',
  'Which products should I restock?',
  'Summarize my expenses',
  'What is my profit?',
  'Which products are not selling?',
];

const ShopAI = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    aiService
      .overview()
      .then((d) => {
        const o = d.data.overview;
        setOverview(o);
        setMessages([
          {
            role: 'ai',
            summary: `Hello! I am your ABAY GEBEYA business assistant. In the last ${o.periodDays} days you recorded ${o.orders} orders (${o.delivered} delivered), revenue of ETB ${o.revenue}, expenses of ETB ${o.expenses}, and a profit estimate of ETB ${o.profit}. Ask me anything about your shop.`,
            facts: [],
            recommendations: o.lowStockCount
              ? [`${o.lowStockCount} product(s) are low on stock — ask me "Which products should I restock?"`]
              : [],
            disclaimer: "All figures come from your shop's recorded data.",
          },
        ]);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async (question) => {
    const q = question || input.trim();
    if (!q || loading) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setLoading(true);
    try {
      const d = await aiService.ask(q);
      setMessages((m) => [...m, { role: 'ai', ...d.data }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: 'ai', summary: err.response?.data?.message || 'Sorry, I could not analyze that right now.', facts: [], recommendations: [] },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-container">
      <div className="ai-header">
        <h2>AI Business Assistant</h2>
        <p className="text-muted">Answers are computed only from your shop's own recorded data.</p>
      </div>

      {overview && (
        <div className="ai-overview">
          <div className="ov-chip"><span>Revenue</span><strong>ETB {overview.revenue}</strong></div>
          <div className="ov-chip"><span>Profit</span><strong>ETB {overview.profit}</strong></div>
          <div className="ov-chip"><span>Orders</span><strong>{overview.orders}</strong></div>
          <div className="ov-chip"><span>Top product</span><strong>{overview.topProduct?.name || '—'}</strong></div>
        </div>
      )}

      <div className="ai-chat">
        {messages.map((m, i) =>
          m.role === 'user' ? (
            <div key={i} className="msg user">{m.text}</div>
          ) : (
            <div key={i} className="msg ai">
              <p className="ai-summary">{m.summary}</p>
              {m.facts?.length > 0 && (
                <div className="ai-facts">
                  {m.facts.map((f, j) => (
                    <div key={j} className="ai-fact">
                      <span>{f.label}</span>
                      <strong>{f.value}</strong>
                    </div>
                  ))}
                </div>
              )}
              {m.recommendations?.length > 0 && (
                <div className="ai-recs">
                  <small>Suggestions (not recorded data):</small>
                  <ul>
                    {m.recommendations.map((r, j) => (
                      <li key={j}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}
              {m.disclaimer && <em className="ai-disclaimer">{m.disclaimer}</em>}
            </div>
          )
        )}
        {loading && <div className="msg ai thinking">Analyzing your shop data...</div>}
        <div ref={endRef}></div>
      </div>

      <div className="ai-suggestions">
        {SUGGESTIONS.map((s) => (
          <button key={s} onClick={() => send(s)}>{s}</button>
        ))}
      </div>

      <form className="ai-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your sales, stock, expenses, profit..."
        />
        <Button type="submit" variant="primary" disabled={loading}>Ask</Button>
      </form>
    </div>
  );
};

export default ShopAI;