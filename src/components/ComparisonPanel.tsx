import React from 'react';
import { Formula } from '../types';

type Props = {
    formulas: Formula[];
    onClose: () => void;
};

export function ComparisonPanel({ formulas, onClose }: Props) {
    if (formulas.length < 2) return null;

    const allMaterialNames = Array.from(
        new Set(formulas.flatMap((f) => f.materials.map((m) => m.materialName)))
    ).sort((a, b) => a.localeCompare(b));

    function qty(formula: Formula, name: string) {
        const mat = formula.materials.find((m) => m.materialName === name);
        return mat ? `${mat.quantityMl} ml (${mat.percentage}%)` : '—';
    }

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <div className="bg-white rounded-2xl shadow-xl max-w-6xl w-full overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-900">Compare Formulas</h3>
                    <button onClick={onClose} className="rounded-lg px-3 py-1.5 text-sm border border-slate-300 hover:bg-slate-50">Close</button>
                </div>
                <div className="overflow-x-auto max-h-[70vh] overflow-y-auto">
                    <table className="min-w-full">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Material</th>
                                {formulas.map((f) => (
                                    <th key={f.id} className="px-4 py-3 text-left text-sm font-semibold text-slate-700">{f.name}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {allMaterialNames.map((name) => (
                                <tr key={name} className="odd:bg-white even:bg-slate-50/60">
                                    <td className="px-4 py-2 text-sm text-slate-800 font-medium">{name}</td>
                                    {formulas.map((f) => (
                                        <td key={f.id + name} className="px-4 py-2 text-sm text-slate-700">{qty(f, name)}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default ComparisonPanel;


