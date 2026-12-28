import React from 'react';
import { VEHICLES, ACTIVITIES } from '../data/kutchData';

export function VehicleSheet({ open, selected, onSelect, onClose }) {
  if (!open) return null;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-header">
          <h2>Choose a vehicle</h2>
          <button className="done-btn" onClick={onClose}>Done</button>
        </div>
        <div className="vehicle-grid">
          {VEHICLES.map((v) => (
            <button
              key={v.id}
              className={`vehicle-card ${selected.id === v.id ? 'active' : ''}`}
              onClick={() => onSelect(v)}
            >
              <span className="vehicle-emoji">{v.emoji}</span>
              <span className="vehicle-name">{v.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ActivitySheet({ open, selected, onSelect, onClose }) {
  if (!open) return null;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet-panel sheet-tall" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-header">
          <h2>Things to do</h2>
          <button className="done-btn" onClick={onClose}>Done</button>
        </div>
        <div className="activity-list">
          {ACTIVITIES.map((act) => (
            <button
              key={act.id}
              className={`activity-row ${selected.id === act.id ? 'active' : ''}`}
              onClick={() => onSelect(act)}
            >
              <span className="activity-emoji">{act.emoji}</span>
              <div className="activity-text">
                <div className="activity-title">{act.name}</div>
                <div className="activity-desc">{act.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SettingsSheet({
  open,
  quality,
  onQualityChange,
  soundOn,
  onSoundChange,
  onClose,
}) {
  if (!open) return null;
  const qualities = ['Auto', 'Fast', 'Balanced', 'Best'];
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-header">
          <h2>Settings</h2>
          <button className="done-btn" onClick={onClose}>Done</button>
        </div>

        <div className="setting-row">
          <div className="setting-label">Picture</div>
          <div className="pill-group">
            {qualities.map((q) => (
              <button
                key={q}
                className={`pill-btn ${quality === q ? 'active' : ''}`}
                onClick={() => onQualityChange(q)}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
        <p className="setting-hint">
          Auto finds the best picture that runs smoothly here. A change updates the 3D scene immediately.
        </p>

        <div className="setting-row">
          <div className="setting-label">Sound</div>
          <div className="pill-group two-col">
            <button
              className={`pill-btn ${soundOn ? 'active' : ''}`}
              onClick={() => onSoundChange(true)}
            >
              On
            </button>
            <button
              className={`pill-btn ${!soundOn ? 'active' : ''}`}
              onClick={() => onSoundChange(false)}
            >
              Off
            </button>
          </div>
        </div>

        <div className="controls-guide">
          <div className="guide-row">
            <span className="guide-badge">Left pad</span>
            <span>Walk or steer (or WASD / Arrows)</span>
          </div>
          <div className="guide-row">
            <span className="guide-badge">Drag</span>
            <span>Look around</span>
          </div>
          <div className="guide-row">
            <span className="guide-badge">Yellow button</span>
            <span>Appears when there is something to do</span>
          </div>
          <div className="guide-row">
            <span className="guide-badge">Round map</span>
            <span>Open the big Kutch map</span>
          </div>
        </div>
      </div>
    </div>
  );
}
