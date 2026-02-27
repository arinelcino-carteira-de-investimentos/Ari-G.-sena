import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Package, Search, X, Printer, Camera, Users, DollarSign, FileText, Plus, ArrowLeft, CreditCard, Banknote, QrCode, UserPlus, Calculator } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Html5Qrcode } from 'html5-qrcode';
import CaixaControl from './CaixaControl';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function PDV({ saleToEdit, onClearEdit, onBack }: { saleToEdit?: any, onClearEdit?: () => void, onBack?: () => void }) {
  const [items, setItems] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [showItemModal, setShowItemModal] = useState(false);
  const [lastSale, setLastSale] = useState<any>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [clientSearch, setClientSearch] = useState('');
  const [showClientResults, setShowClientResults] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [clientes, setClientes] = useState<any[]>([]);
  const [selectedCliente, setSelectedCliente] = useState<any>(null);
  const [total, setTotal] = useState(0);
  const [payments, setPayments] = useState({
    dinheiro: 0,
    cartao_vista: 0,
    cartao_prazo: 0,
    pix: 0,
    crediario: 0
  });
  const [totalPaid, setTotalPaid] = useState(0);
  const [change, setChange] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  
  // New state for the layout
  const [quantity, setQuantity] = useState(1);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [currentProduct, setCurrentProduct] = useState<any>(null);
  
  const [isPaymentMode, setIsPaymentMode] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<keyof typeof payments>('dinheiro');
  const [paymentInput, setPaymentInput] = useState('');
  const [showCaixaControl, setShowCaixaControl] = useState(false);

  // New Customer Modal State
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [newClientData, setNewClientData] = useState({ nome: '', cpf_cnpj: '', celular: '' });

  const handleSaveNewClient = async () => {
    if (!newClientData.nome) return alert('Nome é obrigatório');
    
    const res = await fetch('/api/clientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newClientData)
    });

    if (res.ok) {
      const savedClient = await res.json();
      setClientes([...clientes, savedClient]);
      setSelectedCliente(savedClient);
      setClientSearch('');
      setShowNewClientModal(false);
      setNewClientData({ nome: '', cpf_cnpj: '', celular: '' });
    } else {
      alert('Erro ao salvar cliente');
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let html5QrCode: Html5Qrcode | null = null;

    if (isScanning && showItemModal) {
      html5QrCode = new Html5Qrcode("reader");
      const config = { fps: 10, qrbox: { width: 250, height: 150 } };

      html5QrCode.start(
        { facingMode: "environment" },
        config,
        (decodedText) => {
          const product = products.find(p => p.codigo_barras === decodedText);
          if (product) {
            addItem(product);
            setIsScanning(false);
            setShowItemModal(false);
          }
        },
        () => {} // ignore errors
      ).catch((err) => {
        console.error("Error starting scanner", err);
        setIsScanning(false);
      });
    }

    return () => {
      if (html5QrCode) {
        if (html5QrCode.isScanning) {
          html5QrCode.stop().catch(err => console.error("Error stopping scanner", err));
        }
      }
    };
  }, [isScanning, showItemModal, products]);

  useEffect(() => {
    if (saleToEdit) {
      setItems(saleToEdit.itens.map((it: any) => ({
        ...it,
        id: it.id_produto,
        preco_venda_vista: it.preco_unitario
      })));
      setObservacoes(saleToEdit.observacoes || '');
      if (saleToEdit.id_cliente) {
        setSelectedCliente({ id: saleToEdit.id_cliente, nome: saleToEdit.cliente_nome });
      }
      setPayments({
        dinheiro: 0,
        cartao_vista: 0,
        cartao_prazo: 0,
        pix: 0,
        crediario: 0
      });
    }
  }, [saleToEdit]);

  useEffect(() => {
    fetch('/api/produtos').then(res => res.json()).then(setProducts);
    fetch('/api/clientes').then(res => res.json()).then(setClientes);
  }, []);

  useEffect(() => {
    const t = items.reduce((acc, item) => acc + (item.preco_venda_vista * item.quantidade), 0);
    setTotal(t);
  }, [items]);

  useEffect(() => {
    const tp = (Object.values(payments) as number[]).reduce((acc, val) => acc + val, 0);
    setTotalPaid(tp);
    setChange(Math.max(0, tp - total));
  }, [payments, total]);

  const addItem = (product: any, qty: number = 1) => {
    const existing = items.find(i => i.id === product.id);
    if (existing) {
      setItems(items.map(i => i.id === product.id ? { ...i, quantidade: i.quantidade + qty } : i));
    } else {
      setItems([...items, { ...product, quantidade: qty }]);
    }
    setSearch('');
    setBarcodeInput('');
    setCurrentProduct(product);
    setQuantity(1);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleAddPayment = () => {
    const val = parseFloat(paymentInput);
    if (!isNaN(val) && val > 0) {
      const otherPaymentsTotal = Object.entries(payments)
        .filter(([k]) => k !== selectedPaymentMethod)
        .reduce((acc, [_, v]) => acc + (v as number), 0);
      
      const maxAllowed = Math.max(0, total - otherPaymentsTotal);
      const newValue = Math.min(payments[selectedPaymentMethod] + val, maxAllowed);

      setPayments(prev => ({
        ...prev,
        [selectedPaymentMethod]: newValue
      }));
      setPaymentInput('');
    }
  };

  const handleFinalize = async () => {
    if (items.length === 0) return alert('Adicione itens à venda');
    if (totalPaid < total) return alert('O valor pago é insuficiente');
    
    const pagamentosList = [];
    if (payments.dinheiro > 0) pagamentosList.push({ tipo: 'DINHEIRO', valor: payments.dinheiro - change });
    if (payments.cartao_vista > 0) pagamentosList.push({ tipo: 'CARTAO_VISTA', valor: payments.cartao_vista });
    if (payments.cartao_prazo > 0) pagamentosList.push({ tipo: 'CARTAO_PRAZO', valor: payments.cartao_prazo });
    if (payments.pix > 0) pagamentosList.push({ tipo: 'PIX', valor: payments.pix });
    if (payments.crediario > 0) {
      if (!selectedCliente) return alert('Selecione um cliente para venda no crediário');
      pagamentosList.push({ 
        tipo: 'CREDIARIO', 
        valor: payments.crediario,
        vencimento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });
    }

    const saleData = {
      id_cliente: selectedCliente?.id || null,
      total_bruto: total,
      total_desconto: 0,
      total_liquido: total,
      observacoes,
      itens: items.map(i => ({
        id_produto: i.id,
        quantidade: i.quantidade,
        preco_unitario: i.preco_venda_vista,
        total_liquido: i.preco_venda_vista * i.quantidade
      })),
      pagamentos: pagamentosList
    };

    const res = await fetch('/api/vendas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(saleData)
    });

    if (res.ok) {
      const data = await res.json();
      setLastSale({ 
        ...saleData, 
        numero_venda: data.numero_venda, 
        data_hora: new Date().toLocaleString(), 
        cliente: selectedCliente,
        change: change
      });
      setShowReceipt(true);
      setItems([]);
      setSelectedCliente(null);
      setClientSearch('');
      setObservacoes('');
      setPayments({
        dinheiro: 0,
        cartao_vista: 0,
        cartao_prazo: 0,
        pix: 0,
        crediario: 0
      });
      setCurrentProduct(null);
    }
  };

  const handleBarcodeSearch = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && barcodeInput) {
      const exactMatch = products.find(p => p.codigo_barras === barcodeInput || p.id === barcodeInput);
      if (exactMatch) {
        addItem(exactMatch, quantity);
      } else {
        const descMatch = products.find(p => p.descricao.toLowerCase().includes(barcodeInput.toLowerCase()));
        if (descMatch) {
          addItem(descMatch, quantity);
        } else {
          alert('Produto não encontrado');
        }
      }
    }
  };

  const handleClearEdit = () => {
    if (onClearEdit) {
      onClearEdit();
      setItems([]);
      setSelectedCliente(null);
      setObservacoes('');
      setCurrentProduct(null);
    }
  };

  const handlePrintReceipt = () => {
    const printContent = document.getElementById('receipt-content');
    if (!printContent) return;

    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Recibo de Venda #${lastSale?.numero_venda}</title>
          <style>
            body { font-family: 'Courier New', Courier, monospace; padding: 20px; font-size: 12px; color: #000; }
            .text-center { text-align: center; }
            .font-bold { font-weight: bold; }
            .font-black { font-weight: 900; }
            .text-lg { font-size: 16px; }
            .text-xs { font-size: 10px; }
            .text-\\[10px\\] { font-size: 10px; }
            .uppercase { text-transform: uppercase; }
            .border-b { border-bottom: 1px dashed #ccc; }
            .border-t { border-top: 1px dashed #ccc; }
            .pb-4 { padding-bottom: 16px; }
            .pt-4 { padding-top: 16px; }
            .pt-2 { padding-top: 8px; }
            .pt-6 { padding-top: 24px; }
            .mb-1 { margin-bottom: 4px; }
            .space-y-1 > * + * { margin-top: 4px; }
            .space-y-2 > * + * { margin-top: 8px; }
            .space-y-6 > * + * { margin-top: 24px; }
            .flex { display: flex; }
            .justify-between { justify-content: space-between; }
            @media print { @page { margin: 0; } body { margin: 1cm; } }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const isCaixaLivre = items.length === 0;

  return (
    <div className="h-full flex flex-col bg-slate-50 font-sans overflow-hidden">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200 shadow-sm z-10">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="flex items-center gap-2 px-4 py-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600 hover:text-slate-900 font-bold">
            <ArrowLeft size={20} />
            Voltar ao Dashboard
          </button>
          <div className="h-6 w-px bg-slate-200 mx-2"></div>
          <h1 className="text-2xl font-bold text-slate-900">PDV - Ponto de Venda</h1>
          <span className="text-sm text-slate-500">{isCaixaLivre ? "Caixa Livre" : "Caixa Ocupado"}</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowCaixaControl(true)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors text-slate-700 font-bold border border-slate-200"
          >
            <Calculator size={20} />
            Controle de Caixa
          </button>
          <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold">
            AD
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-slate-900">Admin Sistema</p>
            <p className="text-xs text-slate-500">Operador Master</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 flex gap-6 overflow-hidden">
        {/* Left Column */}
        <div className="flex-1 flex flex-col gap-4 overflow-hidden">
          {/* Status Bar */}
          <div className="bg-emerald-600 text-white rounded-xl flex items-center justify-between px-6 py-3 shadow-sm">
            <div className="flex items-center gap-4">
              <div className={cn("px-4 py-1 rounded-full text-sm font-bold", isCaixaLivre ? "bg-emerald-500" : "bg-rose-500")}>
                {isCaixaLivre ? "CAIXA LIVRE" : "CAIXA OCUPADO"}
              </div>
              <span className="text-sm">Vendedor: Admin Sistema</span>
            </div>
            <div className="text-xl font-bold tracking-widest">{currentTime}</div>
          </div>

          {/* Table Area */}
          <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">QTD</th>
                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">DESCRIÇÃO</th>
                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">VALOR UNIT.</th>
                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">TOTAL</th>
                    <th className="px-4 py-3 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-slate-600">{item.quantidade}</td>
                      <td className="px-4 py-3 font-medium text-slate-700 uppercase">{item.descricao}</td>
                      <td className="px-4 py-3 text-right text-slate-600">R$ {item.preco_venda_vista.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right text-slate-600">R$ {(item.preco_venda_vista * item.quantidade).toFixed(2)}</td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => removeItem(idx)} className="text-rose-500 hover:text-rose-700 font-bold">×</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-slate-100 px-4 py-3 flex justify-between items-center text-sm text-slate-600 border-t border-slate-200">
              <span>Vendedor: Admin</span>
              <span>Qtd. Items: {items.length}</span>
            </div>
          </div>

          {/* Barcode Input Area (Only in cart mode) */}
          {!isPaymentMode && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-900 mb-1 uppercase">Código Barras</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg text-lg outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                    placeholder="Digite ou escaneie"
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    onKeyDown={handleBarcodeSearch}
                    autoFocus
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">F3 - Pesquisa por descrição</span>
                </div>
                <div className="w-24">
                  <label className="block text-xs font-bold text-slate-900 mb-1 uppercase">QTD</label>
                  <input 
                    type="number" 
                    min="1"
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg text-lg outline-none focus:border-emerald-500 text-center"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  />
                </div>
                <div className="w-32">
                  <label className="block text-xs font-bold text-slate-900 mb-1 uppercase">Valor Unitário</label>
                  <input 
                    type="text" 
                    readOnly
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg text-lg bg-slate-50 text-slate-500 text-right"
                    value={currentProduct ? currentProduct.preco_venda_vista.toFixed(2) : "0,00"}
                  />
                </div>
              </div>
              <button 
                onClick={() => {
                  if (currentProduct) addItem(currentProduct, quantity);
                }}
                className="w-full mt-4 bg-emerald-600 text-white font-bold py-3 rounded-lg hover:bg-emerald-700 transition-colors uppercase"
              >
                Adicionar Produto
              </button>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="w-[400px] flex flex-col gap-4 overflow-y-auto">
          {!isPaymentMode ? (
            <>
              {/* Banner */}
              <div className="bg-emerald-100 text-emerald-800 font-bold text-center py-3 rounded-xl border border-emerald-200">
                Sem mensalidade
              </div>

              {/* Customer Selection */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 relative">
                <label className="block text-xs font-bold text-slate-900 mb-2 uppercase">Cliente</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input 
                      type="text" 
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-emerald-500"
                      placeholder="Buscar cliente..."
                      value={selectedCliente ? selectedCliente.nome : clientSearch}
                      onChange={(e) => {
                        setClientSearch(e.target.value);
                        setSelectedCliente(null);
                        setShowClientResults(true);
                      }}
                      onFocus={() => setShowClientResults(true)}
                    />
                    {showClientResults && clientSearch && !selectedCliente && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-20 max-h-40 overflow-y-auto">
                        {clientes.filter(c => c.nome.toLowerCase().includes(clientSearch.toLowerCase())).map(c => (
                          <div 
                            key={c.id} 
                            className="px-3 py-2 hover:bg-slate-50 cursor-pointer text-sm border-b border-slate-100 last:border-0"
                            onClick={() => {
                              setSelectedCliente(c);
                              setClientSearch('');
                              setShowClientResults(false);
                            }}
                          >
                            {c.nome}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <button 
                    className="bg-emerald-600 text-white p-2 rounded-lg hover:bg-emerald-700 transition-colors" 
                    title="Novo Cliente"
                    onClick={() => setShowNewClientModal(true)}
                  >
                    <UserPlus size={20} />
                  </button>
                </div>
              </div>

              {/* Shortcuts */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex-1">
                <div className="bg-slate-100 text-slate-700 font-bold text-center py-2 rounded-lg mb-4 uppercase text-sm">
                  Atalhos do Sistema
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex items-center gap-2">
                    <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">F1</span> Aplicar Item Geral
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex items-center gap-2 cursor-pointer hover:bg-slate-100" onClick={() => { setItems([]); setPayments({ dinheiro: 0, cartao_vista: 0, cartao_prazo: 0, pix: 0, crediario: 0 }); }}>
                    <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">F2</span> Nova Venda
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex items-center gap-2">
                    <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">F3</span> Localizar Prod.
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex items-center gap-2">
                    <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">F4</span> Alterar Venda
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex items-center gap-2">
                    <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">F5</span> Alterar Pago
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex items-center gap-2">
                    <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">F6</span> Excluir Prod.
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex items-center gap-2">
                    <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">F7</span> Importar Cupom
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex items-center gap-2">
                    <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">F8</span> Importar Sistema
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex items-center gap-2">
                    <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">F9</span> Localizar Venda
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex items-center gap-2">
                    <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">F10</span> Selecionar Cliente
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex items-center gap-2">
                    <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">F11</span> Selecionar Prod.
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex items-center gap-2 cursor-pointer hover:bg-slate-100" onClick={() => setIsPaymentMode(true)}>
                    <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">F12</span> Finalizar Venda
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button 
                  onClick={() => { setItems([]); setPayments({ dinheiro: 0, cartao_vista: 0, cartao_prazo: 0, pix: 0, crediario: 0 }); }}
                  className="flex-1 bg-slate-200 text-slate-700 font-bold py-4 rounded-xl hover:bg-slate-300 transition-colors uppercase"
                >
                  Nova Venda
                </button>
                <button 
                  onClick={() => setIsPaymentMode(true)}
                  className="flex-1 bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-colors uppercase"
                >
                  Finalizar
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Totals Card */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col gap-4">
                <div className="bg-slate-100 text-slate-700 font-bold text-center py-3 rounded-lg uppercase text-lg">
                  Totais
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total Bruto:</span>
                  <span>R$ {total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600 border-b border-slate-100 pb-4">
                  <span>Descontos:</span>
                  <span>R$ 0,00</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="font-bold text-slate-900 uppercase text-lg">Total Líquido:</span>
                  <span className="font-black text-slate-900 text-2xl">R$ {total.toFixed(2)}</span>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex-1 flex flex-col">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <button 
                    onClick={() => setSelectedPaymentMethod('dinheiro')}
                    className={cn(
                      "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all",
                      selectedPaymentMethod === 'dinheiro' ? "border-emerald-500 bg-emerald-50" : "border-slate-100 bg-slate-50 hover:border-slate-200"
                    )}
                  >
                    <Banknote size={24} className={cn("mb-2", selectedPaymentMethod === 'dinheiro' ? "text-emerald-600" : "text-slate-400")} />
                    <span className="text-xs font-bold text-slate-600 mb-1 uppercase">A Vista</span>
                    <span className="font-bold text-slate-900">R$ {payments.dinheiro.toFixed(2)}</span>
                  </button>
                  <button 
                    onClick={() => setSelectedPaymentMethod('cartao_prazo')}
                    className={cn(
                      "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all",
                      selectedPaymentMethod === 'cartao_prazo' ? "border-emerald-500 bg-emerald-50" : "border-slate-100 bg-slate-50 hover:border-slate-200"
                    )}
                  >
                    <CreditCard size={24} className={cn("mb-2", selectedPaymentMethod === 'cartao_prazo' ? "text-emerald-600" : "text-slate-400")} />
                    <span className="text-xs font-bold text-slate-600 mb-1 uppercase">Crédito</span>
                    <span className="font-bold text-slate-900">R$ {payments.cartao_prazo.toFixed(2)}</span>
                  </button>
                  <button 
                    onClick={() => setSelectedPaymentMethod('cartao_vista')}
                    className={cn(
                      "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all",
                      selectedPaymentMethod === 'cartao_vista' ? "border-emerald-500 bg-emerald-50" : "border-slate-100 bg-slate-50 hover:border-slate-200"
                    )}
                  >
                    <CreditCard size={24} className={cn("mb-2", selectedPaymentMethod === 'cartao_vista' ? "text-emerald-600" : "text-slate-400")} />
                    <span className="text-xs font-bold text-slate-600 mb-1 uppercase">Débito</span>
                    <span className="font-bold text-slate-900">R$ {payments.cartao_vista.toFixed(2)}</span>
                  </button>
                  <button 
                    onClick={() => setSelectedPaymentMethod('pix')}
                    className={cn(
                      "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all",
                      selectedPaymentMethod === 'pix' ? "border-emerald-500 bg-emerald-50" : "border-slate-100 bg-slate-50 hover:border-slate-200"
                    )}
                  >
                    <QrCode size={24} className={cn("mb-2", selectedPaymentMethod === 'pix' ? "text-emerald-600" : "text-slate-400")} />
                    <span className="text-xs font-bold text-slate-600 mb-1 uppercase">PIX</span>
                    <span className="font-bold text-slate-900">R$ {payments.pix.toFixed(2)}</span>
                  </button>
                </div>

                <div className="flex gap-2 mb-6">
                  <input 
                    type="number" 
                    className="flex-1 border border-slate-300 rounded-lg px-4 py-2 outline-none focus:border-emerald-500"
                    placeholder="Valor"
                    value={paymentInput}
                    onChange={(e) => setPaymentInput(e.target.value)}
                  />
                  <button 
                    onClick={handleAddPayment}
                    className="bg-emerald-600 text-white font-bold px-6 rounded-lg hover:bg-emerald-700"
                  >
                    ADD
                  </button>
                </div>

                <div className="mt-auto space-y-4">
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Total PAGO:</span>
                    <span>R$ {totalPaid.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-emerald-600 uppercase text-lg">Troco:</span>
                    <span className="font-black text-emerald-600 text-2xl">R$ {change.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button 
                  onClick={() => setIsPaymentMode(false)}
                  className="flex-1 bg-slate-200 text-slate-700 font-bold py-4 rounded-xl hover:bg-slate-300 transition-colors uppercase"
                >
                  Voltar
                </button>
                <button 
                  onClick={handleFinalize}
                  className="flex-1 bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-colors uppercase"
                >
                  Confirmar
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal de Recibo */}
      <AnimatePresence>
        {showReceipt && lastSale && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
              className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <FileText size={20} className="text-emerald-600" />
                  Venda Finalizada
                </h2>
                <button onClick={() => setShowReceipt(false)} className="text-slate-400 hover:text-slate-900 transition-colors">
                  <X size={24} />
                </button>
              </div>
              
              <div id="receipt-content" className="p-6 bg-white overflow-y-auto max-h-[60vh] text-slate-800">
                <div className="text-center pb-6 border-b border-dashed border-slate-300">
                  <h3 className="font-black text-xl uppercase tracking-widest text-slate-900">Sua Empresa</h3>
                  <p className="text-xs text-slate-500 mt-2">CNPJ: 00.000.000/0000-00</p>
                  <p className="text-xs text-slate-500 mt-1">Rua Exemplo, 123 - Centro</p>
                  <p className="text-xs text-slate-500 mt-1">Telefone: (00) 0000-0000</p>
                </div>

                <div className="py-5 border-b border-dashed border-slate-300 space-y-2">
                  <p className="text-xs text-slate-600 flex justify-between"><span className="font-bold text-slate-800">Data:</span> <span>{lastSale.data_hora}</span></p>
                  <p className="text-xs text-slate-600 flex justify-between"><span className="font-bold text-slate-800">Recibo:</span> <span>#{lastSale.numero_venda}</span></p>
                  <p className="text-xs text-slate-600 flex justify-between"><span className="font-bold text-slate-800">Cliente:</span> <span>{lastSale.cliente ? lastSale.cliente.nome : 'CONSUMIDOR FINAL'}</span></p>
                </div>

                <div className="py-5">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-dashed border-slate-300">
                        <th className="text-left pb-3 font-bold text-slate-800">QTDxUN</th>
                        <th className="text-left pb-3 font-bold text-slate-800">DESCRIÇÃO</th>
                        <th className="text-right pb-3 font-bold text-slate-800">TOTAL</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dashed divide-slate-100">
                      {lastSale.itens.map((item: any, i: number) => (
                        <tr key={i}>
                          <td className="py-3 text-slate-600 align-top whitespace-nowrap pr-2">{item.quantidade}x{item.preco_unitario.toFixed(2)}</td>
                          <td className="py-3 text-slate-900 font-medium pr-2 leading-relaxed">{products.find(p => p.id === item.id_produto)?.descricao || 'Item'}</td>
                          <td className="py-3 text-slate-900 font-bold text-right align-top whitespace-nowrap">{item.total_liquido.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pt-5 border-t border-dashed border-slate-300 space-y-2">
                  <div className="flex justify-between font-black text-xl text-slate-900 mb-4">
                    <span>TOTAL</span>
                    <span>R$ {lastSale.total_liquido.toFixed(2)}</span>
                  </div>
                  <div className="space-y-2">
                    {lastSale.pagamentos.map((pg: any, i: number) => (
                      <div key={i} className="flex justify-between text-xs text-slate-600">
                        <span className="uppercase">{pg.tipo}</span>
                        <span className="font-medium">R$ {pg.valor.toFixed(2)}</span>
                      </div>
                    ))}
                    {lastSale.change > 0 && (
                      <div className="flex justify-between text-xs text-emerald-600 font-bold pt-2 border-t border-slate-100">
                        <span>TROCO</span>
                        <span>R$ {lastSale.change.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {lastSale.observacoes && (
                  <div className="pt-5 mt-5 border-t border-dashed border-slate-300">
                    <p className="font-bold uppercase text-xs text-slate-500 mb-2">Observações</p>
                    <p className="text-sm italic text-slate-700 leading-relaxed">{lastSale.observacoes}</p>
                  </div>
                )}

                <div className="text-center pt-8 pb-2 text-xs text-slate-500 font-medium space-y-1">
                  <p>Obrigado pela preferência!</p>
                  <p>Volte sempre.</p>
                </div>
              </div>
              <div className="p-6 bg-slate-50 flex gap-3 border-t border-slate-100">
                <button 
                  onClick={handlePrintReceipt}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-md hover:shadow-lg"
                >
                  <Printer size={18} />
                  Imprimir Recibo
                </button>
                <button 
                  onClick={() => setShowReceipt(false)}
                  className="flex-1 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-sm hover:shadow-md"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Novo Cliente */}
      <AnimatePresence>
        {showNewClientModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <UserPlus size={20} className="text-emerald-600" />
                  Novo Cliente Rápido
                </h2>
                <button onClick={() => setShowNewClientModal(false)} className="text-slate-400 hover:text-slate-900 transition-colors">
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Nome Completo *</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:border-emerald-500"
                    value={newClientData.nome}
                    onChange={(e) => setNewClientData({...newClientData, nome: e.target.value})}
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">CPF/CNPJ</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:border-emerald-500"
                    value={newClientData.cpf_cnpj}
                    onChange={(e) => setNewClientData({...newClientData, cpf_cnpj: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Celular</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:border-emerald-500"
                    value={newClientData.celular}
                    onChange={(e) => setNewClientData({...newClientData, celular: e.target.value})}
                  />
                </div>
              </div>

              <div className="p-6 bg-slate-50 flex gap-3 border-t border-slate-100">
                <button 
                  onClick={() => setShowNewClientModal(false)}
                  className="flex-1 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-all"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSaveNewClient}
                  className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all"
                >
                  Salvar Cliente
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controle de Caixa */}
      <AnimatePresence>
        {showCaixaControl && (
          <CaixaControl onClose={() => setShowCaixaControl(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
