import React, { useState } from 'react';
import { uploadDatasetFile, commitImportedDataset } from '../../api';
import { UploadCloud, CheckCircle2, AlertTriangle, FileText, Database, ShieldCheck, RefreshCw } from 'lucide-react';

export default function DatasetImportView({ onImportSuccess }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
      setSuccessMsg('');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a CSV or Excel file to upload.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMsg('');
    setReport(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await uploadDatasetFile(formData);
      setReport(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to process dataset file.');
    } finally {
      setLoading(false);
    }
  };

  const handleCommit = async () => {
    if (!report || !report.cleaned_dataframe_records) return;
    setImporting(true);
    setError('');

    try {
      const res = await commitImportedDataset(report.cleaned_dataframe_records);
      setSuccessMsg(res.data.message);
      setReport(null);
      setFile(null);
      if (onImportSuccess) onImportSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to import dataset records.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Database className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">State Dataset Import & Data Quality Pipeline</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Ingest state-wise farmer datasets (CSV/Excel) with automated validation, cleaning, and ID generation (`KS-MH-NAS-000001`).
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* File Upload Box */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-8 text-center bg-slate-50/50 transition-colors">
            <UploadCloud className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
            <p className="font-bold text-sm text-slate-800">Select or Drag CSV / Excel State Dataset</p>
            <p className="text-xs text-slate-500 mt-1">Accepts .csv, .xlsx files with columns: name, age, state, district, primary_crop, income, land_size</p>

            <input
              type="file"
              accept=".csv, .xlsx, .xls"
              onChange={handleFileChange}
              className="hidden"
              id="dataset-file-input"
            />
            <label
              htmlFor="dataset-file-input"
              className="mt-4 inline-block bg-white border border-slate-300 hover:border-slate-400 text-slate-700 font-semibold text-xs py-2 px-4 rounded-lg cursor-pointer shadow-xs"
            >
              {file ? file.name : 'Browse Dataset File'}
            </label>
          </div>

          {file && (
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-6 rounded-lg text-xs transition-colors shadow-xs flex items-center gap-2"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                {loading ? 'Running Data Validation Pipeline...' : 'Run Automated Dataset Validation'}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Quality Telemetry Dashboard (Function 22) */}
      {report && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Total Records</span>
              <p className="text-xl font-bold text-slate-900 mt-1">{report.total_records}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold text-emerald-600 uppercase">Valid Records</span>
              <p className="text-xl font-bold text-emerald-600 mt-1">{report.valid_records_count}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold text-red-500 uppercase">Invalid Flagged</span>
              <p className="text-xl font-bold text-red-500 mt-1">{report.invalid_records_count}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold text-amber-500 uppercase">Duplicates Removed</span>
              <p className="text-xl font-bold text-amber-500 mt-1">{report.duplicates_count}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold text-blue-500 uppercase">Missing Values</span>
              <p className="text-xl font-bold text-blue-500 mt-1">{report.missing_values_count}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold text-purple-600 uppercase">Data Quality Score</span>
              <p className="text-xl font-bold text-purple-600 mt-1">{report.quality_score_pct}%</p>
            </div>
          </div>

          {/* Cleaned Dataset Preview Table */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm">Cleaned Dataset Preview (Generated IDs)</h3>
              <button
                onClick={handleCommit}
                disabled={importing}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-5 rounded-lg text-xs transition-colors shadow-xs flex items-center gap-2"
              >
                <Database className="w-4 h-4" />
                {importing ? 'Importing to Database...' : 'Confirm & Commit Import to Database'}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Farmer ID</th>
                    <th className="p-2.5">Name</th>
                    <th className="p-2.5">Age/Gender</th>
                    <th className="p-2.5">State & District</th>
                    <th className="p-2.5">Primary Crop</th>
                    <th className="p-2.5">Land Size</th>
                    <th className="p-2.5">Income (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {(report.preview_rows || []).map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-2.5 font-bold text-emerald-700">{row.farmer_id}</td>
                      <td className="p-2.5 font-semibold text-slate-800">{row.name}</td>
                      <td className="p-2.5">{row.age} ({row.gender})</td>
                      <td className="p-2.5">{row.district}, {row.state}</td>
                      <td className="p-2.5 font-semibold text-slate-800">{row.primary_crop}</td>
                      <td className="p-2.5">{row.land_size} Acres</td>
                      <td className="p-2.5 font-bold text-slate-900">₹{row.income?.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
