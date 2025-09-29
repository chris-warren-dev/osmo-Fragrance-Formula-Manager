import React, { useMemo, useState } from 'react';
import { Formula } from '../types';
import { calculateFormulaTotalCost } from '../utils/csv';
import { exportFormulaCsv, exportFormulaPdf } from '../utils/export';

type Props = {
    formula: Formula | null;
    onClose: () => void;
};

export function FormulaDetails({ formula, onClose }: Props) {
    const [notesFilter, setNotesFilter] = useState('');
    const totalCost = useMemo(() => (formula ? calculateFormulaTotalCost(formula) : 0), [formula]);
    const filteredMaterials = useMemo(() => {
        if (!formula) return [] as Formula['materials'];
        const q = notesFilter.trim().toLowerCase();
        if (!q) return formula.materials;
        return formula.materials.filter((m) => (m.materialNotes?.toLowerCase() ?? '').includes(q));
    }, [notesFilter, formula]);

    if (!formula) return null;

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-6 z-50">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                    <div>
                        <h3 className="text-xl font-semibold text-slate-900">{formula.name}</h3>
                        <p className="text-slate-600 text-sm">By {formula.creator} • {formula.category} • {new Date(formula.creationDate).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => exportFormulaCsv(formula)} className="rounded-lg px-3 py-1.5 text-sm border border-slate-300 hover:bg-slate-50">Export CSV</button>
                        <button onClick={() => exportFormulaPdf(formula)} className="rounded-lg px-3 py-1.5 text-sm border border-slate-300 hover:bg-slate-50">Export PDF</button>
                        <button onClick={onClose} className="rounded-lg px-3 py-1.5 text-sm border border-slate-300 hover:bg-slate-50">Close</button>
                    </div>
                </div>

                <div className="px-6 py-4 space-y-4">
                    {formula.notes && (
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-700 text-sm">{formula.notes}</div>
                    )}

                    <div className="flex items-center justify-between">
                        <h4 className="text-lg font-semibold text-slate-800">Materials</h4>
                        <div className="flex items-center gap-3">
                            <input
                                value={notesFilter}
                                onChange={(e) => setNotesFilter(e.target.value)}
                                placeholder="Filter materials by notes..."
                                className="w-64 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                            <div className="text-sm text-slate-700">Total Cost: <span className="font-semibold">${totalCost.toFixed(2)}</span></div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full border border-slate-200 rounded-lg overflow-hidden">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-3 py-2 text-left text-xs font-semibold text-slate-600">Name</th>
                                    <th className="px-3 py-2 text-left text-xs font-semibold text-slate-600">Type</th>
                                    <th className="px-3 py-2 text-right text-xs font-semibold text-slate-600">Qty (ml)</th>
                                    <th className="px-3 py-2 text-right text-xs font-semibold text-slate-600">%</th>
                                    <th className="px-3 py-2 text-right text-xs font-semibold text-slate-600">Cost/ml</th>
                                    <th className="px-3 py-2 text-left text-xs font-semibold text-slate-600">Supplier</th>
                                    <th className="px-3 py-2 text-left text-xs font-semibold text-slate-600">Notes</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredMaterials.map((m, idx) => (
                                    <tr key={idx} className="odd:bg-white even:bg-slate-50/60">
                                        <td className="px-3 py-2 text-sm text-slate-800">{m.materialName}</td>
                                        <td className="px-3 py-2 text-sm text-slate-700">{m.materialType}</td>
                                        <td className="px-3 py-2 text-sm text-right text-slate-700">{m.quantityMl.toFixed(2)}</td>
                                        <td className="px-3 py-2 text-sm text-right text-slate-700">{m.percentage.toFixed(1)}</td>
                                        <td className="px-3 py-2 text-sm text-right text-slate-700">${m.costPerMl.toFixed(2)}</td>
                                        <td className="px-3 py-2 text-sm text-slate-700">{m.supplier}</td>
                                        <td className="px-3 py-2 text-sm text-slate-700">{m.materialNotes}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default FormulaDetails;


