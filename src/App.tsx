import React, { useEffect, useMemo, useState } from 'react';
import './App.css';
import { parseCsv, groupRowsToFormulas } from './utils/csv';
import { Formula } from './types';
import FormulaTable, { SortKey } from './components/FormulaTable';
import FormulaDetails from './components/FormulaDetails';
import ComparisonPanel from './components/ComparisonPanel';

function App() {
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [notesQuery, setNotesQuery] = useState('');
  const [selected, setSelected] = useState<Formula | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showCompare, setShowCompare] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch(process.env.PUBLIC_URL + '/data/interview.csv');
      const text = await res.text();
      const rows = parseCsv(text);
      const grouped = groupRowsToFormulas(rows);
      setFormulas(grouped);
    }
    load();
  }, []);

  function handleSortChange(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }

  const categories = useMemo(() => {
    const set = new Set(formulas.map((f) => f.category));
    return Array.from(set).sort();
  }, [formulas]);

  const filteredByCategory = useMemo(() => {
    if (!categoryFilter) return formulas;
    return formulas.filter((f) => f.category === categoryFilter);
  }, [formulas, categoryFilter]);

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  const selectedFormulas = useMemo(() => {
    if (selectedIds.size === 0) return [] as Formula[];
    const map = new Map(formulas.map((f) => [f.id, f] as const));
    return Array.from(selectedIds).map((id) => map.get(id)).filter(Boolean) as Formula[];
  }, [selectedIds, formulas]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-6xl mx-auto px-6 py-10 space-y-6">
        <header className="flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Fragrance Formula Manager</h1>
            <p className="text-slate-600 text-sm">Browse, search, and inspect perfume formulas</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </header>

        {selectedIds.size > 0 && (
          <div className="bg-white/70 border border-slate-200 rounded-lg p-3 flex items-center justify-between">
            <div className="text-sm text-slate-700">Selected: <span className="font-semibold">{selectedIds.size}</span></div>
            <div className="flex items-center gap-2">
              <button
                className="px-3 py-1.5 rounded-lg text-sm bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                disabled={selectedIds.size < 2}
                onClick={() => setShowCompare(true)}
              >
                Compare
              </button>
              <button
                className="px-3 py-1.5 rounded-lg text-sm border border-slate-300 hover:bg-slate-50"
                onClick={() => setSelectedIds(new Set())}
              >
                Clear
              </button>
            </div>
          </div>
        )}

        <FormulaTable
          formulas={filteredByCategory}
          sortKey={sortKey}
          sortDir={sortDir}
          onSortChange={handleSortChange}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          notesQuery={notesQuery}
          onNotesQueryChange={setNotesQuery}
          onSelectFormula={setSelected}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
        />
      </div>

      <FormulaDetails formula={selected} onClose={() => setSelected(null)} />
      {showCompare && (
        <ComparisonPanel formulas={selectedFormulas} onClose={() => setShowCompare(false)} />
      )}
    </div>
  );
}

export default App;
