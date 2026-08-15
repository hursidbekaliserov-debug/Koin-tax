import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { ChevronDown, Info, Search, ExternalLink } from "lucide-react";
import "./styles.css";

const mockHoldings = [
  { id: 1, coin: "WBTC", coinName: "Wrapped Bitcoin", logo: "₿", totalHoldings: 2182.81, averageBuyPrice: 92.98, currentPrice: 104.39, stcg: { gain: 25.31, balance: 2182.81 }, ltcg: { gain: 0, balance: 0 } },
  { id: 2, coin: "BTC", coinName: "Bitcoin", logo: "₿", totalHoldings: 1184.12, averageBuyPrice: 93.02, currentPrice: 104.25, stcg: { gain: 13.24, balance: 1184.12 }, ltcg: { gain: 0, balance: 0 } },
  { id: 3, coin: "ETH", coinName: "Ethereum", logo: "Ξ", totalHoldings: 8.5, averageBuyPrice: 3200, currentPrice: 3700, stcg: { gain: 500, balance: 8.5 }, ltcg: { gain: -1000, balance: 8.5 } },
  { id: 4, coin: "SOL", coinName: "Solana", logo: "S", totalHoldings: 42, averageBuyPrice: 182, currentPrice: 156, stcg: { gain: -1092, balance: 42 }, ltcg: { gain: 0, balance: 0 } },
  { id: 5, coin: "USDC", coinName: "USD Coin", logo: "$", totalHoldings: 2500, averageBuyPrice: 1, currentPrice: 1, stcg: { gain: 0, balance: 2500 }, ltcg: { gain: 0, balance: 0 } },
  { id: 6, coin: "ADA", coinName: "Cardano", logo: "A", totalHoldings: 1800, averageBuyPrice: 0.58, currentPrice: 0.42, stcg: { gain: -288, balance: 1800 }, ltcg: { gain: 0, balance: 0 } }
];

const initialCapitalGains = {
  stcg: { profits: 100, losses: 500 },
  ltcg: { profits: 1200, losses: 100 }
};

function formatMoney(value) {
  const sign = value < 0 ? "-$" : "$";
  return sign + Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function Card({ title, blue, data }) {
  const netShort = data.stcg.profits - data.stcg.losses;
  const netLong = data.ltcg.profits - data.ltcg.losses;
  const realised = netShort + netLong;

  return (
    <section className={`gain-card ${blue ? "after-card" : "pre-card"}`}>
      <div className="card-title">{title}</div>
      <div className="period-head">
        <span></span><span>Short-term</span><span>Long-term</span>
      </div>
      <div className="metric"><span>Profits</span><b>{formatMoney(data.stcg.profits)}</b><b>{formatMoney(data.ltcg.profits)}</b></div>
      <div className="metric"><span>Losses</span><b>{formatMoney(data.stcg.losses)}</b><b>{formatMoney(data.ltcg.losses)}</b></div>
      <div className="metric"><span>Net Capital Gains</span><b>{formatMoney(netShort)}</b><b>{formatMoney(netLong)}</b></div>
      <div className="realised"><span>{blue ? "Effective Capital Gains" : "Realised Capital Gains"}:</span><strong>{formatMoney(realised)}</strong></div>
    </section>
  );
}

export default function App() {
  const [holdings, setHoldings] = useState([]);
  const [capitalGains, setCapitalGains] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [notesOpen, setNotesOpen] = useState(false);

  useEffect(() => {
    // Mock API calls: both are intentionally asynchronous.
    Promise.all([
      new Promise(resolve => setTimeout(() => resolve(mockHoldings), 350)),
      new Promise(resolve => setTimeout(() => resolve(initialCapitalGains), 450))
    ]).then(([h, c]) => {
      setHoldings(h);
      setCapitalGains(c);
      setLoading(false);
    });
  }, []);

  const afterData = useMemo(() => {
    if (!capitalGains) return null;
    const next = {
      stcg: { profits: capitalGains.stcg.profits, losses: capitalGains.stcg.losses },
      ltcg: { profits: capitalGains.ltcg.profits, losses: capitalGains.ltcg.losses }
    };

    selected.forEach(id => {
      const item = holdings.find(h => h.id === id);
      if (!item) return;
      if (item.stcg.gain >= 0) next.stcg.profits += item.stcg.gain;
      else next.stcg.losses += Math.abs(item.stcg.gain);
      if (item.ltcg.gain >= 0) next.ltcg.profits += item.ltcg.gain;
      else next.ltcg.losses += Math.abs(item.ltcg.gain);
    });
    return next;
  }, [capitalGains, holdings, selected]);

  const preRealised = capitalGains
    ? (capitalGains.stcg.profits - capitalGains.stcg.losses) + (capitalGains.ltcg.profits - capitalGains.ltcg.losses)
    : 0;
  const postRealised = afterData
    ? (afterData.stcg.profits - afterData.stcg.losses) + (afterData.ltcg.profits - afterData.ltcg.losses)
    : 0;
  const saving = preRealised > postRealised;

  const toggle = id => setSelected(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const allSelected = holdings.length > 0 && selected.size === holdings.length;
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(holdings.map(h => h.id)));

  if (loading) return <div className="loading">Loading tax optimisation data…</div>;

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">Tax Optimisation</div>
        <a href="#how-it-works">How it works?</a>
      </header>

      <div className="container">
        <button className="notes" onClick={() => setNotesOpen(v => !v)}>
          <span><Info size={16} /> Important Notes And Disclaimers</span>
          <ChevronDown size={17} className={notesOpen ? "rotate" : ""} />
        </button>
        {notesOpen && (
          <div className="notes-body">
            This is a frontend assessment using mock portfolio data. It is not tax or financial advice.
          </div>
        )}

        <div className="cards">
          <Card title="Pre Harvesting" data={capitalGains} />
          <Card title="After Harvesting" blue data={afterData} />
        </div>

        {saving && (
          <div className="saving">You're going to save {formatMoney(preRealised - postRealised)}</div>
        )}

        <section className="holdings">
          <div className="section-head">
            <h2>Holdings</h2>
            <button className="view-all"><Search size={15} /> View All</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th className="check"><input type="checkbox" checked={allSelected} onChange={toggleAll} /></th>
                  <th>Asset</th>
                  <th>Holdings<br/>Avg Buy Price</th>
                  <th>Current Price</th>
                  <th>Short-Term Gain</th>
                  <th>Long-Term Gain</th>
                  <th>Amount to Sell</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map(item => {
                  const checked = selected.has(item.id);
                  return (
                    <tr key={item.id} className={checked ? "selected-row" : ""}>
                      <td className="check"><input type="checkbox" checked={checked} onChange={() => toggle(item.id)} /></td>
                      <td>
                        <div className="asset"><span className="coin-logo">{item.logo}</span><span><b>{item.coin}</b><small>{item.coinName}</small></span></div>
                      </td>
                      <td>{item.totalHoldings.toLocaleString()} {item.coin}<small>${item.averageBuyPrice.toLocaleString()}</small></td>
                      <td>${item.currentPrice.toLocaleString()}</td>
                      <td className={item.stcg.gain >= 0 ? "positive" : "negative"}>{formatMoney(item.stcg.gain)}<small>{item.stcg.balance} {item.coin}</small></td>
                      <td className={item.ltcg.gain >= 0 ? "positive" : "negative"}>{formatMoney(item.ltcg.gain)}<small>{item.ltcg.balance} {item.coin}</small></td>
                      <td>{checked ? item.totalHoldings.toLocaleString() : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <footer>
          <span>Built with React • Mock API • Responsive UI</span>
          <a href="#how-it-works">Assignment details <ExternalLink size={14}/></a>
        </footer>
      </div>
    </main>
  );
}
