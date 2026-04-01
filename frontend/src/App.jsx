import React, { useState } from 'react'

const EMOJIS = { stone: '🪨', paper: '📄', scissors: '✂️' }
const CHOICES = ['stone', 'paper', 'scissors']

const resultColor = { win: '#39ff14', lose: '#ff2d55', draw: '#ffd700' }
const resultLabel = { win: '⚡ YOU WIN', lose: '💀 YOU LOSE', draw: '🔥 DRAW' }

export default function App() {
  const [playerScore, setPlayerScore] = useState(0)
  const [aiScore, setAiScore] = useState(0)
  const [round, setRound] = useState(null)
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const [animKey, setAnimKey] = useState(0)

  async function play(choice) {
    setLoading(true)
    try {
      const res = await fetch('/play', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player: choice }),
      })
      const data = await res.json()
      setRound(data)
      setAnimKey(k => k + 1)
      if (data.result === 'win') setPlayerScore(s => s + 1)
      if (data.result === 'lose') setAiScore(s => s + 1)
      setHistory(h => [data, ...h].slice(0, 5))
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setPlayerScore(0); setAiScore(0)
    setRound(null); setHistory([])
  }

  return (
    <div style={styles.root}>
      {/* Header */}
      <h1 style={styles.title}>🎮 Stone · Paper · Scissors</h1>
      <p style={styles.sub}>You vs Demon AI</p>

      {/* Scoreboard */}
      <div style={styles.scoreboard}>
        <div style={styles.scoreBox}>
          <span style={styles.scoreLabel}>YOU</span>
          <span style={styles.scoreNum}>{playerScore}</span>
        </div>
        <span style={styles.vs}>VS</span>
        <div style={styles.scoreBox}>
          <span style={styles.scoreNum}>{aiScore}</span>
          <span style={styles.scoreLabel}>AI</span>
        </div>
      </div>

      {/* Battle area */}
      {round && (
        <div key={animKey} style={styles.battle}>
          <div style={styles.combatant}>
            <div style={styles.emojiLarge}>{EMOJIS[round.player]}</div>
            <div style={styles.combatantLabel}>You</div>
          </div>
          <div style={{ ...styles.resultBadge, color: resultColor[round.result] }}>
            {resultLabel[round.result]}
          </div>
          <div style={styles.combatant}>
            <div style={styles.emojiLarge}>{EMOJIS[round.ai]}</div>
            <div style={styles.combatantLabel}>AI</div>
          </div>
        </div>
      )}

      {/* Choices */}
      <div style={styles.choices}>
        {CHOICES.map(c => (
          <button
            key={c}
            onClick={() => play(c)}
            disabled={loading}
            style={styles.choiceBtn}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            <span style={{ fontSize: 48 }}>{EMOJIS[c]}</span>
            <span style={styles.choiceLabel}>{c.toUpperCase()}</span>
          </button>
        ))}
      </div>

      {loading && <div style={styles.loading}>⚡ Demon is thinking...</div>}

      {/* History */}
      {history.length > 0 && (
        <div style={styles.history}>
          <div style={styles.historyTitle}>Last 5 Rounds</div>
          {history.map((h, i) => (
            <div key={i} style={{ ...styles.historyRow, color: resultColor[h.result] }}>
              {EMOJIS[h.player]} vs {EMOJIS[h.ai]} — {resultLabel[h.result]}
            </div>
          ))}
        </div>
      )}

      <button onClick={reset} style={styles.resetBtn}>🔄 Reset</button>
    </div>
  )
}

const styles = {
  root: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    gap: 24, padding: '40px 20px', maxWidth: 600, margin: '0 auto',
  },
  title: {
    fontSize: 32, fontWeight: 900,
    background: 'linear-gradient(90deg,#a855f7,#ec4899)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  sub: { color: '#888', fontSize: 14, letterSpacing: 2 },
  scoreboard: {
    display: 'flex', alignItems: 'center', gap: 32,
    background: '#12121c', borderRadius: 16, padding: '16px 40px',
    border: '1px solid #2a2a3a',
  },
  scoreBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 },
  scoreLabel: { fontSize: 12, letterSpacing: 2, color: '#888' },
  scoreNum: { fontSize: 48, fontWeight: 900, color: '#e0e0ff' },
  vs: { fontSize: 20, color: '#444', fontWeight: 700 },
  battle: {
    display: 'flex', alignItems: 'center', gap: 32,
    background: '#12121c', borderRadius: 16, padding: '20px 32px',
    border: '1px solid #2a2a3a', animation: 'fadeIn 0.4s ease',
    width: '100%', justifyContent: 'center',
  },
  combatant: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 },
  emojiLarge: { fontSize: 64 },
  combatantLabel: { fontSize: 12, color: '#888', letterSpacing: 2 },
  resultBadge: { fontSize: 22, fontWeight: 900, textAlign: 'center', minWidth: 120 },
  choices: { display: 'flex', gap: 16 },
  choiceBtn: {
    background: '#1a1a2e', border: '2px solid #2a2a4a',
    borderRadius: 16, padding: '20px 28px',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
    cursor: 'pointer', transition: 'transform 0.15s ease, box-shadow 0.15s ease',
    color: '#e0e0ff',
  },
  choiceLabel: { fontSize: 11, letterSpacing: 2, color: '#888' },
  loading: { color: '#a855f7', fontSize: 14, letterSpacing: 1 },
  history: {
    background: '#12121c', borderRadius: 12, padding: '16px 24px',
    border: '1px solid #2a2a3a', width: '100%',
  },
  historyTitle: { fontSize: 12, color: '#555', letterSpacing: 2, marginBottom: 10 },
  historyRow: { fontSize: 14, padding: '4px 0', borderBottom: '1px solid #1e1e30' },
  resetBtn: {
    background: 'transparent', border: '1px solid #2a2a4a',
    borderRadius: 8, padding: '8px 24px',
    color: '#888', cursor: 'pointer', fontSize: 13, letterSpacing: 1,
  },
}
