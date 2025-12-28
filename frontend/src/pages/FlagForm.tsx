import React, { useState, useEffect } from 'react';
import { useCreateFlag, useUpdateFlag, useFlag } from '../hooks/useFlags';
import { useToast } from '../context/ToastContext';

interface Props {
  id?: string | null;
  onClose: () => void;
}

export const FlagForm: React.FC<Props> = ({ id, onClose }) => {
  const isEdit = !!id;
  const { data: flag, isLoading } = useFlag(id || null);
  const createMutation = useCreateFlag();
  const updateMutation = useUpdateFlag();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    key: '',
    description: '',
    enabled: false,
    rolloutPercentage: 0,
  });

  useEffect(() => {
    if (flag) {
      setFormData({
        key: flag.key,
        description: flag.description || '',
        enabled: flag.enabled,
        rolloutPercentage: flag.rolloutPercentage,
      });
    }
  }, [flag]);

  if (isEdit && isLoading) return <div>Loading...</div>;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEdit && id) {
      updateMutation.mutate(
        { id, data: formData },
        { 
          onSuccess: () => {
            showToast('Flag updated successfully', 'success');
            onClose();
          },
          onError: () => showToast('Failed to update flag', 'error')
        }
      );
    } else {
      createMutation.mutate(formData, { 
        onSuccess: () => {
          showToast('Flag created successfully', 'success');
          onClose();
        },
        onError: (err: any) => {
           // Try to get specific error message from backend
           const msg = err.response?.data?.error || 'Failed to create flag';
           showToast(Array.isArray(msg) ? 'Invalid input' : msg, 'error');
        }
      });
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>{isEdit ? 'Edit Flag' : 'Create Flag'}</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxWidth: '400px' }}>
        <div>
          <label>Key</label>
          <input
            type="text"
            value={formData.key}
            onChange={(e) => setFormData({ ...formData, key: e.target.value })}
            disabled={isEdit} // Usually key is immutable or harder to change
            required
            style={{ width: '100%', padding: '8px' }}
          />
        </div>
        
        <div>
          <label>Description</label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            style={{ width: '100%', padding: '8px' }}
          />
        </div>

        <div>
          <label>
            <input
              type="checkbox"
              checked={formData.enabled}
              onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
            />
            Enabled
          </label>
        </div>

        <div>
          <label>Rollout Percentage: {formData.rolloutPercentage}%</label>
          <input
            type="range"
            min="0"
            max="100"
            value={formData.rolloutPercentage}
            onChange={(e) => setFormData({ ...formData, rolloutPercentage: parseInt(e.target.value) })}
            style={{ width: '100%' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="submit" style={btnStyle}>Save</button>
          <button type="button" onClick={onClose} style={{ ...btnStyle, backgroundColor: '#ccc' }}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

const btnStyle: React.CSSProperties = {
  padding: '10px 20px',
  backgroundColor: '#007bff',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
};
