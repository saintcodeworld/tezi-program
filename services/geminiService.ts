import { PackingResult, InvoiceData } from '../types';

interface InvoiceRequestConfig {
  scope: 'all' | number;
  ratePerTruck: number;
  currency: string;
  handlingFee: number;
}

export const generateInvoice = async (result: PackingResult, config: InvoiceRequestConfig): Promise<InvoiceData> => {
  let targetTrucks = result.trucks;
  let scopeDescription = "Full Fleet Transportation";
  
  if (typeof config.scope === 'number') {
    targetTrucks = result.trucks.filter(t => t.id === config.scope);
    scopeDescription = `Truck #${config.scope} Transportation`;
  }

  const truckCount = targetTrucks.length;
  const totalWeight = targetTrucks.reduce((sum, t) => sum + t.totalWeight, 0);
  const totalVolume = targetTrucks.reduce((sum, t) => sum + t.currentVolume, 0);
  
  const items = [];
  
  items.push({
    description: `${scopeDescription} (${truckCount} truck${truckCount > 1 ? 's' : ''})`,
    quantity: truckCount,
    unitPrice: config.ratePerTruck,
    total: truckCount * config.ratePerTruck
  });
  
  items.push({
    description: `Handling & Loading Services (${(totalWeight / 1000).toFixed(1)}t)`,
    quantity: truckCount,
    unitPrice: config.handlingFee,
    total: truckCount * config.handlingFee
  });
  
  if (result.oogItems.length > 0) {
    const oogSurcharge = config.ratePerTruck * 0.3;
    items.push({
      description: `OOG Items Surcharge (${result.oogItems.length} items)`,
      quantity: result.oogItems.length,
      unitPrice: oogSurcharge,
      total: result.oogItems.length * oogSurcharge
    });
  }
  
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const taxRate = 0.1;
  const taxAmount = subtotal * taxRate;
  const grandTotal = subtotal + taxAmount;
  
  const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;
  const date = new Date().toISOString().split('T')[0];
  
  return {
    invoiceNumber,
    date,
    recipient: "Client Company Name",
    currency: config.currency,
    items,
    subtotal,
    taxRate,
    taxAmount,
    grandTotal,
    notes: `Payment due within 30 days. Total cargo: ${(totalWeight / 1000).toFixed(1)} tons, ${totalVolume.toFixed(1)} m³. ${result.oogItems.length > 0 ? 'Special handling required for OOG items.' : ''}`
  };
};
