import React from 'react';

export default function Table({ headers = [], data = [], renderRow, emptyMessage = 'No records found' }) {
  return (
    <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-xs">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
          <tr>
            {headers.map((h, idx) => (
              <th key={idx} className="p-3">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700">
          {data.length > 0 ? (
            data.map((row, idx) => (renderRow ? renderRow(row, idx) : (
              <tr key={idx} className="hover:bg-slate-50">
                {Object.values(row).map((val, cIdx) => (
                  <td key={cIdx} className="p-3">{String(val)}</td>
                ))}
              </tr>
            )))
          ) : (
            <tr>
              <td colSpan={headers.length || 1} className="p-6 text-center text-slate-400">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
