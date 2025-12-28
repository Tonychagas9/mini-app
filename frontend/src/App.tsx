import React, { useState } from 'react';
import { FlagList } from './pages/FlagList';
import { FlagForm } from './pages/FlagForm';
import { Playground } from './pages/Playground';

function App() {
  const [view, setView] = useState<'list' | 'create' | 'edit'>('list');
  const [editId, setEditId] = useState<string | null>(null);

  const handleCreate = () => {
    setView('create');
    setEditId(null);
  };

  const handleEdit = (id: string) => {
    setEditId(id);
    setView('edit');
  };

  const handleCloseForm = () => {
    setView('list');
    setEditId(null);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      <header style={{ padding: '20px', borderBottom: '1px solid #eee' }}>
        <h1 onClick={() => setView('list')} style={{ cursor: 'pointer' }}>🚩 Feature Flags Manager</h1>
      </header>
      
      <main>
        {view === 'list' && (
          <>
            <FlagList onCreate={handleCreate} onEdit={handleEdit} />
            <Playground />
          </>
        )}
        {(view === 'create' || view === 'edit') && (
          <FlagForm id={editId} onClose={handleCloseForm} />
        )}
      </main>
    </div>
  );
}

export default App;
