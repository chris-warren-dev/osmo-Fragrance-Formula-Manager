import React, { useMemo } from 'react';
import { Formula } from '../types';
import { calculateFormulaTotalCost } from '../utils/csv';

export type SortKey = 'name' | 'creationDate' | 'creator' | 'category' | 'materials' | 'totalCost' | 'notes';

type Props = {
    formulas: Formula[];
    sortKey: SortKey;
    sortDir: 'asc' | 'desc';
    onSortChange: (key: SortKey) => void;
    searchQuery: string;
    onSearchQueryChange: (q: string) => void;
    onSelectFormula: (formula: Formula) => void;
    notesQuery?: string;
    onNotesQueryChange?: (q: string) => void;
    selectedIds?: Set<string>;
    onToggleSelect?: (id: string) => void;
};

export function FormulaTable(props: Props) {
    const { formulas, sortKey, sortDir, onSortChange, searchQuery, onSearchQueryChange, onSelectFormula, notesQuery = '', onNotesQueryChange, selectedIds, onToggleSelect } = props;

    const withDerived = useMemo(() => {
        return formulas.map((f) => ({
            ...f,
            _materials: f.materials.length,
            _totalCost: calculateFormulaTotalCost(f),
        }));
    }, [formulas]);

    const filtered = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const n = notesQuery.trim().toLowerCase();
        console.log('filtered', q, n, withDerived);
        return withDerived.filter((f) => {
            const matchesName = q ? f.name.toLowerCase().includes(q) : true;
            const matchesNotes = n ? (f.notes?.toLowerCase() ?? '').includes(n) : true;
            return matchesName && matchesNotes;
        });
    }, [withDerived, searchQuery, notesQuery]);

    const sorted = useMemo(() => {
        const copy = [...filtered];
        copy.sort((a, b) => {
            let cmp = 0;
            if (sortKey === 'materials') {
                cmp = a._materials - b._materials;
            } else if (sortKey === 'totalCost') {
                cmp = a._totalCost - b._totalCost;
            } else if (sortKey === 'creationDate') {
                cmp = new Date(a.creationDate).getTime() - new Date(b.creationDate).getTime();
            } else if (sortKey === 'notes') {
                const av = String(a.notes || '').toLowerCase();
                const bv = String(b.notes || '').toLowerCase();
                if (av < bv) cmp = -1; else if (av > bv) cmp = 1; else cmp = 0;
            } else {
                const av = String(a[sortKey]).toLowerCase();
                const bv = String(b[sortKey]).toLowerCase();
                if (av < bv) cmp = -1; else if (av > bv) cmp = 1; else cmp = 0;
            }
            return sortDir === 'asc' ? cmp : -cmp;
        });
        return copy;
    }, [filtered, sortKey, sortDir]);

    function header(label: string, key: SortKey) {
        const active = sortKey === key;
        return (
            <th
                className="px-4 py-3 text-left text-sm font-semibold text-slate-700 cursor-pointer select-none"
                onClick={() => onSortChange(key)}
            >
                <div className="flex items-center gap-1">
                    <span>{label}</span>
                    {active && (
                        <span className="text-slate-400">{sortDir === 'asc' ? '▲' : '▼'}</span>
                    )}
                </div>
            </th>
        );
    }

    return (
        <div className="bg-white/60 backdrop-blur rounded-xl shadow border border-slate-200">
            <div className="p-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-800">Formulas</h2>
                <div className="flex items-center gap-2">
                    <input
                        value={searchQuery}
                        onChange={(e) => onSearchQueryChange(e.target.value)}
                        placeholder="Search by name..."
                        className="w-64 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <input
                        value={notesQuery}
                        onChange={(e) => onNotesQueryChange && onNotesQueryChange(e.target.value)}
                        placeholder="Filter by notes..."
                        className="w-64 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full border-t border-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-3 py-3 text-center w-12">
                                {onToggleSelect && (
                                    <div className="flex items-center justify-center">
                                        <input type="checkbox" className="accent-indigo-600" onChange={() => { }}
                                            aria-label="Select all" />
                                    </div>
                                )}
                            </th>
                            {header('Name', 'name')}
                            {header('Creator', 'creator')}
                            {header('Category', 'category')}
                            {header('Creation Date', 'creationDate')}
                            {header('Materials', 'materials')}
                            {header('Notes', 'notes')}
                            {header('Total Cost', 'totalCost')}
                        </tr>
                    </thead>
                    <tbody>
                        {sorted.map((f) => (
                            <tr
                                key={f.id}
                                className="hover:bg-indigo-50/50 transition-colors cursor-pointer"
                                onClick={() => onSelectFormula(f)}
                            >
                                <td className="px-3 py-3 text-center w-12" onClick={(e) => { e.stopPropagation(); onToggleSelect && onToggleSelect(f.id); }}>
                                    {onToggleSelect && (
                                        <div className="flex items-center justify-center">
                                            <input type="checkbox" className="accent-indigo-600" checked={selectedIds?.has(f.id) ?? false} onChange={() => onToggleSelect!(f.id)} aria-label={`Select ${f.name}`} />
                                        </div>
                                    )}
                                </td>
                                <td className="px-4 py-3 text-slate-800 text-sm font-medium">{f.name}</td>
                                <td className="px-4 py-3 text-slate-700 text-sm">{f.creator}</td>
                                <td className="px-4 py-3 text-slate-700 text-sm">{f.category}</td>
                                <td className="px-4 py-3 text-slate-700 text-sm">{new Date(f.creationDate).toLocaleDateString()}</td>
                                <td className="px-4 py-3 text-slate-700 text-sm">{(f as any)._materials}</td>
                                <td className="px-4 py-3 text-slate-700 text-sm max-w-[24rem] truncate" title={f.notes}>{f.notes}</td>
                                <td className="px-4 py-3 text-slate-700 text-sm">${(f as any)._totalCost.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default FormulaTable;


