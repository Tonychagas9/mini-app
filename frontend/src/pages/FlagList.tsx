import React, { useState } from 'react';
import { useFlags, useUpdateFlag, useDeleteFlag } from '../hooks/useFlags';
import { FeatureFlag } from '../api/client';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';

interface Props {
  onEdit: (id: string) => void;
  onCreate: () => void;
}

export const FlagList: React.FC<Props> = ({ onEdit, onCreate }) => {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  const { 
    data, 
    isLoading, 
    error, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage 
  } = useFlags(debouncedSearch);

  const updateFlag = useUpdateFlag();
  const deleteFlag = useDeleteFlag();
  const { showToast } = useToast();

  React.useEffect(() => {
    if (error) {
      showToast('Failed to load flags', 'error');
    }
  }, [error, showToast]);

  if (isLoading) return <div>Loading...</div>;

  // Flatten pages
  const allFlags = data?.pages.flatMap((page) => page.items) || [];

  const handleToggle = (flag: FeatureFlag) => {
    updateFlag.mutate(
      {
        id: flag.id,
        data: { enabled: !flag.enabled },
      },
      {
        onSuccess: () => showToast(`Flag ${!flag.enabled ? 'enabled' : 'disabled'}`, 'success'),
        onError: () => showToast('Failed to update flag', 'error'),
      }
    );
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this flag?')) {
      deleteFlag.mutate(id, {
        onSuccess: () => showToast('Flag deleted', 'success'),
        onError: () => showToast('Failed to delete flag', 'error'),
      });
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h1>Feature Flags</h1>
        <button onClick={onCreate} style={btnStyle}>+ Create Flag</button>
      </div>

      <input
        type="text"
        placeholder="Search flags..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: '100%', padding: '8px', marginBottom: '20px' }}
      />

      <div style={{ display: 'grid', gap: '10px' }}>
        {allFlags.map((flag) => (
          <div key={flag.id} style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: '0 0 5px 0' }}>{flag.key}</h3>
                <p style={{ margin: 0, color: '#666' }}>{flag.description}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <label>
                  <input
                    type="checkbox"
                    checked={flag.enabled}
                    onChange={() => handleToggle(flag)}
                  />
                  Enabled
                </label>
                <span>{flag.rolloutPercentage}%</span>
                <button onClick={() => onEdit(flag.id)}>Edit</button>
                <button onClick={() => handleDelete(flag.id)} style={{ color: 'red' }}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {hasNextPage && (
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button 
            onClick={() => fetchNextPage()} 
            disabled={isFetchingNextPage}
            style={{ ...btnStyle, backgroundColor: '#6c757d' }}
          >
            {isFetchingNextPage ? 'Loading more...' : 'Load More'}
          </button>
        </div>
      )}
    </div>
  );
};

const cardStyle: React.CSSProperties = {
  border: '1px solid #ddd',
  padding: '15px',
  borderRadius: '8px',
  backgroundColor: 'white',
};

const btnStyle: React.CSSProperties = {
  padding: '10px 20px',
  backgroundColor: '#007bff',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
};
