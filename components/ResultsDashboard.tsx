
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PackingResult, InvoiceData } from '../types';
import TruckVisualizer3D from './TruckVisualizer3D';
import { Truck, AlertTriangle, Box, CheckCircle, PieChart as PieChartIcon, FileText, Download, Printer, ChevronLeft, ChevronRight, DollarSign, RefreshCw } from 'lucide-react';
import { generateInvoice } from '../services/geminiService';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import * as XLSX from 'xlsx';

interface Props {
  results: PackingResult;
}

const ITEMS_PER_PAGE = 5;

const ResultsDashboard: React.FC<Props> = ({ results }) => {
  // Invoice State
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [invoiceScope, setInvoiceScope] = useState<'all' | string>('all'); // 'all' or truck id as string
  const [currency, setCurrency] = useState('USD');
  const [ratePerTruck, setRatePerTruck] = useState(1200);
  const [handlingFee, setHandlingFee] = useState(150);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const listTopRef = useRef<HTMLDivElement>(null);

  // Reset page when results change
  useEffect(() => {
    setCurrentPage(1);
    setInvoiceData(null); // Reset invoice when data changes
  }, [results]);

  const handleGenerateInvoice = async () => {
    setLoadingAi(true);
    const scopeValue = invoiceScope === 'all' ? 'all' : parseInt(invoiceScope);
    
    try {
      const data = await generateInvoice(results, {
        scope: scopeValue,
        currency,
        ratePerTruck,
        handlingFee
      });
      setInvoiceData(data);
    } catch (err) {
      console.error('Invoice generation error:', err);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleExportExcel = () => {
    if (!invoiceData) return;

    // 1. Create Invoice Header info
    const headerRows = [
      [`INVOICE #${invoiceData.invoiceNumber}`],
      [`Date: ${invoiceData.date}`],
      [`To: ${invoiceData.recipient}`],
      [''],
      ['Description', 'Qty', 'Unit Price', 'Total']
    ];

    // 2. Create Items rows
    const itemRows = invoiceData.items.map(item => [
      item.description,
      item.quantity,
      item.unitPrice,
      item.total
    ]);

    // 3. Create Totals rows
    const footerRows = [
      [''],
      ['', '', 'Subtotal', invoiceData.subtotal],
      ['', '', `Tax (${(invoiceData.taxRate * 100).toFixed(0)}%)`, invoiceData.taxAmount],
      ['', '', 'GRAND TOTAL', invoiceData.grandTotal],
      [''],
      ['Notes:', invoiceData.notes]
    ];

    const wsData = [...headerRows, ...itemRows, ...footerRows];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Invoice");
    XLSX.writeFile(wb, `${invoiceData.invoiceNumber}.xlsx`);
  };

  const handlePrintPDF = () => {
    const printContent = document.getElementById('printable-invoice');
    if (!printContent) return;
    
    // Create a temporary iframe to print only the invoice
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    document.body.appendChild(iframe);
    
    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(`
        <html>
          <head>
            <title>Invoice Print</title>
            <style>
              body { font-family: sans-serif; padding: 40px; color: #000; }
              .header { display: flex; justify-content: space-between; margin-bottom: 40px; border-bottom: 2px solid #333; padding-bottom: 20px; }
              .title { font-size: 32px; font-weight: bold; color: #2563eb; }
              .meta { text-align: right; line-height: 1.6; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
              th { text-align: left; border-bottom: 1px solid #ccc; padding: 10px; background: #f8fafc; }
              td { padding: 10px; border-bottom: 1px solid #eee; }
              .totals { float: right; width: 300px; }
              .totals-row { display: flex; justify-content: space-between; padding: 5px 0; }
              .grand-total { font-weight: bold; font-size: 18px; border-top: 2px solid #333; margin-top: 10px; padding-top: 10px; }
              .notes { margin-top: 100px; font-size: 12px; color: #666; font-style: italic; }
            </style>
          </head>
          <body>
            ${printContent.innerHTML}
          </body>
        </html>
      `);
      doc.close();
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      
      // Cleanup
      setTimeout(() => document.body.removeChild(iframe), 1000);
    }
  };

  const totalTrucks = results.trucks.length;
  const totalWeight = results.trucks.reduce((acc, t) => acc + t.totalWeight, 0);
  const oogCount = results.oogItems.length;
  
  // Pagination Logic
  const totalPages = Math.ceil(totalTrucks / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentTrucks = results.trucks.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const pieData = [
    { name: 'Packed Weight', value: totalWeight },
    { name: 'Remaining Capacity', value: (totalTrucks * 23000) - totalWeight },
  ];
  const COLORS = ['#737373', '#262626'];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8 pb-12"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-neutral-900 p-6 rounded-xl border border-neutral-800 flex items-center gap-4 shadow-sm hover:shadow-lg hover:border-neutral-700 transition-all"
        >
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="p-3 bg-neutral-700/20 text-neutral-400 rounded-lg"
          >
            <Truck size={32} />
          </motion.div>
          <div>
            <p className="text-neutral-400 text-sm font-medium">Trucks Required</p>
            <motion.p 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.3 }}
              className="text-3xl font-bold text-white"
            >
              {totalTrucks}
            </motion.p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-neutral-900 p-6 rounded-xl border border-neutral-800 flex items-center gap-4 shadow-sm hover:shadow-lg hover:border-neutral-700 transition-all"
        >
          <motion.div 
            whileHover={{ scale: 1.1, rotate: -5 }}
            className="p-3 bg-neutral-700/20 text-neutral-400 rounded-lg"
          >
            <AlertTriangle size={32} />
          </motion.div>
          <div>
            <p className="text-neutral-400 text-sm font-medium">OOG Items</p>
            <motion.p 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.4 }}
              className="text-3xl font-bold text-white"
            >
              {oogCount}
            </motion.p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-neutral-900 p-6 rounded-xl border border-neutral-800 flex items-center gap-4 shadow-sm hover:shadow-lg hover:border-neutral-700 transition-all"
        >
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="p-3 bg-neutral-700/20 text-neutral-400 rounded-lg"
          >
            <Box size={32} />
          </motion.div>
          <div>
            <p className="text-neutral-400 text-sm font-medium">Total Weight</p>
            <motion.p 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.5 }}
              className="text-3xl font-bold text-white"
            >
              {(totalWeight / 1000).toFixed(1)}t
            </motion.p>
          </div>
        </motion.div>
      </div>

      {/* 2. Charts & Invoice Generator Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Efficiency Chart */}
        <div className="bg-neutral-900 p-5 rounded-xl border border-neutral-800 flex flex-col shadow-sm">
             <div className="flex items-center gap-2 mb-4 border-b border-neutral-800 pb-3">
               <PieChartIcon size={18} className="text-neutral-400" />
               <h3 className="font-semibold text-neutral-200">Fleet Efficiency</h3>
             </div>
             <div className="flex-1 min-h-[200px] relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                      itemStyle={{ color: '#f8fafc' }}
                      formatter={(value: number) => `${(value / 1000).toFixed(1)}t`}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-center">
                    <div className="text-xs text-neutral-500">Utilization</div>
                    <div className="text-xl font-bold text-white">
                      {totalTrucks > 0 ? ((totalWeight / (totalTrucks * 23000)) * 100).toFixed(1) : 0}%
                    </div>
                  </div>
                </div>
             </div>
        </div>

        {/* Right Col: Invoice Generator (Spans 2 cols) */}
        <div className="lg:col-span-2 bg-neutral-900 rounded-xl border border-neutral-800 overflow-hidden flex flex-col md:flex-row">
            
            {/* Generator Controls */}
            <div className="p-6 w-full md:w-1/3 bg-neutral-900 border-r border-neutral-800 flex flex-col gap-4">
                <div className="flex items-center gap-2 mb-2">
                   <div className="p-2 bg-neutral-700/20 rounded">
                      <FileText size={20} className="text-neutral-400" />
                   </div>
                   <h3 className="font-bold text-neutral-200">Invoice Maker</h3>
                </div>
                
                <div className="space-y-3">
                    <div>
                        <label className="text-xs text-neutral-400 uppercase font-semibold">Scope</label>
                        <select 
                            value={invoiceScope}
                            onChange={(e) => setInvoiceScope(e.target.value)}
                            className="w-full mt-1 bg-neutral-950 border border-neutral-700 rounded p-2 text-sm text-white"
                        >
                            <option value="all">Entire Fleet ({totalTrucks} Trucks)</option>
                            {results.trucks.map(t => (
                                <option key={t.id} value={t.id.toString()}>Truck #{t.id}</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-xs text-neutral-400 uppercase font-semibold">Currency</label>
                            <select 
                                value={currency}
                                onChange={(e) => setCurrency(e.target.value)}
                                className="w-full mt-1 bg-neutral-950 border border-neutral-700 rounded p-2 text-sm text-white"
                            >
                                <option value="USD">USD ($)</option>
                                <option value="EUR">EUR (€)</option>
                                <option value="GBP">GBP (£)</option>
                            </select>
                        </div>
                        <div>
                             <label className="text-xs text-neutral-400 uppercase font-semibold">Base Rate</label>
                             <input 
                                type="number" 
                                value={ratePerTruck}
                                onChange={(e) => setRatePerTruck(Number(e.target.value))}
                                className="w-full mt-1 bg-neutral-950 border border-neutral-700 rounded p-2 text-sm text-white"
                             />
                        </div>
                    </div>
                    
                    <div>
                         <label className="text-xs text-neutral-400 uppercase font-semibold">Handling Fee</label>
                         <input 
                            type="number" 
                            value={handlingFee}
                            onChange={(e) => setHandlingFee(Number(e.target.value))}
                            className="w-full mt-1 bg-neutral-950 border border-neutral-700 rounded p-2 text-sm text-white"
                         />
                    </div>

                    <button 
                        onClick={handleGenerateInvoice}
                        disabled={loadingAi}
                        className="mt-2 w-full flex items-center justify-center gap-2 bg-neutral-700 hover:bg-neutral-600 disabled:opacity-50 text-white py-2 rounded-lg font-medium transition-colors"
                    >
                        <DollarSign size={16} />
                        Generate Invoice
                    </button>
                </div>
            </div>

            {/* Preview Area */}
            <div className="p-6 w-full md:w-2/3 bg-neutral-950/50 relative overflow-hidden flex flex-col">
                {!invoiceData ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-neutral-500 space-y-3">
                        <FileText size={48} className="opacity-20" />
                        <p className="text-sm text-center max-w-xs">
                            Configure settings and click "Generate" to let AI create a detailed invoice for your load plan.
                        </p>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col h-full">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-xs font-mono text-neutral-400 bg-neutral-900/30 px-2 py-1 rounded border border-neutral-700/30">
                                {invoiceData.invoiceNumber}
                            </span>
                            <div className="flex gap-2">
                                <button onClick={handleExportExcel} className="p-1.5 bg-neutral-700/50 hover:bg-neutral-600 text-neutral-100 rounded border border-neutral-600/50" title="Export Excel">
                                    <Download size={16} />
                                </button>
                                <button onClick={handlePrintPDF} className="p-1.5 bg-neutral-700 hover:bg-neutral-600 text-neutral-200 rounded border border-neutral-600" title="Print / PDF">
                                    <Printer size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Invoice Preview Card */}
                        <div className="bg-white text-neutral-900 p-6 rounded shadow-lg text-xs overflow-y-auto max-h-[300px] custom-scrollbar font-mono">
                           <div id="printable-invoice">
                                <div className="header">
                                    <div>
                                        <div className="title">LOGISTICS CO.</div>
                                        <div>123 Shipping Lane</div>
                                        <div>Transport City, TC 90210</div>
                                    </div>
                                    <div className="meta">
                                        <div className="title" style={{fontSize: '18px', marginBottom: '5px'}}>INVOICE</div>
                                        <div>#{invoiceData.invoiceNumber}</div>
                                        <div>{invoiceData.date}</div>
                                    </div>
                                </div>

                                <div style={{marginBottom: '20px'}}>
                                    <strong>Bill To:</strong><br/>
                                    {invoiceData.recipient}
                                </div>

                                <table>
                                    <thead>
                                        <tr>
                                            <th>Description</th>
                                            <th style={{textAlign: 'center'}}>Qty</th>
                                            <th style={{textAlign: 'right'}}>Price</th>
                                            <th style={{textAlign: 'right'}}>Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {invoiceData.items.map((item, i) => (
                                            <tr key={i}>
                                                <td>{item.description}</td>
                                                <td style={{textAlign: 'center'}}>{item.quantity}</td>
                                                <td style={{textAlign: 'right'}}>{item.unitPrice.toFixed(2)}</td>
                                                <td style={{textAlign: 'right'}}>{item.total.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                <div className="totals">
                                    <div className="totals-row">
                                        <span>Subtotal:</span>
                                        <span>{invoiceData.currency} {invoiceData.subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="totals-row">
                                        <span>Tax ({(invoiceData.taxRate * 100).toFixed(0)}%):</span>
                                        <span>{invoiceData.currency} {invoiceData.taxAmount.toFixed(2)}</span>
                                    </div>
                                    <div className="totals-row grand-total">
                                        <span>Total:</span>
                                        <span>{invoiceData.currency} {invoiceData.grandTotal.toFixed(2)}</span>
                                    </div>
                                </div>
                                <div style={{clear: 'both'}}></div>

                                <div className="notes">
                                    {invoiceData.notes}
                                </div>
                           </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* 3. Detailed Truck Plans (Full Width) */}
      <div className="space-y-6" ref={listTopRef}>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-px bg-neutral-700 flex-1"></div>
            <h2 className="text-xl font-semibold flex items-center gap-2 text-white">
                <CheckCircle className="text-neutral-500" size={24} /> 
                Detailed Loading Plan 
                <span className="text-sm font-normal text-neutral-500 ml-2">
                  (Showing {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, totalTrucks)} of {totalTrucks})
                </span>
            </h2>
            <div className="h-px bg-neutral-700 flex-1"></div>
          </div>

          {/* OOG Warning if needed */}
          {results.oogItems.length > 0 && (
             <div className="bg-neutral-800/20 border border-neutral-600/50 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-start md:items-center">
                <div className="p-3 bg-neutral-700/20 rounded-lg shrink-0">
                   <AlertTriangle className="text-neutral-400" size={24} />
                </div>
                <div className="flex-1">
                   <h3 className="text-neutral-300 font-bold">Special Transport Required</h3>
                   <p className="text-neutral-400/70 text-sm mt-1">
                      {results.oogItems.length} item(s) exceed standard truck dimensions or weight limits. 
                      These items require separate handling.
                   </p>
                </div>
                <div className="flex gap-2">
                   {results.oogItems.slice(0,3).map((item, i) => (
                      <span key={i} className="text-xs bg-neutral-900/50 text-neutral-300 px-2 py-1 rounded border border-neutral-800">
                         {item.name}
                      </span>
                   ))}
                   {results.oogItems.length > 3 && (
                      <span className="text-xs text-neutral-400 py-1">+{results.oogItems.length - 3} more</span>
                   )}
                </div>
             </div>
          )}

          {currentTrucks.map((truck, index) => (
            <motion.div
              key={truck.id}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <TruckVisualizer3D truck={truck} />
            </motion.div>
          ))}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8 py-4 border-t border-neutral-800">
              {/* Previous Button */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                aria-disabled={currentPage === 1}
                className={`
                  flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all
                  ${currentPage === 1 
                    ? 'bg-transparent border border-dashed border-slate-700 text-slate-600 cursor-not-allowed opacity-50' 
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700 shadow-sm'}
                `}
              >
                <ChevronLeft size={16} className="mr-1" />
                Previous
              </button>

              {/* Page Numbers */}
              <div className="flex items-center gap-1.5 mx-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    aria-current={currentPage === page ? 'page' : undefined}
                    className={`
                      min-w-[40px] h-10 px-3 py-2 rounded-lg text-sm font-semibold transition-all
                      ${currentPage === page
                        ? 'bg-neutral-700 text-white shadow-lg pointer-events-none ring-1 ring-neutral-600' 
                        : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700 hover:text-white border border-neutral-700/50'}
                    `}
                  >
                    {page}
                  </button>
                ))}
              </div>

              {/* Next Button */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-disabled={currentPage === totalPages}
                className={`
                  flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all
                  ${currentPage === totalPages 
                    ? 'bg-transparent border border-dashed border-slate-700 text-slate-600 cursor-not-allowed opacity-50' 
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700 shadow-sm'}
                `}
              >
                Next
                <ChevronRight size={16} className="ml-1" />
              </button>
            </div>
          )}
      </div>
    </motion.div>
  );
};

export default ResultsDashboard;
