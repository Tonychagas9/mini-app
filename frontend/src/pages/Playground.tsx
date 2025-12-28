import React, { useState } from 'react';
import { evaluateFlag } from '../api/client';

export const Playground: React.FC = () => {
  const [key, setKey] = useState('');
  const [userId, setUserId] = useState('');
  const [result, setResult] = useState<{ active: boolean; reason: any } | null>(null);
  const [error, setError] = useState('');

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    try {
      const data = await evaluateFlag(key, userId);
      setResult(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error evaluating flag');
    }
  };

  return (
    <div style={{ padding: '20px', borderTop: '1px solid #ccc', marginTop: '20px' }}>
      <h2>Evaluate Playground</h2>
      <form onSubmit={handleEvaluate} style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
        <div>
          <label style={{ display: 'block' }}>Flag Key</label>
          <input
            type="text"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            required
            style={{ padding: '8px' }}
          />
        </div>
        <div>
          <label style={{ display: 'block' }}>User ID</label>
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            required
            style={{ padding: '8px' }}
          />
        </div>
        <button type="submit" style={btnStyle}>Check</button>
      </form>

      {result && (
        <div style={{ marginTop: '20px', padding: '10px', backgroundColor: result.active ? '#d4edda' : '#f8d7da' }}>
          <strong>Result: </strong> {result.active ? 'ACTIVE' : 'INACTIVE'}
          <br />
          <small>Reason: Enabled={String(result.reason.enabled)}, Rollout={result.reason.rolloutPercentage}%</small>
        </div>
      )}

      {error && (
        <div style={{ marginTop: '20px', color: 'red' }}>
          {error}
        </div>
      )}
    </div>
  );
};

const btnStyle: React.CSSProperties = {
  padding: '10px 20px',
  backgroundColor: '#28a745',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  height: '35px'
};
