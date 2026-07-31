import { Product } from '../types';

/**
 * CSV Utility for Vardha Product Management
 */

export interface CSVProductInput {
  name: string;
  categoryName: string;
  subcategory: string;
  price: number;
  unit: string;
  image?: string;
  description?: string;
  isStock?: boolean;
  active?: boolean;
}

export function parseCSV(csvText: string): CSVProductInput[] {
  const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) return [];

  // Helper to parse CSV line respecting quotes
  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"' || char === "'") {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim().replace(/^["']|["']$/g, ''));
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim().replace(/^["']|["']$/g, ''));
    return result;
  };

  const headers = parseLine(lines[0]).map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const products: CSVProductInput[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseLine(lines[i]);
    if (values.length < 3) continue;

    const rowMap: Record<string, string> = {};
    headers.forEach((header, idx) => {
      rowMap[header] = values[idx] || '';
    });

    const name = rowMap['name'] || rowMap['productname'] || values[0];
    const categoryName = rowMap['category'] || rowMap['categoryname'] || values[1] || 'Fresh Vegetables';
    const subcategory = rowMap['subcategory'] || values[2] || 'Daily Veggies';
    const priceNum = parseFloat(rowMap['price'] || values[3] || '0');
    const unit = rowMap['unit'] || rowMap['unitweight'] || values[4] || '1 kg';
    const image = rowMap['image'] || rowMap['imageurl'] || values[5] || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=600';
    const description = rowMap['description'] || rowMap['desc'] || values[6] || `Fresh ${name} delivered to Vadavalli.`;
    const isStockStr = (rowMap['instock'] || rowMap['stock'] || 'true').toLowerCase();
    const activeStr = (rowMap['active'] || rowMap['status'] || 'true').toLowerCase();

    if (name && !isNaN(priceNum) && priceNum > 0) {
      products.push({
        name,
        categoryName,
        subcategory,
        price: priceNum,
        unit,
        image,
        description,
        isStock: isStockStr === 'true' || isStockStr === 'yes' || isStockStr === '1',
        active: activeStr === 'true' || activeStr === 'yes' || activeStr === '1' || activeStr === 'active',
      });
    }
  }

  return products;
}

export function generateCSV(products: Product[]): string {
  const headers = ['Name', 'Category', 'Subcategory', 'Price (₹)', 'Unit', 'Image URL', 'Description', 'In Stock', 'Active Status'];
  
  const escapeCell = (val: string | number | boolean) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = products.map(p => [
    escapeCell(p.name),
    escapeCell(p.categoryName),
    escapeCell(p.subcategory),
    p.price,
    escapeCell(p.unit),
    escapeCell(p.image),
    escapeCell(p.description),
    p.isStock ? 'TRUE' : 'FALSE',
    p.active ? 'TRUE' : 'FALSE',
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

export function getSampleCSVTemplate(): string {
  return `Name,Category,Subcategory,Price,Unit,Image URL,Description,In Stock,Active Status
Country Tomato (Nattu Thakkali),Fresh Vegetables,Daily Veggies,34,1 kg,https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=600,Fresh tangy red tomatoes sourced daily,TRUE,TRUE
Shimla Royal Apple,Fresh Fruits,Apples & Citrus,180,1 kg,https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=600,Juicy sweet red apples,TRUE,TRUE
Fresh Palak Spinach,Leafy Greens & Herbs,Spinach & Keerai,22,1 Bunch,https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&q=80&w=600,Fresh crisp green spinach,TRUE,TRUE`;
}
