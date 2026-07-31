import React, { useState } from 'react';
import { X, Upload, FileSpreadsheet, Download, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { parseCSV, getSampleCSVTemplate, CSVProductInput } from '../utils/csv';
import { api } from '../services/api';

interface CSVImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
}

export const CSVImportModal: React.FC<CSVImportModalProps> = ({
  isOpen,
  onClose,
  onImportSuccess,
}) => {
  const [csvText, setCsvText] = useState('');
  const [parsedProducts, setParsedProducts] = useState<CSVProductInput[]>([]);
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (text) {
        setCsvText(text);
        const parsed = parseCSV(text);
        setParsedProducts(parsed);
        if (parsed.length === 0) {
          setErrorMsg('No valid products found in CSV file. Please check column headers.');
        } else {
          setErrorMsg('');
        }
      }
    };
    reader.readAsText(file);
  };

  const handleTextChange = (text: string) => {
    setCsvText(text);
    const parsed = parseCSV(text);
    setParsedProducts(parsed);
  };

  const downloadSample = () => {
    const template = getSampleCSVTemplate();
    const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'vardha_products_sample.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = async () => {
    if (parsedProducts.length === 0) {
      setErrorMsg('Please upload a valid CSV or enter CSV data first.');
      return;
    }

    try {
      setIsUploading(true);
      setErrorMsg('');

      await api.bulkUploadProducts(parsedProducts, importMode);
      setSuccessMsg(`Successfully imported ${parsedProducts.length} products!`);
      setTimeout(() => {
        onImportSuccess();
        onClose();
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to import products.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-emerald-800 to-teal-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-amber-300" />
            <div>
              <h3 className="font-extrabold text-base font-serif">Bulk Product CSV Upload</h3>
              <p className="text-[11px] text-emerald-200">Import or bulk update Vardha inventory</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Instructions & Sample Download */}
          <div className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl">
            <div className="space-y-0.5">
              <p className="font-bold text-slate-900 text-sm">Need CSV Template?</p>
              <p className="text-slate-600">Download formatted sample spreadsheet for Excel or Google Sheets.</p>
            </div>
            <button
              onClick={downloadSample}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Sample CSV</span>
            </button>
          </div>

          {/* File Selector Dropzone */}
          <div>
            <label className="block font-bold text-slate-800 mb-1.5">Select CSV File</label>
            <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-slate-50 relative">
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="font-bold text-slate-800">Click to upload or drag and drop CSV file</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Supports CSV exported from Excel, Numbers, or Sheets</p>
            </div>
          </div>

          {/* OR Raw CSV Text Input */}
          <div className="space-y-1">
            <label className="block font-bold text-slate-800">Or Paste Raw CSV Data</label>
            <textarea
              rows={4}
              value={csvText}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="Name,Category,Subcategory,Price,Unit,Image URL,Description,In Stock,Active Status..."
              className="w-full p-3 font-mono text-[11px] bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Import Mode Radio Options */}
          <div className="space-y-1.5">
            <label className="block font-bold text-slate-800">Import Mode</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setImportMode('append')}
                className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                  importMode === 'append'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-bold ring-2 ring-emerald-600/20'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <div className="w-4 h-4 rounded-full border-2 border-emerald-600 flex items-center justify-center mt-0.5">
                  {importMode === 'append' && <div className="w-2 h-2 rounded-full bg-emerald-600" />}
                </div>
                <div>
                  <p className="font-bold text-xs">Append / Add</p>
                  <p className="text-[10px] text-slate-500 font-normal">Add items to existing inventory</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                  importMode === 'replace'
                    ? 'bg-red-50 border-red-600 text-red-900 font-bold ring-2 ring-red-600/20'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <div className="w-4 h-4 rounded-full border-2 border-red-600 flex items-center justify-center mt-0.5">
                  {importMode === 'replace' && <div className="w-2 h-2 rounded-full bg-red-600" />}
                </div>
                <div>
                  <p className="font-bold text-xs text-red-700">Replace All</p>
                  <p className="text-[10px] text-slate-500 font-normal">Overwrite current product list</p>
                </div>
              </button>
            </div>
          </div>

          {/* Parsed Preview Table */}
          {parsedProducts.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>Parsed Products Preview ({parsedProducts.length} items)</span>
              </div>
              <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead className="bg-slate-100 sticky top-0 font-bold text-slate-700">
                    <tr>
                      <th className="p-2">Name</th>
                      <th className="p-2">Category</th>
                      <th className="p-2">Price (₹)</th>
                      <th className="p-2">Unit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedProducts.slice(0, 20).map((p, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2 font-semibold text-slate-900">{p.name}</td>
                        <td className="p-2 text-slate-600">{p.categoryName}</td>
                        <td className="p-2 font-bold text-emerald-800">₹{p.price}</td>
                        <td className="p-2 text-slate-500">{p.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-semibold flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            onClick={handleImport}
            disabled={isUploading || parsedProducts.length === 0}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md flex items-center gap-2 disabled:opacity-50"
          >
            {isUploading && <RefreshCw className="w-4 h-4 animate-spin" />}
            <span>Import {parsedProducts.length} Products</span>
          </button>
        </div>
      </div>
    </div>
  );
};
