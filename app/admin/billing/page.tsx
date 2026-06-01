'use client';

import React, { useEffect, useState } from 'react';
import AdminSidebar from '@/components/AdminSidebar';
import { useToast } from '@/context/ToastContext';
import { Search, PlusCircle, Trash2, Download, Eye } from 'lucide-react';
import { jsPDF } from 'jspdf';

interface IBilledItem {
  Iid: number;
  category: string;
  type: string;
  weight: number;
  price: number;
  makingCharges: number;
}

interface IInvoice {
  Bid: number;
  Bdate: string;
  Bcid: string;
  customerName: string;
  customerAddress: string;
  customerPhone: string;
  items: IBilledItem[];
  totalAmount: number;
}

interface IProduct {
  Iid: number;
  category: string;
  type: string;
  weight: number;
  price: number;
  makingCharges: number;
  stock: number;
}

export default function AdminBilling() {
  const [invoices, setInvoices] = useState<IInvoice[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [rates, setRates] = useState({ gold: 0, silver: 0, platinum: 0 });
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<IInvoice | null>(null);
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });
  const { showToast } = useToast();

  // Add Bill state
  const [billForm, setBillForm] = useState({
    Bid: '',
    Bcid: '',
    customerName: '',
    customerAddress: '',
    customerPhone: '',
    Bdate: '',
  });

  const [billItems, setBillItems] = useState<IBilledItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');

  const fetchData = async () => {
    try {
      const [invRes, prodRes, rateRes] = await Promise.all([
        fetch('/api/admin/invoices'),
        fetch('/api/admin/products'),
        fetch('/api/admin/rates'),
      ]);

      const [invs, prods, rts] = await Promise.all([
        invRes.json(),
        prodRes.json(),
        rateRes.json(),
      ]);

      setInvoices(invs.invoices || []);
      setProducts(prods.products || []);
      if (rts.rates) setRates(rts.rates);
    } catch (e) {
      console.error('Error fetching billing data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/invoices?id=${searchId.trim()}`);
      const data = await res.json();
      if (res.ok) {
        setInvoices(data.invoice ? [data.invoice] : []);
      }
    } catch (e) {
      console.error('Error searching invoice', e);
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchId('');
    setLoading(true);
    fetchData();
  };

  const handleAddProductToBill = () => {
    if (!selectedProductId) return;
    const prod = products.find((p) => p.Iid === parseInt(selectedProductId));
    if (!prod) return;

    // Check if product is already added
    if (billItems.some((item) => item.Iid === prod.Iid)) {
      showToast('Product already added to this bill.', 'error');
      return;
    }

    // Calculate dynamic price based on spot rates if it matches metal type
    let price = prod.price;
    const metalType = prod.type.toLowerCase();
    if (metalType === 'gold' && rates.gold > 0) {
      price = prod.weight * rates.gold;
    } else if (metalType === 'silver' && rates.silver > 0) {
      price = prod.weight * rates.silver;
    } else if (metalType === 'platinum' && rates.platinum > 0) {
      price = prod.weight * rates.platinum;
    }

    const newItem: IBilledItem = {
      Iid: prod.Iid,
      category: prod.category,
      type: prod.type,
      weight: prod.weight,
      price: price,
      makingCharges: prod.makingCharges,
    };

    setBillItems([...billItems, newItem]);
    setSelectedProductId('');
  };

  const handleRemoveProductFromBill = (iid: number) => {
    setBillItems(billItems.filter((item) => item.Iid !== iid));
  };

  const billTotalAmount = billItems.reduce((acc, item) => acc + item.price + item.makingCharges, 0);

  const formatCurrency = (amount: number) => `RS ${amount.toLocaleString()}`;

  const handleDownloadPdf = (invoice: IInvoice) => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 40;
    let y = 44;

    const drawFooter = () => {
      doc.setDrawColor(220, 185, 90);
      doc.line(margin, pageHeight - 54, pageWidth - margin, pageHeight - 54);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text('Thank you for shopping with ABDULLAH Jewelers.', pageWidth / 2, pageHeight - 34, { align: 'center' });
    };

    const ensureSpace = (needed: number) => {
      if (y + needed <= pageHeight - 76) return;
      drawFooter();
      doc.addPage();
      y = 44;
    };

    doc.setFillColor(15, 15, 18);
    doc.rect(0, 0, pageWidth, 98, 'F');
    doc.setTextColor(220, 185, 90);
    doc.setFont('times', 'bold');
    doc.setFontSize(24);
    doc.text('ABDULLAH Jewelers', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(210, 210, 210);
    doc.text('Premium Jewelry Invoice', margin, y + 20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(220, 185, 90);
    doc.text(`BILL #${invoice.Bid}`, pageWidth - margin, y + 4, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(210, 210, 210);
    doc.text(new Date(invoice.Bdate).toLocaleString(), pageWidth - margin, y + 22, { align: 'right' });

    y = 126;
    doc.setTextColor(20, 20, 20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('Bill To', margin, y);
    doc.text('Invoice Details', pageWidth - 210, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    y += 18;
    doc.text(invoice.customerName, margin, y);
    doc.text(`Client ID: ${invoice.Bcid}`, pageWidth - 210, y);
    y += 15;
    doc.text(`Phone: ${invoice.customerPhone}`, margin, y);
    doc.text(`Items: ${invoice.items.length}`, pageWidth - 210, y);
    y += 15;
    const addressLines = doc.splitTextToSize(invoice.customerAddress || '-', 250);
    doc.text(addressLines, margin, y);
    y += Math.max(addressLines.length * 13, 22) + 18;

    const tableX = margin;
    const tableWidth = pageWidth - margin * 2;
    const columns = [
      { label: 'Item ID', x: tableX + 10 },
      { label: 'Category', x: tableX + 72 },
      { label: 'Weight', x: tableX + 230, align: 'right' as const },
      { label: 'Metal Price', x: tableX + 335, align: 'right' as const },
      { label: 'Making', x: tableX + 438, align: 'right' as const },
      { label: 'Total', x: tableX + tableWidth - 10, align: 'right' as const },
    ];

    const drawTableHeader = () => {
      doc.setFillColor(15, 15, 18);
      doc.rect(tableX, y, tableWidth, 28, 'F');
      doc.setTextColor(220, 185, 90);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      columns.forEach((col) => doc.text(col.label, col.x, y + 18, { align: col.align || 'left' }));
      y += 28;
    };

    drawTableHeader();

    invoice.items.forEach((item, index) => {
      ensureSpace(36);
      if (y === 44) drawTableHeader();

      if (index % 2 === 0) {
        doc.setFillColor(248, 248, 248);
        doc.rect(tableX, y, tableWidth, 30, 'F');
      }

      doc.setTextColor(35, 35, 35);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(String(item.Iid), columns[0].x, y + 19);
      doc.text(`${item.category} (${item.type})`, columns[1].x, y + 19, { maxWidth: 145 });
      doc.text(`${item.weight}g`, columns[2].x, y + 19, { align: 'right' });
      doc.text(formatCurrency(item.price), columns[3].x, y + 19, { align: 'right' });
      doc.text(formatCurrency(item.makingCharges), columns[4].x, y + 19, { align: 'right' });
      doc.setFont('helvetica', 'bold');
      doc.text(formatCurrency(item.price + item.makingCharges), columns[5].x, y + 19, { align: 'right' });
      y += 30;
    });

    ensureSpace(72);
    y += 18;
    doc.setDrawColor(220, 185, 90);
    doc.line(pageWidth - 245, y, pageWidth - margin, y);
    y += 22;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(20, 20, 20);
    doc.text('Invoice Total', pageWidth - 245, y);
    doc.setFontSize(15);
    doc.setTextColor(160, 120, 28);
    doc.text(formatCurrency(invoice.totalAmount), pageWidth - margin, y, { align: 'right' });

    drawFooter();
    doc.save(`ABDULLAH-jewelers-bill-${invoice.Bid}.pdf`);
  };

  const handleCreateBill = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg({ text: '', type: '' });
    if (billItems.length === 0) {
      setStatusMsg({ text: 'Please add at least one item to the bill.', type: 'error' });
      showToast('Please add at least one item to the bill.', 'error');
      return;
    }

    try {
      const payload = {
        Bid: parseInt(billForm.Bid),
        Bdate: billForm.Bdate ? new Date(billForm.Bdate) : new Date(),
        Bcid: billForm.Bcid,
        customerName: billForm.customerName,
        customerAddress: billForm.customerAddress,
        customerPhone: billForm.customerPhone,
        items: billItems,
        totalAmount: billTotalAmount,
      };

      const res = await fetch('/api/admin/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setStatusMsg({ text: 'Invoice generated successfully!', type: 'success' });
        showToast('Invoice generated successfully.', 'success');
        setBillForm({ Bid: '', Bcid: '', customerName: '', customerAddress: '', customerPhone: '', Bdate: '' });
        setBillItems([]);
        fetchData(); // Refresh lists
      } else {
        setStatusMsg({ text: data.error || 'Failed to create invoice', type: 'error' });
        showToast(data.error || 'Failed to create invoice.', 'error');
      }
    } catch {
      setStatusMsg({ text: 'Error generating invoice', type: 'error' });
      showToast('Error generating invoice.', 'error');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#050507]">
      <AdminSidebar />
      <main className="flex-1 p-8 md:p-12 overflow-y-auto max-w-7xl">
        <div className="mb-10">
          <h1 className="text-3xl font-serif font-bold text-gold-gradient tracking-wide">
            Billing &amp; Invoices
          </h1>
          <p className="text-gray-500 text-sm mt-1">Issue customer bills and print transaction receipts</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Invoice Form */}
          <div className="glass-gold rounded-xl p-6 h-fit space-y-6">
            <div>
              <h2 className="text-lg font-serif font-bold text-white tracking-wide mb-2 flex items-center space-x-2">
                <PlusCircle className="h-5 w-5 text-gold" />
                <span>Generate Invoice</span>
              </h2>
              <p className="text-xs text-gray-500">Calculated automatically using current metal rates</p>
            </div>

            {statusMsg.text && (
              <div className={`p-3 rounded text-xs text-center ${statusMsg.type === 'success' ? 'bg-green-500/10 border border-green-500/20 text-green-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'}`}>
                {statusMsg.text}
              </div>
            )}

            <form onSubmit={handleCreateBill} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Bill ID (Unique)</label>
                  <input type="number" required value={billForm.Bid} onChange={(e) => setBillForm({ ...billForm, Bid: e.target.value })} placeholder="e.g. 501"
                    className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Billing Date</label>
                  <input type="date" value={billForm.Bdate} onChange={(e) => setBillForm({ ...billForm, Bdate: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
                </div>
              </div>

              <div className="border-t border-white/5 pt-4">
                <p className="text-xs font-semibold text-gold mb-3 uppercase tracking-wider">Customer Details</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Customer ID</label>
                    <input type="text" required value={billForm.Bcid} onChange={(e) => setBillForm({ ...billForm, Bcid: e.target.value })} placeholder="e.g. CUST01"
                      className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Phone Number</label>
                    <input type="text" required value={billForm.customerPhone} onChange={(e) => setBillForm({ ...billForm, customerPhone: e.target.value })} placeholder="Phone"
                      className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Full Name</label>
                    <input type="text" required value={billForm.customerName} onChange={(e) => setBillForm({ ...billForm, customerName: e.target.value })} placeholder="Customer Name"
                      className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Address</label>
                    <input type="text" required value={billForm.customerAddress} onChange={(e) => setBillForm({ ...billForm, customerAddress: e.target.value })} placeholder="Address"
                      className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/5 pt-4">
                <p className="text-xs font-semibold text-gold mb-3 uppercase tracking-wider">Select Item</p>
                <div className="flex space-x-2">
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="flex-1 bg-black border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none"
                  >
                    <option value="">-- Choose Product --</option>
                    {products.filter((p) => p.stock > 0).map((p) => (
                      <option key={p.Iid} value={p.Iid}>
                        {p.Iid} - {p.category} ({p.weight}g {p.type})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddProductToBill}
                    className="px-4 py-2 bg-gold/10 hover:bg-gold/20 text-gold border border-gold/20 text-xs font-bold uppercase rounded"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Items List in Bill */}
              {billItems.length > 0 && (
                <div className="border-t border-white/5 pt-4 space-y-2">
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">Billed Items</p>
                  {billItems.map((item) => (
                    <div key={item.Iid} className="flex justify-between items-center bg-black/30 border border-white/5 p-2 rounded text-xs">
                      <div>
                        <p className="text-white font-semibold">{item.category}</p>
                        <p className="text-gray-500">{item.weight}g • RS {item.price.toLocaleString()} + MC RS {item.makingCharges.toLocaleString()}</p>
                      </div>
                      <button type="button" onClick={() => handleRemoveProductFromBill(item.Iid)} className="text-red-400 hover:text-red-300 p-1">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <div className="flex justify-between items-baseline pt-2">
                    <span className="text-xs text-gray-400">Grand Total:</span>
                    <span className="text-lg font-bold text-gold font-mono">RS {billTotalAmount.toLocaleString()}</span>
                  </div>
                </div>
              )}

              <button type="submit"
                className="w-full mt-4 gold-gradient text-black font-bold text-xs tracking-widest uppercase py-3.5 rounded hover:opacity-90 transition-opacity">
                Generate Bill
              </button>
            </form>
          </div>

          {/* List and Invoice View */}
          <div className="lg:col-span-2 space-y-6">
            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="glass-gold rounded-xl p-4 flex items-center space-x-3">
              <Search className="h-5 w-5 text-gray-500 shrink-0" />
              <input
                type="number"
                placeholder="Search invoices by Bill ID..."
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                className="flex-1 bg-transparent border-0 text-sm text-white placeholder:text-gray-600 focus:outline-none"
              />
              <button type="submit" className="text-xs text-gold border border-gold/30 hover:bg-gold/10 px-4 py-2 rounded transition-all">
                Search
              </button>
              {searchId && (
                <button type="button" onClick={handleClearSearch} className="text-xs text-gray-500 hover:text-white px-2 py-2">
                  Clear
                </button>
              )}
            </form>

            {/* Invoices List */}
            <div className="glass-gold rounded-xl overflow-hidden">
              <div className="p-5 border-b border-white/5 flex items-center justify-between">
                <h3 className="text-base font-serif font-bold text-white tracking-wide">Issued Invoices</h3>
                <span className="text-xs text-gray-500 font-mono">{invoices.length} Bills Generated</span>
              </div>
              {loading ? (
                <div className="text-center py-16">
                  <div className="inline-block h-6 w-6 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/5 text-gray-500 text-[10px] uppercase tracking-wider bg-white/2">
                        <th className="py-4 px-5">Bill ID</th>
                        <th className="py-4 px-5">Customer</th>
                        <th className="py-4 px-5">Date</th>
                        <th className="py-4 px-5 text-right">Items Count</th>
                        <th className="py-4 px-5 text-right">Grand Total</th>
                        <th className="py-4 px-5 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm text-gray-300">
                      {invoices.map((inv) => (
                        <tr key={inv.Bid} className="hover:bg-white/2 transition-colors">
                          <td className="py-4 px-5 font-mono text-gold font-bold">{inv.Bid}</td>
                          <td className="py-4 px-5">
                            <div>
                              <p className="text-white font-semibold">{inv.customerName}</p>
                              <p className="text-[10px] text-gray-500">{inv.Bcid}</p>
                            </div>
                          </td>
                          <td className="py-4 px-5 text-xs">
                            {new Date(inv.Bdate).toLocaleDateString()}
                          </td>
                          <td className="py-4 px-5 text-right font-mono">{inv.items.length}</td>
                          <td className="py-4 px-5 text-right font-mono text-gold font-bold">
                            RS {inv.totalAmount.toLocaleString()}
                          </td>
                          <td className="py-4 px-5">
                            <div className="flex justify-center space-x-2">
                              <button
                                onClick={() => setSelectedInvoice(inv)}
                                className="p-1.5 text-gray-400 hover:text-gold hover:bg-white/5 rounded transition-colors"
                                title="View Bill"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {invoices.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-gray-500">
                            No invoices found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Selected Invoice Details Modal / Box */}
            {selectedInvoice && (
              <div className="glass-gold rounded-xl p-6 md:p-8 space-y-6 relative border border-gold/40 animate-fade-in">
                <button
                  onClick={() => setSelectedInvoice(null)}
                  className="absolute top-4 right-4 text-xs text-gray-500 hover:text-white"
                >
                  ✕ Close Detail
                </button>

                <div className="flex justify-between items-start border-b border-white/5 pb-4">
                  <div>
                    <h4 className="text-lg font-serif font-bold text-white tracking-wide">
                      Invoice details
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">Receipt for Bill ID: <span className="font-mono text-gold font-bold">#{selectedInvoice.Bid}</span></p>
                  </div>
                  <button
                    onClick={() => handleDownloadPdf(selectedInvoice)}
                    className="flex items-center space-x-1 text-xs text-gold border border-gold/30 hover:bg-gold/10 px-3 py-1.5 rounded transition-all"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PDF</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-6 text-xs">
                  <div>
                    <p className="text-gray-500 uppercase tracking-wider mb-1">Customer Address</p>
                    <p className="text-white font-semibold">{selectedInvoice.customerName}</p>
                    <p className="text-gray-400 mt-0.5">{selectedInvoice.customerAddress}</p>
                    <p className="text-gray-400 mt-0.5">Phone: {selectedInvoice.customerPhone}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-500 uppercase tracking-wider mb-1">Date</p>
                    <p className="text-white font-semibold">{new Date(selectedInvoice.Bdate).toLocaleString()}</p>
                    <p className="text-gray-500 uppercase tracking-wider mt-3 mb-1">Client ID</p>
                    <p className="text-gold font-mono font-bold">{selectedInvoice.Bcid}</p>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-4">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-gray-500 uppercase tracking-wider border-b border-white/5">
                        <th className="pb-2">Item ID</th>
                        <th className="pb-2">Category</th>
                        <th className="pb-2 text-right">Weight</th>
                        <th className="pb-2 text-right">Metal Price</th>
                        <th className="pb-2 text-right">Making Charges</th>
                        <th className="pb-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-gray-300">
                      {selectedInvoice.items.map((item) => (
                        <tr key={item.Iid}>
                          <td className="py-2.5 font-mono text-gold font-bold">{item.Iid}</td>
                          <td className="py-2.5 text-white font-semibold">{item.category}</td>
                          <td className="py-2.5 text-right font-mono">{item.weight}g</td>
                          <td className="py-2.5 text-right font-mono">RS {item.price.toLocaleString()}</td>
                          <td className="py-2.5 text-right font-mono">RS {item.makingCharges.toLocaleString()}</td>
                          <td className="py-2.5 text-right font-mono text-white font-bold">
                            RS {(item.price + item.makingCharges).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end border-t border-gold/15 pt-4">
                  <div className="text-right space-y-1">
                    <p className="text-xs text-gray-500">Invoice Total Amount</p>
                    <p className="text-2xl font-serif font-bold text-gold font-mono">RS {selectedInvoice.totalAmount.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
