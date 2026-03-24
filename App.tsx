
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as XLSX from 'xlsx';
import { Upload, Settings, Package, Layout, Ruler, Weight, Calculator, LogOut, Download, Info } from 'lucide-react';
import { optimizeLoad } from './services/packingAlgorithm';
import { AlgorithmMode, DimensionUnit, WeightUnit } from './types';
import ResultsDashboard from './components/ResultsDashboard';
import AuthPage from './components/AuthPage';
import { DEMO_DATA } from './constants';
import { useAuthStore } from './store/authStore';
import { useAppStore } from './store/appStore';

const App: React.FC = () => {
  const { user, loading: authLoading, signOut, initialize } = useAuthStore();
  const { 
    mode, dimUnit, weightUnit, rawData, results, error,
    setMode, setDimUnit, setWeightUnit, setRawData, setResults, setError
  } = useAppStore();
  
  const [unitNotification, setUnitNotification] = React.useState<string | null>(null);

  useEffect(() => {
    initialize();
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <Package size={48} className="text-neutral-500" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const handleCalculate = () => {
    if (!rawData || rawData.length === 0) {
      setError('Please upload a packing list or load demo data first.');
      return;
    }

    console.log('🚀 Starting calculation with:');
    console.log('  Dimension Unit:', dimUnit);
    console.log('  Weight Unit:', weightUnit);
    console.log('  Mode:', mode);
    console.log('  Raw data sample:', rawData[0]);

    try {
      const optimizationResults = optimizeLoad(rawData, mode, dimUnit, weightUnit);
      console.log('✅ Optimization complete:', {
        trucks: optimizationResults.trucks.length,
        oogItems: optimizationResults.oogItems.length,
        unpackedItems: optimizationResults.unpackedItems.length
      });
      setResults(optimizationResults);
    } catch (err) {
      setError('Optimization failed. Please check data validity.');
      console.error('❌ Optimization error:', err);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        console.log('📦 Parsed Excel data:', data);
        console.log('📋 Column names:', data[0] ? Object.keys(data[0]) : 'No data');
        
        if (!data || data.length === 0) {
          setError('Excel file appears to be empty. Please add items to the sheet.');
          return;
        }

        const firstRow = data[0];
        const sampleL = firstRow?.L || firstRow?.l || firstRow?.length || firstRow?.Length || 0;
        const sampleW = firstRow?.W || firstRow?.w || firstRow?.width || firstRow?.Width || 0;
        const sampleH = firstRow?.H || firstRow?.h || firstRow?.height || firstRow?.Height || 0;
        
        let detectedUnit = DimensionUnit.M;
        let unitMessage = '';
        
        if (sampleL > 100 || sampleW > 100 || sampleH > 100) {
          detectedUnit = DimensionUnit.MM;
          unitMessage = 'Auto-detected: Millimeters (mm)';
          console.log('🔍 Auto-detected unit: MILLIMETERS (values > 100)');
        } else if (sampleL > 10 || sampleW > 10 || sampleH > 10) {
          detectedUnit = DimensionUnit.CM;
          unitMessage = 'Auto-detected: Centimeters (cm)';
          console.log('🔍 Auto-detected unit: CENTIMETERS (values 10-100)');
        } else {
          detectedUnit = DimensionUnit.M;
          unitMessage = 'Auto-detected: Meters (m)';
          console.log('🔍 Auto-detected unit: METERS (values < 10)');
        }
        
        setDimUnit(detectedUnit);
        setRawData(data);
        setError(null);
        setUnitNotification(`${data.length} items loaded • ${unitMessage}`);
        
        setTimeout(() => setUnitNotification(null), 5000);
      } catch (err) {
        setError('Failed to parse Excel file. Please ensure it has columns: Description, Qty, L, W, H, WEIGHT');
        console.error('Excel parsing error:', err);
      }
    };
    reader.readAsBinaryString(file);
  };

  const loadDemoData = () => {
    setRawData(DEMO_DATA);
    setDimUnit(DimensionUnit.M);
    setWeightUnit(WeightUnit.KG);
    setError(null);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      { N: 1, Description: 'Industrial Pump', Qty: 4, L: 1.2, W: 1.0, H: 1.1, WEIGHT: 1200 },
      { N: 2, Description: 'Steel Pipes Bundle', Qty: 10, L: 6.0, W: 0.5, H: 0.5, WEIGHT: 1500 },
      { N: 3, Description: 'Electronic Parts Box', Qty: 50, L: 0.4, W: 0.3, H: 0.3, WEIGHT: 20 },
      { N: 4, Description: 'Heavy Machinery Part', Qty: 2, L: 2.0, W: 2.0, H: 1.5, WEIGHT: 4000 },
      { N: 5, Description: 'Light Insulation Roll', Qty: 20, L: 1.0, W: 0.6, H: 0.6, WEIGHT: 15 },
    ];
    
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Packing List');
    XLSX.writeFile(wb, 'PACKING_LIST_TEMPLATE.xlsx');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-neutral-950 text-neutral-100 font-sans p-6 md:p-12"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        
        <motion.header 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-neutral-700 pb-6 gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-neutral-200 to-neutral-400 bg-clip-text text-transparent">
              Logistics Load Optimizer
            </h1>
            <p className="text-neutral-400 mt-1">Smart 3D packing & truck estimation</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 bg-neutral-800 rounded-full border border-neutral-700">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              <span className="text-xs font-mono text-neutral-300">System Ready</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-neutral-100 rounded-full border border-neutral-700 transition-colors text-sm"
            >
              <LogOut size={16} />
              Sign Out
            </motion.button>
          </div>
        </motion.header>

        <motion.section 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-neutral-900 rounded-2xl p-6 shadow-xl border border-neutral-800"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
            
            {/* File Upload */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-neutral-300">Upload Packing List (Excel)</label>
                <button
                  onClick={handleDownloadTemplate}
                  className="flex items-center gap-1 text-xs text-neutral-400 hover:text-neutral-200 transition-colors"
                  type="button"
                >
                  <Download size={14} />
                  Template
                </button>
              </div>
              <div className="relative group">
                <input 
                  type="file" 
                  accept=".xlsx, .xls" 
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="flex items-center gap-3 px-4 py-3 bg-neutral-800 rounded-lg group-hover:bg-neutral-700 transition-colors border border-neutral-700 border-dashed">
                  <Upload size={20} className="text-neutral-400" />
                  <div className="flex-1">
                    <span className="text-sm text-neutral-300">
                      {rawData ? `✓ ${rawData.length} items loaded` : 'Choose File...'}
                    </span>
                    {!rawData && (
                      <p className="text-xs text-neutral-500 mt-0.5">Columns: Description, Qty, L, W, H, WEIGHT</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Stackable Toggle */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-neutral-300 flex items-center gap-2">
                <Layout size={16} /> Stacking Logic
              </label>
              <div className="flex bg-neutral-800 rounded-lg p-1 border border-neutral-700">
                <button
                  onClick={() => setMode(AlgorithmMode.STACKABLE)}
                  className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                    mode === AlgorithmMode.STACKABLE ? 'bg-neutral-700 text-white shadow' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  On (3D)
                </button>
                <button
                  onClick={() => setMode(AlgorithmMode.NON_STACKABLE)}
                  className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                    mode === AlgorithmMode.NON_STACKABLE ? 'bg-neutral-700 text-white shadow' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Off (2D)
                </button>
              </div>
            </div>

            {/* Unit Settings */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-neutral-300 flex items-center gap-2">
                <Ruler size={16} /> Dimensions Unit
              </label>
              <select 
                value={dimUnit} 
                onChange={(e) => setDimUnit(e.target.value as DimensionUnit)}
                className="w-full bg-neutral-800 border border-neutral-700 text-neutral-100 text-sm rounded-lg focus:ring-neutral-500 focus:border-neutral-500 block p-2.5"
              >
                <option value={DimensionUnit.M}>Meters (m)</option>
                <option value={DimensionUnit.CM}>Centimeters (cm)</option>
                <option value={DimensionUnit.MM}>Millimeters (mm)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-neutral-300 flex items-center gap-2">
                <Weight size={16} /> Weight Unit
              </label>
              <select 
                value={weightUnit} 
                onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
                className="w-full bg-neutral-800 border border-neutral-700 text-neutral-100 text-sm rounded-lg focus:ring-neutral-500 focus:border-neutral-500 block p-2.5"
              >
                <option value={WeightUnit.KG}>Kilograms (kg)</option>
                <option value={WeightUnit.TON}>Tons (t)</option>
              </select>
            </div>

          </div>

           {/* Actions Row */}
           <div className="mt-8 flex flex-col md:flex-row justify-between items-center gap-6 border-t border-neutral-700 pt-6">
             <div className="text-xs text-neutral-400 flex flex-col gap-1">
                <p className="flex items-center gap-2"><Package size={14} /> Logic enforces heavy items at bottom.</p>
                <p className="flex items-center gap-2"><Settings size={14} /> Standard Truck: 13.60m x 2.44m x 2.80m (23T)</p>
                {rawData && (
                  <p className="flex items-center gap-2 text-emerald-400">
                    <Info size={14} /> {rawData.length} rows loaded - Ready to calculate
                  </p>
                )}
             </div>
             
             <div className="flex items-center gap-4 w-full md:w-auto">
                 <button onClick={loadDemoData} className="whitespace-nowrap text-sm text-neutral-400 hover:text-neutral-200 underline">
                    Load Demo Data
                  </button>
                 
                 <motion.button 
                    onClick={handleCalculate}
                    disabled={!rawData}
                    whileHover={{ scale: rawData ? 1.02 : 1 }}
                    whileTap={{ scale: rawData ? 0.98 : 1 }}
                    className="w-full md:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-neutral-700 hover:bg-neutral-600 disabled:bg-neutral-900 disabled:text-neutral-600 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-all shadow-lg"
                 >
                    <Calculator size={20} />
                    Calculate Load Plan
                 </motion.button>
             </div>
           </div>
        </motion.section>

        <AnimatePresence>
          {unitNotification && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 bg-neutral-800 border border-neutral-600 rounded-lg text-neutral-200 flex items-center gap-3 shadow-lg"
            >
              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
              <Info size={16} className="text-neutral-400" />
              {unitNotification}
            </motion.div>
          )}
          
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 bg-neutral-800/50 border border-neutral-600/50 rounded-lg text-neutral-200 flex items-center gap-3"
            >
              <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {results ? (
            <ResultsDashboard key="results" results={results} />
          ) : !error ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="text-center py-20 text-neutral-600 border-2 border-dashed border-neutral-800 rounded-2xl bg-neutral-900/20"
            >
              <motion.div 
                animate={{ 
                  y: [0, -10, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-neutral-800 mb-4"
              >
                <Package size={32} className="opacity-50" />
              </motion.div>
              <h3 className="text-xl font-medium text-neutral-300">Ready to Optimize</h3>
              <p className="max-w-md mx-auto mt-2 text-sm">
                Upload your packing list above, verify unit settings, and click "Calculate Load Plan" to generate the 3D packing solution.
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default App;
