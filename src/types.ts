export type MaterialRow = {
    formula_id: string;
    formula_name: string;
    creator: string;
    category: string;
    creation_date: string; // ISO date in CSV
    notes: string;
    material_name: string;
    material_type: 'Top Note' | 'Middle Note' | 'Base Note' | string;
    quantity_ml: number;
    percentage: number;
    cost_per_ml: number;
    supplier: string;
    material_notes: string;
};

export type Material = {
    materialName: string;
    materialType: string;
    quantityMl: number;
    percentage: number;
    costPerMl: number;
    supplier: string;
    materialNotes: string;
};

export type Formula = {
    id: string;
    name: string;
    creator: string;
    category: string;
    creationDate: string;
    notes: string;
    materials: Material[];
};


