import { Formula, Material, MaterialRow } from '../types';

export function parseCsv(text: string): MaterialRow[] {
    const [headerLine, ...lines] = text.trim().split(/\r?\n/);
    const headers = splitCsvLine(headerLine);
    return lines.filter(Boolean).map((line) => {
        const values = splitCsvLine(line);
        const record: Record<string, string> = {};
        headers.forEach((header, index) => (record[header] = values[index] ?? ''));
        return normalizeRow(record) as MaterialRow;
    });
}

function splitCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let index = 0; index < line.length; index++) {
        const char = line[index];
        if (char === '"') {
            if (inQuotes && line[index + 1] === '"') {
                current += '"';
                index++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(current);
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current);
    return result.map((str) => str.trim());
}

function normalizeRow(record: Record<string, string>): MaterialRow {
    return {
        formula_id: record.formula_id,
        formula_name: record.formula_name,
        creator: record.creator,
        category: record.category,
        creation_date: record.creation_date,
        notes: record.notes,
        material_name: record.material_name,
        material_type: record.material_type,
        quantity_ml: Number(record.quantity_ml),
        percentage: Number(record.percentage),
        cost_per_ml: Number(record.cost_per_ml),
        supplier: record.supplier,
        material_notes: record.material_notes,
    };
}

export function groupRowsToFormulas(rows: MaterialRow[]): Formula[] {
    const idToFormula: Map<string, Formula> = new Map();
    for (const row of rows) {
        if (!idToFormula.has(row.formula_id)) {
            idToFormula.set(row.formula_id, {
                id: row.formula_id,
                name: row.formula_name,
                creator: row.creator,
                category: row.category,
                creationDate: row.creation_date,
                notes: row.notes,
                materials: [],
            });
        }
        const materials = idToFormula.get(row.formula_id)!.materials;
        const material: Material = {
            materialName: row.material_name,
            materialType: row.material_type,
            quantityMl: row.quantity_ml,
            percentage: row.percentage,
            costPerMl: row.cost_per_ml,
            supplier: row.supplier,
            materialNotes: row.material_notes,
        };
        materials.push(material);
    }
    return Array.from(idToFormula.values());
}

export function calculateFormulaTotalCost(formula: Formula): number {
    return formula.materials.reduce((sum, m) => sum + m.quantityMl * m.costPerMl, 0);
}


