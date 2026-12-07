// frontend/src/dashboard/shop/ShopFinance.jsx
import { useState, useEffect, useCallback } from 'react';
import expenseService from '../../services/expenseService';
import reportService from '../../services/reportService';
import Button from '../../components/common/Button';
import './ShopFinance.css';

const CATEGORIES = ['rent', 'salaries', 'utilities', 'inventory_purchase', 'marketing', 'transport', 'maintenance', 'other'];
const fmt = (d) => d.toISOString().slice(0, 10);

const ShopFinance = () => {
  const [range, setRange] = useState(() => {
    const to = new Date();
    const from = new Date(Date.now() - 30 * 86400000);
    return { from: fmt(from), to: fmt(to) };
  });
  const [draft, setDraft] = useState(range);
  const [report, setReport] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', category: 'rent', amount: '', date: fmt(new Date()), notes: '' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [rep, exp] = await Promise.all([
        reportService.summary(range),
        expenseService.list(range),
      ]);
      setReport(rep.data);
      setExpenses(exp.data.expenses);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { load(); }, [load]);

  const addExpense = async (e) => {
    e.preventDefault();
    try {
      await expenseService.create({ ...form, amount: Number(form.amount) });
      setForm({ title: '', category: 'rent', amount: '', date: fmt(new Date()), notes: '' });
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record expense');
    }
  };

  const removeExpense = async (id) => {
    if (!window.confirm('Delete this expense record?')) return;
    try {
      await expenseService.remove(id);
      load();
    } catch (err) {
      alert('Failed to delete expense');
    }
  };

  const s = report?.summary;
  const daily = report?.dailySales || [];
  const maxDaily = Math.max(...daily.map((d) => d.total), 1);

  return (
    <div className="finance-container">
      <div className="finance-header">
        <h2>Business Finance & Reports</h2>
        <div className="range-picker">
          <input type="date" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
          <span>→</span>
          <input type="date" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
          <Button size="sm" variant="primary" onClick={() => setRange(draft)}>Apply</Button>
        </div>
      </div>

      {loading || !s ? (
        <p>Loading reports...</p>
      ) : (
        <>
          <div className="finance-cards">
            <div className="fin-card">
              <span>Gross Sales</span>
              <strong>ETB {s.grossSales}</strong>
              <small>{s.committedCount} committed orders</small>
            </div>
            <div className="fin-card">
              <span>Revenue (delivered)</span>
              <strong>ETB {s.revenue}</strong>
              <small>{s.deliveredCount} delivered orders</small>
            </div>
            <div className="fin-card">
              <span>Expenses</span>
              <strong>ETB {s.expenses}</strong>
              <small>{expenses.length} records in range</small>
            </div>
            <div className={`fin-card ${s.profit >= 0 ? 'profit' : 'loss'}`}>
              <span>Profit Estimate</span>
              <strong>ETB {s.profit}</strong>
              <small>Revenue − Expenses</small>
            </div>
          </div>

          <div className="finance-grid">
            <section className="fin-section">
              <h3>Daily Sales (delivered)</h3>
              {daily.length === 0 ? (
                <p className="text-muted">No delivered sales in this range yet.</p>
              ) : (
                <div className="bars">
                  {daily.map((d) => (
                    <div key={d._id} className="bar-col" title={`${d._id}: ETB ${d.total}`}>
                      <div className="bar" style={{ height: `${Math.max(4, (d.total / maxDaily) * 100)}%` }}></div>
                      <small>{d._id.slice(5)}</small>
                    </div>
                  ))}
                </div>
              )}

              <h3 className="mt-head">Top Products</h3>
              {report.topProducts.length === 0 ? (
                <p className="text-muted">No delivered product sales yet.</p>
              ) : (
                <ul className="top-list">
                  {report.topProducts.map((p) => (
                    <li key={p._id}>
                      <span>{p.name}</span>
                      <span>{p.totalSold} sold · ETB {p.revenue}</span>
                    </li>
                  ))}
                </ul>
              )}

              <h3 className="mt-head">Low Stock Alerts</h3>
              {report.lowStock.length === 0 ? (
                <p className="text-muted">All products are sufficiently stocked.</p>
              ) : (
                <ul className="top-list low">
                  {report.lowStock.map((p) => (
                    <li key={p._id}>
                      <span>{p.name}</span>
                      <span>{p.stock} left</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="fin-section">
              <h3>Record an Expense</h3>
              <form onSubmit={addExpense} className="expense-form">
                <input
                  placeholder="Title (e.g., December rent)"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c.replace('_', ' ')}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="0"
                  placeholder="Amount (ETB)"
                  required
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                <input
                  placeholder="Notes (optional)"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
                <Button type="submit" variant="primary" fullWidth>Save Expense</Button>
              </form>

              <h3 className="mt-head">Expenses in Range</h3>
              {expenses.length === 0 ? (
                <p className="text-muted">No expenses recorded in this range.</p>
              ) : (
                <table className="expense-table">
                  <thead>
                    <tr><th>Title</th><th>Category</th><th>Date</th><th>Amount</th><th></th></tr>
                  </thead>
                  <tbody>
                    {expenses.map((ex) => (
                      <tr key={ex._id}>
                        <td>{ex.title}</td>
                        <td>{ex.category.replace('_', ' ')}</td>
                        <td>{new Date(ex.date).toLocaleDateString()}</td>
                        <td>ETB {ex.amount}</td>
                        <td>
                          <button className="del-btn" onClick={() => removeExpense(ex._id)}>✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};

export default ShopFinance;