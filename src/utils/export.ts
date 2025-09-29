import jsPDF from 'jspdf';
import { Formula } from '../types';

export function formulaToCsv(formula: Formula): string {
    const headers = [
        'formula_id', 'formula_name', 'creator', 'category', 'creation_date', 'notes',
        'material_name', 'material_type', 'quantity_ml', 'percentage', 'cost_per_ml', 'supplier', 'material_notes'
    ];
    const rows = formula.materials.map((m) => [
        escapeCsv(formula.id),
        escapeCsv(formula.name),
        escapeCsv(formula.creator),
        escapeCsv(formula.category),
        escapeCsv(formula.creationDate),
        escapeCsv(formula.notes || ''),
        escapeCsv(m.materialName),
        escapeCsv(m.materialType),
        String(m.quantityMl),
        String(m.percentage),
        String(m.costPerMl),
        escapeCsv(m.supplier),
        escapeCsv(m.materialNotes || ''),
    ]);
    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function downloadText(filename: string, content: string, type = 'text/plain') {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

export function exportFormulaCsv(formula: Formula) {
    const csv = formulaToCsv(formula);
    downloadText(`${sanitizeFilename(formula.name)}.csv`, csv, 'text/csv');
}

export function exportFormulaPdf(formula: Formula) {
    const doc = new jsPDF();
    const lineHeight = 7;
    let y = 10;
    doc.setFontSize(14);
    doc.text(formula.name, 10, y); y += lineHeight;
    doc.setFontSize(10);
    doc.text(`Creator: ${formula.creator}  Category: ${formula.category}`, 10, y); y += lineHeight;
    doc.text(`Date: ${new Date(formula.creationDate).toLocaleDateString()}`, 10, y); y += lineHeight;
    if (formula.notes) { doc.text(`Notes: ${formula.notes}`, 10, y); y += lineHeight; }
    y += 2;
    doc.text('Materials:', 10, y); y += lineHeight;
    for (const m of formula.materials) {
        const line = `${m.materialName} • ${m.materialType} • ${m.quantityMl} ml • ${m.percentage}% • $${m.costPerMl}/ml`;
        if (y > 280) { doc.addPage(); y = 10; }
        doc.text(line, 10, y); y += lineHeight;
    }
    doc.save(`${sanitizeFilename(formula.name)}.pdf`);
}

function escapeCsv(s: string): string {
    if (s.includes('"') || s.includes(',') || s.includes('\n')) {
        return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
}

function sanitizeFilename(name: string): string {
    return name.replace(/[^a-z0-9\-_. ]/gi, '_');
}


