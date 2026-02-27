import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Users, 
  Package, 
  DollarSign, 
  Settings, 
  LogOut, 
  Bell, 
  Search,
  Menu,
  X,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  FileText,
  Printer,
  ChevronRight,
  ChevronLeft,
  Edit,
  Camera,
  Eye,
  Download,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Html5Qrcode } from 'html5-qrcode';
import * as XLSX from 'xlsx';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
      active 
        ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200" 
        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
    )}
  >
    <Icon size={20} className={cn(active ? "text-white" : "text-slate-400 group-hover:text-slate-900")} />
    <span className="font-medium">{label}</span>
    {active && (
      <motion.div 
        layoutId="active-pill"
        className="ml-auto w-1.5 h-1.5 rounded-full bg-white"
      />
    )}
  </button>
);

const StatCard = ({ label, value, subValue, icon: Icon, color }: { label: string, value: string, subValue?: string, icon: any, color: string }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
        <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
        {subValue && <p className="text-xs text-slate-400 mt-1">{subValue}</p>}
      </div>
      <div className={cn("p-3 rounded-xl", color)}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
  </div>
);

// --- Pages ---

const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then(res => res.json())
      .then(data => setStats(data));
  }, []);

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500">Bem-vindo de volta ao SAV-ETHECNC.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors">
            <Printer size={18} />
            Relatórios
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 rounded-xl text-white hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100">
            <Plus size={18} />
            Nova Venda
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Vendas Hoje" 
          value={`R$ ${stats?.vendasHoje?.toFixed(2) || '0.00'}`} 
          subValue={`${stats?.vendasCount || 0} vendas realizadas`}
          icon={ShoppingCart} 
          color="bg-blue-500" 
        />
        <StatCard 
          label="Clientes Ativos" 
          value={stats?.clientesAtivos?.toString() || '0'} 
          icon={Users} 
          color="bg-emerald-500" 
        />
        <StatCard 
          label="Produtos em Estoque" 
          value={stats?.produtosEstoque?.toString() || '0'} 
          icon={Package} 
          color="bg-amber-500" 
        />
        <StatCard 
          label="Contas a Pagar" 
          value={`R$ ${stats?.contasPagarVencendo?.toFixed(2) || '0.00'}`} 
          subValue="Vencendo hoje ou atrasadas"
          icon={DollarSign} 
          color="bg-rose-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-bottom border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Últimas Movimentações</h2>
            <button className="text-emerald-600 text-sm font-medium hover:underline">Ver tudo</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Data/Hora</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tipo</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Cliente/Fornecedor</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Valor</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { date: '23/02 14:30', type: 'Venda', name: 'CONDOMINIO ROYAL', value: 'R$ 802,85', status: 'Finalizada' },
                  { date: '23/02 11:15', type: 'Compra', name: 'FORNECEDOR TESTE', value: 'R$ 389,00', status: 'Recebido' },
                  { date: '22/02 17:45', type: 'Pagamento', name: 'ALUGUEL', value: 'R$ 1.800,00', status: 'Pago' },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-600">{row.date}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{row.type}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{row.name}</td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900">{row.value}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-1 text-xs font-medium rounded-full",
                        row.status === 'Finalizada' || row.status === 'Pago' ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"
                      )}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="text-amber-500" size={20} />
              Alertas
            </h2>
            <div className="space-y-4">
              {[
                { label: '5 contas a pagar vencidas', type: 'danger' },
                { label: '3 produtos estoque mínimo', type: 'warning' },
                { label: '2 clientes em atraso', type: 'warning' },
              ].map((alert, i) => (
                <div key={i} className={cn(
                  "p-3 rounded-xl border flex items-center gap-3",
                  alert.type === 'danger' ? "bg-rose-50 border-rose-100 text-rose-700" : "bg-amber-50 border-amber-100 text-amber-700"
                )}>
                  <div className={cn("w-2 h-2 rounded-full", alert.type === 'danger' ? "bg-rose-500" : "bg-amber-500")} />
                  <span className="text-sm font-medium">{alert.label}</span>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
              Ver todos os alertas
            </button>
          </div>

          <div className="bg-emerald-600 p-6 rounded-2xl text-white shadow-lg shadow-emerald-100">
            <h2 className="text-lg font-bold mb-2">Suporte SAV</h2>
            <p className="text-emerald-100 text-sm mb-4">Precisa de ajuda com o sistema? Nossa equipe está pronta para atender.</p>
            <button className="w-full py-2 bg-white text-emerald-600 rounded-xl font-bold hover:bg-emerald-50 transition-colors">
              WhatsApp Suporte
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import PDV from './components/PDV';

const Clientes = () => {
  const [clientes, setClientes] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newCliente, setNewCliente] = useState({ id: '', nome: '', cpf_cnpj: '', celular: '', telefone: '', email: '', endereco: '', limite_credito: 0, debito: 0 });
  const [isEdit, setIsEdit] = useState(false);
  const [error, setError] = useState('');

  const loadClientes = () => {
    fetch('/api/clientes').then(res => res.json()).then(setClientes);
  };

  useEffect(() => {
    loadClientes();
  }, []);

  const validateCpfCnpj = (val: string) => {
    const clean = val.replace(/\D/g, '');
    return clean.length === 11 || clean.length === 14;
  };

  const handleSave = async () => {
    if (newCliente.cpf_cnpj && !validateCpfCnpj(newCliente.cpf_cnpj)) {
      setError('CPF/CNPJ inválido. Use 11 ou 14 dígitos.');
      return;
    }
    setError('');

    const url = isEdit ? `/api/clientes/${newCliente.id}` : '/api/clientes';
    const method = isEdit ? 'PUT' : 'POST';

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCliente)
    });
    setShowModal(false);
    loadClientes();
    setNewCliente({ id: '', nome: '', cpf_cnpj: '', celular: '', telefone: '', email: '', endereco: '', limite_credito: 0, debito: 0 });
    setIsEdit(false);
  };

  const openEdit = (cliente: any) => {
    setNewCliente({ ...cliente });
    setIsEdit(true);
    setShowModal(true);
  };

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Clientes</h1>
          <p className="text-slate-500">Gerencie sua base de clientes e crédito.</p>
        </div>
        <button 
          onClick={() => { setIsEdit(false); setNewCliente({ id: '', nome: '', cpf_cnpj: '', celular: '', telefone: '', email: '', endereco: '', limite_credito: 0, debito: 0 }); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 rounded-xl text-white hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100"
        >
          <Plus size={18} />
          Novo Cliente
        </button>
      </header>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar cliente..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Cód</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Nome</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">CPF/CNPJ</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Contato</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Limite</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Débito</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clientes.map((cliente) => (
                <tr key={cliente.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-bold text-slate-400">#{cliente.codigo}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                        {cliente.nome.charAt(0)}
                      </div>
                      <span className="font-bold text-slate-900">{cliente.nome}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{cliente.cpf_cnpj}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    <p>{cliente.celular}</p>
                    <p className="text-xs text-slate-400">{cliente.email}</p>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-600">
                    R$ {cliente.limite_credito.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "font-bold",
                        cliente.debito > cliente.limite_credito ? "text-rose-600" : "text-slate-900"
                      )}>
                        R$ {cliente.debito.toFixed(2)}
                      </span>
                      {cliente.debito > cliente.limite_credito && (
                        <span className="flex items-center gap-1 px-2 py-0.5 bg-rose-100 text-rose-700 text-[10px] font-black rounded-full uppercase tracking-wider animate-pulse">
                          <AlertTriangle size={10} />
                          Limite Excedido
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => openEdit(cliente)}
                      className="text-slate-400 hover:text-emerald-600 transition-colors"
                    >
                      <Edit size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">{isEdit ? 'Editar Cliente' : 'Novo Cliente'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-900">
                <X size={24} />
              </button>
            </div>
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Nome Completo</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={newCliente.nome ?? ''}
                  onChange={e => setNewCliente({...newCliente, nome: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">CPF/CNPJ</label>
                <input 
                  type="text" 
                  className={cn(
                    "w-full px-4 py-2 border rounded-xl outline-none transition-all",
                    error ? "border-rose-500 focus:ring-rose-500" : "border-slate-200 focus:ring-emerald-500"
                  )}
                  value={newCliente.cpf_cnpj ?? ''}
                  onChange={e => setNewCliente({...newCliente, cpf_cnpj: e.target.value})}
                  placeholder="Apenas números"
                />
                {error && <p className="text-xs text-rose-500 font-bold">{error}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Celular</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={newCliente.celular ?? ''}
                  onChange={e => setNewCliente({...newCliente, celular: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Telefone Fixo</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={newCliente.telefone ?? ''}
                  onChange={e => setNewCliente({...newCliente, telefone: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">E-mail</label>
                <input 
                  type="email" 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={newCliente.email ?? ''}
                  onChange={e => setNewCliente({...newCliente, email: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Limite de Crédito (R$)</label>
                <input 
                  type="number" 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={isNaN(newCliente.limite_credito) ? '' : (newCliente.limite_credito ?? 0)}
                  onChange={e => setNewCliente({...newCliente, limite_credito: parseFloat(e.target.value) || 0})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Saldo Devedor Inicial</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">R$</span>
                  <input 
                    type="number" 
                    className="w-full pl-12 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={isNaN(newCliente.debito) ? '' : (newCliente.debito ?? 0)}
                    onChange={e => setNewCliente({...newCliente, debito: parseFloat(e.target.value) || 0})}
                    step="0.01"
                  />
                </div>
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-sm font-bold text-slate-700">Endereço</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={newCliente.endereco ?? ''}
                  onChange={e => setNewCliente({...newCliente, endereco: e.target.value})}
                />
              </div>
            </div>
            <div className="p-6 bg-slate-50 flex justify-end gap-3">
              <button 
                onClick={() => setShowModal(false)}
                className="px-6 py-2 text-slate-600 font-bold hover:text-slate-900"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSave}
                className="px-8 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-100"
              >
                {isEdit ? 'Salvar Alterações' : 'Salvar Cliente'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const Produtos = () => {
  const [produtos, setProdutos] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [newProduto, setNewProduto] = useState({ 
    id: '',
    codigo_barras: '', 
    tipo: 'PRODUTO',
    balanca: 0,
    descricao: '', 
    unidade: 'UN', 
    preco_compra: 0,
    margem_lucro: 0,
    preco_venda_vista: 0, 
    preco_venda_prazo: 0, 
    preco_cartao: 0,
    categoria: 'PADRÃO',
    fornecedor: '',
    referencia: '',
    tamanho: '',
    garantia: '',
    marca: '',
    estoque_minimo: 0,
    data_validade: '',
    controlar_estoque: 1,
    local_estoque: '',
    observacoes: '',
    estoque_atual: 0, 
    foto_url: '',
    ativo: 1,
    sku: ''
  });

  const loadProdutos = () => {
    fetch('/api/produtos').then(res => res.json()).then(setProdutos);
  };

  useEffect(() => {
    loadProdutos();
  }, []);

  const handleSave = async () => {
    const url = isEdit ? `/api/produtos/${newProduto.id}` : '/api/produtos';
    const method = isEdit ? 'PUT' : 'POST';

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduto)
    });
    setShowModal(false);
    loadProdutos();
    setNewProduto({ 
      id: '',
      codigo_barras: '', 
      tipo: 'PRODUTO',
      balanca: 0,
      descricao: '', 
      unidade: 'UN', 
      preco_compra: 0,
      margem_lucro: 0,
      preco_venda_vista: 0, 
      preco_venda_prazo: 0, 
      preco_cartao: 0,
      categoria: 'PADRÃO',
      fornecedor: '',
      referencia: '',
      tamanho: '',
      garantia: '',
      marca: '',
      estoque_minimo: 0,
      data_validade: '',
      controlar_estoque: 1,
      local_estoque: '',
      observacoes: '',
      estoque_atual: 0, 
      foto_url: '',
      ativo: 1,
      sku: ''
    });
    setIsEdit(false);
  };

  const openEdit = (produto: any) => {
    setNewProduto({ ...produto });
    setIsEdit(true);
    setShowModal(true);
  };

  const filteredProdutos = produtos.filter(p => {
    const matchesSearch = p.descricao.toLowerCase().includes(search.toLowerCase()) || 
                         p.codigo_barras?.includes(search);
    
    if (stockFilter === 'low') {
      return matchesSearch && p.estoque_atual > 0 && p.estoque_atual <= p.estoque_minimo;
    }
    if (stockFilter === 'out') {
      return matchesSearch && p.estoque_atual <= 0;
    }
    return matchesSearch;
  });

  const handleExportCSV = () => {
    const ws = XLSX.utils.json_to_sheet(produtos);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Produtos");
    XLSX.writeFile(wb, "produtos.csv");
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      
      // Send data to backend
      for (const item of data) {
        await fetch('/api/produtos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item)
        });
      }
      loadProdutos();
      alert('Produtos importados com sucesso!');
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Produtos</h1>
          <p className="text-slate-500">Controle seu estoque e preços.</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer shadow-sm">
            <Upload size={18} />
            Importar CSV
            <input type="file" accept=".csv" className="hidden" onChange={handleImportCSV} />
          </label>
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <Download size={18} />
            Exportar CSV
          </button>
          <button 
            onClick={() => { setIsEdit(false); setNewProduto({ id: '', codigo_barras: '', tipo: 'PRODUTO', balanca: 0, descricao: '', unidade: 'UN', preco_compra: 0, margem_lucro: 0, preco_venda_vista: 0, preco_venda_prazo: 0, preco_cartao: 0, categoria: 'PADRÃO', fornecedor: '', referencia: '', tamanho: '', garantia: '', marca: '', estoque_minimo: 0, data_validade: '', controlar_estoque: 1, local_estoque: '', observacoes: '', estoque_atual: 0, foto_url: '', ativo: 1, sku: '' }); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 rounded-xl text-white hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100"
          >
            <Plus size={18} />
            Novo Produto
          </button>
        </div>
      </header>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar produto..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200">
            <button 
              onClick={() => setStockFilter('all')}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
                stockFilter === 'all' ? "bg-slate-900 text-white shadow-md" : "text-slate-500 hover:bg-slate-50"
              )}
            >
              Todos
            </button>
            <button 
              onClick={() => setStockFilter('low')}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
                stockFilter === 'low' ? "bg-amber-500 text-white shadow-md" : "text-slate-500 hover:bg-slate-50"
              )}
            >
              Estoque Baixo
            </button>
            <button 
              onClick={() => setStockFilter('out')}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
                stockFilter === 'out' ? "bg-rose-500 text-white shadow-md" : "text-slate-500 hover:bg-slate-50"
              )}
            >
              Sem Estoque
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Descrição</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Cód. Barras</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Preço</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Estoque</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProdutos.map((produto) => (
                <tr key={produto.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {produto.foto_url ? (
                        <img src={produto.foto_url} alt={produto.descricao} className="w-10 h-10 rounded-lg object-cover bg-slate-100" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                          <Package size={20} />
                        </div>
                      )}
                      <span className="font-bold text-slate-900">{produto.descricao}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{produto.codigo_barras}</td>
                  <td className="px-6 py-4 text-sm font-bold text-emerald-600">R$ {produto.preco_venda_vista.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "font-bold",
                        produto.estoque_atual <= 0 ? "text-rose-600" : 
                        produto.estoque_atual <= produto.estoque_minimo ? "text-amber-600" : "text-slate-900"
                      )}>
                        {produto.estoque_atual}
                      </span>
                      <span className="text-xs text-slate-400">{produto.unidade}</span>
                      {produto.estoque_atual <= 0 ? (
                        <span className="px-2 py-0.5 bg-rose-100 text-rose-700 text-[10px] font-black rounded-full uppercase tracking-wider">
                          Esgotado
                        </span>
                      ) : produto.estoque_atual <= produto.estoque_minimo ? (
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-black rounded-full uppercase tracking-wider">
                          Baixo
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 text-xs font-medium rounded-full",
                      produto.ativo ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                    )}>
                      {produto.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => openEdit(produto)}
                      className="text-slate-400 hover:text-emerald-600 transition-colors"
                    >
                      <Edit size={20} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredProdutos.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    Nenhum produto encontrado com os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">{isEdit ? 'Editar Produto' : 'Novo Produto'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-900">
                <X size={24} />
              </button>
            </div>
            <div className="p-8 flex flex-col md:flex-row gap-6 max-h-[80vh] overflow-y-auto">
              {/* Left Column: Form Fields */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Código de barras</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      maxLength={20}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                      value={newProduto.codigo_barras ?? ''}
                      onChange={e => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 20);
                        setNewProduto({...newProduto, codigo_barras: val});
                      }}
                    />
                    <button className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-200">Gerar</button>
                  </div>
                </div>
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Tipo</label>
                  <select 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={newProduto.tipo ?? 'PRODUTO'}
                    onChange={e => setNewProduto({...newProduto, tipo: e.target.value})}
                  >
                    <option value="PRODUTO">PRODUTO</option>
                    <option value="SERVICO">SERVIÇO</option>
                  </select>
                </div>
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Balança?</label>
                  <select 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={newProduto.balanca ?? 0}
                    onChange={e => setNewProduto({...newProduto, balanca: parseInt(e.target.value)})}
                  >
                    <option value={0}>NÃO</option>
                    <option value={1}>SIM</option>
                  </select>
                </div>
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">UN</label>
                  <select 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={newProduto.unidade ?? 'UN'}
                    onChange={e => setNewProduto({...newProduto, unidade: e.target.value})}
                  >
                    <option value="UN">UN</option>
                    <option value="KG">KG</option>
                    <option value="MT">MT</option>
                    <option value="PC">PC</option>
                  </select>
                </div>

                <div className="md:col-span-4 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Descrição</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={newProduto.descricao ?? ''}
                    onChange={e => setNewProduto({...newProduto, descricao: e.target.value})}
                  />
                </div>

                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Preço Compra</label>
                  <input 
                    type="number" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={isNaN(newProduto.preco_compra) ? '' : (newProduto.preco_compra ?? 0)}
                    onChange={e => setNewProduto({...newProduto, preco_compra: parseFloat(e.target.value) || 0})}
                  />
                </div>
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Margem Lucro (%)</label>
                  <input 
                    type="number" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={isNaN(newProduto.margem_lucro) ? '' : (newProduto.margem_lucro ?? 0)}
                    onChange={e => setNewProduto({...newProduto, margem_lucro: parseFloat(e.target.value) || 0})}
                  />
                </div>
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">PC. à vista (Atacado)</label>
                  <input 
                    type="number" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={isNaN(newProduto.preco_venda_vista) ? '' : (newProduto.preco_venda_vista ?? 0)}
                    onChange={e => setNewProduto({...newProduto, preco_venda_vista: parseFloat(e.target.value) || 0})}
                  />
                </div>
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">PC à prazo (Varejo)</label>
                  <input 
                    type="number" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={isNaN(newProduto.preco_venda_prazo) ? '' : (newProduto.preco_venda_prazo ?? 0)}
                    onChange={e => setNewProduto({...newProduto, preco_venda_prazo: parseFloat(e.target.value) || 0})}
                  />
                </div>

                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Categoria</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={newProduto.categoria ?? 'PADRÃO'}
                    onChange={e => setNewProduto({...newProduto, categoria: e.target.value})}
                  />
                </div>
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Fornecedor do produto</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={newProduto.fornecedor ?? ''}
                    onChange={e => setNewProduto({...newProduto, fornecedor: e.target.value})}
                  />
                </div>
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Referência</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={newProduto.referencia ?? ''}
                    onChange={e => setNewProduto({...newProduto, referencia: e.target.value})}
                  />
                </div>
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Tamanho</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={newProduto.tamanho ?? ''}
                    onChange={e => setNewProduto({...newProduto, tamanho: e.target.value})}
                  />
                </div>

                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Marca/Fabricante</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={newProduto.marca ?? ''}
                    onChange={e => setNewProduto({...newProduto, marca: e.target.value})}
                  />
                </div>
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Est. Mínimo</label>
                  <input 
                    type="number" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={isNaN(newProduto.estoque_minimo) ? '' : (newProduto.estoque_minimo ?? 0)}
                    onChange={e => setNewProduto({...newProduto, estoque_minimo: parseFloat(e.target.value) || 0})}
                  />
                </div>
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Data validade</label>
                  <input 
                    type="date" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={newProduto.data_validade ?? ''}
                    onChange={e => setNewProduto({...newProduto, data_validade: e.target.value})}
                  />
                </div>
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Controlar estoque?</label>
                  <select 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={newProduto.controlar_estoque ?? 1}
                    onChange={e => setNewProduto({...newProduto, controlar_estoque: parseInt(e.target.value)})}
                  >
                    <option value={1}>SIM</option>
                    <option value={0}>NÃO</option>
                  </select>
                </div>

                <div className="md:col-span-4 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Observações</label>
                  <textarea 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm resize-none"
                    rows={3}
                    value={newProduto.observacoes ?? ''}
                    onChange={e => setNewProduto({...newProduto, observacoes: e.target.value})}
                  />
                </div>
                
                {/* Additional fields that were present before but not explicitly in the image's main grid */}
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">SKU</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={newProduto.sku ?? ''}
                    onChange={e => setNewProduto({...newProduto, sku: e.target.value})}
                  />
                </div>
                <div className="md:col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Status</label>
                  <select 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    value={newProduto.ativo}
                    onChange={e => setNewProduto({...newProduto, ativo: parseInt(e.target.value)})}
                  >
                    <option value={1}>Ativo</option>
                    <option value={0}>Inativo</option>
                  </select>
                </div>
              </div>

              {/* Right Column: Image and Stock */}
              <div className="w-full md:w-64 flex flex-col gap-4">
                <div className="border border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center gap-4 bg-slate-50">
                  {newProduto.foto_url ? (
                    <img src={newProduto.foto_url} alt="Produto" className="w-40 h-40 object-cover rounded-lg border border-slate-200" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-40 h-40 rounded-full border-4 border-rose-200 flex items-center justify-center relative overflow-hidden bg-white">
                      <div className="absolute w-full h-1 bg-rose-200 transform -rotate-45"></div>
                      <Camera size={48} className="text-slate-300" />
                    </div>
                  )}
                  <span className="text-sm font-bold text-slate-500">{newProduto.foto_url ? 'Foto do Produto' : 'Sem Foto'}</span>
                  
                  <input 
                    type="text" 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-xs text-center"
                    value={newProduto.foto_url ?? ''}
                    onChange={e => setNewProduto({...newProduto, foto_url: e.target.value})}
                    placeholder="URL da Foto"
                  />
                  <button className="w-full py-2 bg-slate-200 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-300 transition-colors">
                    Inserir foto do produto (URL)
                  </button>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="bg-slate-100 py-2 text-center border-b border-slate-200">
                    <span className="text-sm font-bold text-slate-700">Estoque atual</span>
                  </div>
                  <div className="bg-yellow-300 py-4 text-center">
                    <input 
                      type="number" 
                      className="w-full bg-transparent text-center text-2xl font-black text-rose-600 outline-none"
                      value={isNaN(newProduto.estoque_atual) ? '' : (newProduto.estoque_atual ?? 0)}
                      onChange={e => setNewProduto({...newProduto, estoque_atual: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                  <button className="w-full py-3 bg-cyan-600 text-white text-sm font-bold hover:bg-cyan-700 transition-colors">
                    Inserir estoque inicial
                  </button>
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50 flex justify-end gap-3">
              <button 
                onClick={() => setShowModal(false)}
                className="px-6 py-2 text-slate-600 font-bold hover:text-slate-900"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSave}
                className="px-8 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-100"
              >
                {isEdit ? 'Salvar Alterações' : 'Salvar Produto'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const Financeiro = () => {
  const [contasPagar, setContasPagar] = useState<any[]>([]);
  const [contasReceber, setContasReceber] = useState<any[]>([]);
  const [fluxoCaixa, setFluxoCaixa] = useState<any[]>([]);
  const [activeSubTab, setActiveSubTab] = useState('pagar');
  const [showModal, setShowModal] = useState(false);
  const [showReceberModal, setShowReceberModal] = useState(false);
  const [newConta, setNewConta] = useState({ id: '', descricao: '', data_vencimento: '', valor: 0, categoria: 'OUTROS' });
  const [newReceber, setNewReceber] = useState({ id: '', data_vencimento: '', valor: 0 });
  const [isEdit, setIsEdit] = useState(false);

  const loadFinanceiro = () => {
    fetch('/api/financeiro/contas-pagar').then(res => res.json()).then(setContasPagar);
    fetch('/api/financeiro/contas-receber').then(res => res.json()).then(setContasReceber);
    fetch('/api/financeiro/fluxo-caixa').then(res => res.json()).then(setFluxoCaixa);
  };

  useEffect(() => {
    loadFinanceiro();
  }, []);

  const handleBaixa = async (id: string) => {
    await fetch('/api/financeiro/baixar-pagar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    loadFinanceiro();
  };

  const handleReceber = async (id: string) => {
    await fetch('/api/financeiro/receber-conta', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    loadFinanceiro();
  };

  const handleSaveConta = async () => {
    const url = isEdit ? `/api/financeiro/contas-pagar/${newConta.id}` : '/api/financeiro/contas-pagar';
    const method = isEdit ? 'PUT' : 'POST';
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newConta)
    });
    setShowModal(false);
    setNewConta({ id: '', descricao: '', data_vencimento: '', valor: 0, categoria: 'OUTROS' });
    setIsEdit(false);
    loadFinanceiro();
  };

  const handleSaveReceber = async () => {
    await fetch(`/api/financeiro/contas-receber/${newReceber.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newReceber)
    });
    setShowReceberModal(false);
    setNewReceber({ id: '', data_vencimento: '', valor: 0 });
    loadFinanceiro();
  };

  const openEditPagar = (conta: any) => {
    setNewConta({ 
      id: conta.id, 
      descricao: conta.descricao, 
      data_vencimento: conta.data_vencimento, 
      valor: conta.valor, 
      categoria: conta.categoria 
    });
    setIsEdit(true);
    setShowModal(true);
  };

  const openEditReceber = (conta: any) => {
    setNewReceber({
      id: conta.id,
      data_vencimento: conta.data_vencimento,
      valor: conta.valor
    });
    setShowReceberModal(true);
  };

  const totalPagar = contasPagar.filter(c => !c.pago).reduce((acc, curr) => acc + curr.valor, 0);
  const totalReceber = contasReceber.filter(c => !c.pago).reduce((acc, curr) => acc + curr.valor, 0);
  const saldoCaixa = fluxoCaixa.reduce((acc, curr) => curr.tipo === 'ENTRADA' ? acc + curr.valor : acc - curr.valor, 0);

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Financeiro</h1>
          <p className="text-slate-500">Controle de contas e fluxo de caixa.</p>
        </div>
        {activeSubTab === 'pagar' && (
          <button 
            onClick={() => { setIsEdit(false); setNewConta({ id: '', descricao: '', data_vencimento: '', valor: 0, categoria: 'OUTROS' }); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 rounded-xl text-white hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100"
          >
            <Plus size={18} />
            Nova Conta a Pagar
          </button>
        )}
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center text-rose-600">
            <ArrowDownRight size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">A Pagar (Pendente)</p>
            <p className="text-2xl font-bold text-slate-900">R$ {totalPagar.toFixed(2)}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
            <ArrowUpRight size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">A Receber (Pendente)</p>
            <p className="text-2xl font-bold text-slate-900">R$ {totalReceber.toFixed(2)}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Saldo em Caixa</p>
            <p className="text-2xl font-bold text-slate-900">R$ {saldoCaixa.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 border-b border-slate-200">
        {[
          { id: 'pagar', label: 'Contas a Pagar' },
          { id: 'receber', label: 'Contas a Receber' },
          { id: 'caixa', label: 'Fluxo de Caixa' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={cn(
              "px-6 py-3 text-sm font-bold transition-all relative",
              activeSubTab === tab.id ? "text-emerald-600" : "text-slate-500 hover:text-slate-900"
            )}
          >
            {tab.label}
            {activeSubTab === tab.id && (
              <motion.div layoutId="subtab-pill" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />
            )}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {activeSubTab === 'pagar' && (
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Descrição</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Vencimento</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Valor</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {contasPagar.map((conta) => (
                <tr key={conta.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900">{conta.descricao}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{conta.data_vencimento}</td>
                  <td className="px-6 py-4 font-bold text-rose-600">R$ {conta.valor.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 text-xs font-medium rounded-full",
                      conta.pago ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {conta.pago ? 'Pago' : 'Pendente'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => openEditPagar(conta)}
                        className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
                      >
                        <Edit size={16} />
                      </button>
                      {!conta.pago && (
                        <button 
                          onClick={() => handleBaixa(conta.id)}
                          className="px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700"
                        >
                          Baixar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeSubTab === 'receber' && (
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Cliente</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Venda</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Vencimento</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Valor</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {contasReceber.map((conta) => (
                <tr key={conta.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900">{conta.cliente_nome}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">#{conta.numero_venda}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{conta.data_vencimento}</td>
                  <td className="px-6 py-4 font-bold text-emerald-600">R$ {conta.valor.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 text-xs font-medium rounded-full",
                      conta.pago ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {conta.pago ? 'Recebido' : 'Pendente'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {!conta.pago && (
                        <>
                          <button 
                            onClick={() => openEditReceber(conta)}
                            className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
                          >
                            <Edit size={16} />
                          </button>
                          <button 
                            onClick={() => handleReceber(conta.id)}
                            className="px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700"
                          >
                            Receber
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeSubTab === 'caixa' && (
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Data/Hora</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Tipo</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Descrição</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Categoria</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {fluxoCaixa.map((mov) => (
                <tr key={mov.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-sm text-slate-600">{mov.data_hora}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 text-xs font-medium rounded-full",
                      mov.tipo === 'ENTRADA' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                    )}>
                      {mov.tipo}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-900 font-medium">{mov.descricao}</td>
                  <td className="px-6 py-4 text-xs text-slate-500">{mov.categoria}</td>
                  <td className={cn(
                    "px-6 py-4 font-bold",
                    mov.tipo === 'ENTRADA' ? "text-emerald-600" : "text-rose-600"
                  )}>
                    {mov.tipo === 'ENTRADA' ? '+' : '-'} R$ {mov.valor.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">{isEdit ? 'Editar Conta a Pagar' : 'Nova Conta a Pagar'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-900">
                <X size={24} />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Descrição</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={newConta.descricao ?? ''}
                  onChange={e => setNewConta({...newConta, descricao: e.target.value})}
                  placeholder="Ex: Aluguel, Energia, Fornecedor..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Vencimento</label>
                  <input 
                    type="date" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={newConta.data_vencimento ?? ''}
                    onChange={e => setNewConta({...newConta, data_vencimento: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Valor (R$)</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={isNaN(newConta.valor) ? '' : (newConta.valor ?? 0)}
                    onChange={e => setNewConta({...newConta, valor: parseFloat(e.target.value) || 0})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Categoria</label>
                <select 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={newConta.categoria}
                  onChange={e => setNewConta({...newConta, categoria: e.target.value})}
                >
                  <option value="FIXO">Fixo</option>
                  <option value="VARIÁVEL">Variável</option>
                  <option value="FORNECEDOR">Fornecedor</option>
                  <option value="IMPOSTOS">Impostos</option>
                  <option value="OUTROS">Outros</option>
                </select>
              </div>
            </div>
            <div className="p-6 bg-slate-50 flex justify-end gap-3">
              <button 
                onClick={() => setShowModal(false)}
                className="px-6 py-2 text-slate-600 font-bold hover:text-slate-900"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveConta}
                className="px-8 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-100"
              >
                {isEdit ? 'Salvar Alterações' : 'Salvar Conta'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {showReceberModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Editar Conta a Receber</h2>
              <button onClick={() => setShowReceberModal(false)} className="text-slate-400 hover:text-slate-900">
                <X size={24} />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Vencimento</label>
                  <input 
                    type="date" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={newReceber.data_vencimento ?? ''}
                    onChange={e => setNewReceber({...newReceber, data_vencimento: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Valor (R$)</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={isNaN(newReceber.valor) ? '' : (newReceber.valor ?? 0)}
                    onChange={e => setNewReceber({...newReceber, valor: parseFloat(e.target.value) || 0})}
                  />
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50 flex justify-end gap-3">
              <button 
                onClick={() => setShowReceberModal(false)}
                className="px-6 py-2 text-slate-600 font-bold hover:text-slate-900"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveReceber}
                className="px-8 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-100"
              >
                Salvar Alterações
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const Relatorios = ({ onEditVenda }: { onEditVenda: (saleId: string) => void }) => {
  const [vendas, setVendas] = useState<any[]>([]);
  const [activeRel, setActiveRel] = useState<string | null>(null);
  const [viewSale, setViewSale] = useState<any>(null);

  const loadVendas = () => {
    fetch('/api/vendas').then(res => res.json()).then(setVendas);
  };

  useEffect(() => {
    if (activeRel === 'vendas') {
      loadVendas();
    }
  }, [activeRel]);

  const handleEstorno = async (id: string) => {
    if (!confirm('Tem certeza que deseja estornar esta venda? Esta ação reverterá o estoque e os valores financeiros.')) return;
    
    const res = await fetch(`/api/vendas/${id}/estorno`, { method: 'POST' });
    if (res.ok) {
      alert('Venda estornada com sucesso!');
      loadVendas();
    } else {
      const data = await res.json();
      alert('Erro ao estornar venda: ' + data.error);
    }
  };

  const handleViewSale = async (id: string) => {
    try {
      const res = await fetch(`/api/vendas/${id}`);
      if (res.ok) {
        const data = await res.json();
        setViewSale(data);
      } else {
        alert('Erro ao carregar detalhes da venda.');
      }
    } catch (error) {
      console.error('Error fetching sale details:', error);
      alert('Erro ao carregar detalhes da venda.');
    }
  };

  if (activeRel === 'vendas') {
    return (
      <div className="space-y-8">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setActiveRel(null)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
              <ChevronLeft size={24} />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Vendas por Período</h1>
              <p className="text-slate-500">Histórico detalhado de vendas realizadas.</p>
            </div>
          </div>
        </header>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Nº Venda</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Data/Hora</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Cliente</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Total</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendas.map((venda) => (
                  <tr key={venda.id} className={cn("hover:bg-slate-50", venda.status === 'ESTORNADA' && "opacity-50")}>
                    <td className="px-6 py-4 font-bold text-slate-900">#{venda.numero_venda}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{new Date(venda.data_hora).toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{venda.cliente_nome || 'Consumidor Final'}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">R$ {venda.total_liquido.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-1 text-xs font-medium rounded-full",
                        venda.status === 'FINALIZADA' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                      )}>
                        {venda.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleViewSale(venda.id)}
                          className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="Ver Detalhes"
                        >
                          <Eye size={18} />
                        </button>
                        {venda.status === 'FINALIZADA' && (
                          <>
                            <button 
                              onClick={() => onEditVenda(venda.id)}
                              className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-lg hover:bg-emerald-200 transition-colors"
                            >
                              Editar
                            </button>
                            <button 
                              onClick={() => handleEstorno(venda.id)}
                              className="px-3 py-1 bg-rose-100 text-rose-700 text-xs font-bold rounded-lg hover:bg-rose-200 transition-colors"
                            >
                              Estornar
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {viewSale && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Detalhes da Venda #{viewSale.numero_venda}</h2>
                  <p className="text-sm text-slate-500">{new Date(viewSale.data_hora).toLocaleString()}</p>
                </div>
                <button onClick={() => setViewSale(null)} className="text-slate-400 hover:text-slate-900">
                  <X size={24} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto flex-1">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">Cliente</h3>
                    {viewSale.cliente ? (
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <p className="font-bold text-slate-900">{viewSale.cliente.nome}</p>
                        <p className="text-sm text-slate-600">{viewSale.cliente.cpf_cnpj}</p>
                      </div>
                    ) : (
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <p className="font-bold text-slate-900">Consumidor Final</p>
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">Itens da Venda</h3>
                    <div className="border border-slate-100 rounded-xl overflow-hidden">
                      <table className="w-full text-left">
                        <thead className="bg-slate-50">
                          <tr>
                            <th className="px-4 py-2 text-xs font-semibold text-slate-500">Produto</th>
                            <th className="px-4 py-2 text-xs font-semibold text-slate-500 text-center">Qtd</th>
                            <th className="px-4 py-2 text-xs font-semibold text-slate-500 text-right">Preço</th>
                            <th className="px-4 py-2 text-xs font-semibold text-slate-500 text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {viewSale.itens.map((item: any) => (
                            <tr key={item.id}>
                              <td className="px-4 py-3 text-sm font-medium text-slate-900">{item.produto_descricao}</td>
                              <td className="px-4 py-3 text-sm text-slate-600 text-center">{item.quantidade}</td>
                              <td className="px-4 py-3 text-sm text-slate-600 text-right">R$ {item.preco_unitario.toFixed(2)}</td>
                              <td className="px-4 py-3 text-sm font-bold text-slate-900 text-right">R$ {item.total_liquido.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 min-w-[200px]">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-slate-500">Subtotal</span>
                        <span className="font-medium text-slate-900">R$ {viewSale.total_bruto.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-slate-500">Desconto</span>
                        <span className="font-medium text-rose-600">- R$ {viewSale.total_desconto.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                        <span className="font-bold text-slate-900">Total Pago</span>
                        <span className="font-bold text-emerald-600 text-lg">R$ {viewSale.total_liquido.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {viewSale.observacoes && (
                    <div>
                      <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-2">Observações</h3>
                      <p className="text-sm text-slate-600 bg-amber-50 p-3 rounded-lg border border-amber-100">
                        {viewSale.observacoes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className="p-6 bg-slate-50 flex justify-end">
                <button 
                  onClick={() => setViewSale(null)}
                  className="px-6 py-2 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-colors"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Relatórios</h1>
          <p className="text-slate-500">Análise detalhada do seu negócio.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { id: 'vendas', title: 'Vendas por Período', desc: 'Relatório detalhado de todas as vendas.', icon: ShoppingCart },
          { id: 'abc', title: 'Curva ABC de Produtos', desc: 'Produtos mais vendidos e lucrativos.', icon: Package },
          { id: 'inadimplencia', title: 'Inadimplência', desc: 'Clientes com contas em atraso.', icon: AlertTriangle },
          { id: 'caixa', title: 'Fluxo de Caixa Mensal', desc: 'Entradas e saídas consolidadas.', icon: DollarSign },
          { id: 'extrato', title: 'Extrato de Cliente', desc: 'Histórico completo de compras e pagamentos.', icon: Users },
        ].map((rel, i) => (
          <button 
            key={i} 
            onClick={() => setActiveRel(rel.id)}
            className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all text-left group"
          >
            <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors mb-4">
              <rel.icon size={24} />
            </div>
            <h3 className="font-bold text-slate-900 mb-1">{rel.title}</h3>
            <p className="text-sm text-slate-500">{rel.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [empresa, setEmpresa] = useState<any>(null);
  const [saleToEdit, setSaleToEdit] = useState<any>(null);

  useEffect(() => {
    fetch('/api/empresa').then(res => res.json()).then(setEmpresa);
  }, []);

  const handleEditVenda = async (saleId: string) => {
    const res = await fetch(`/api/vendas/${saleId}`);
    if (res.ok) {
      const data = await res.json();
      setSaleToEdit(data);
      setActiveTab('pdv');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      {/* Sidebar */}
      {activeTab !== 'pdv' && (
        <aside className="w-72 bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen">
          <div className="p-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-emerald-100">
                S
              </div>
              <span className="text-xl font-black tracking-tighter">SAV-ETHECNC</span>
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Automação de Vendas</p>
          </div>

          <nav className="flex-1 px-4 space-y-1">
            <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
            <SidebarItem icon={ShoppingCart} label="PDV" active={activeTab === 'pdv'} onClick={() => setActiveTab('pdv')} />
            <SidebarItem icon={Users} label="Clientes" active={activeTab === 'clientes'} onClick={() => setActiveTab('clientes')} />
            <SidebarItem icon={Package} label="Produtos" active={activeTab === 'produtos'} onClick={() => setActiveTab('produtos')} />
            <SidebarItem icon={DollarSign} label="Financeiro" active={activeTab === 'financeiro'} onClick={() => setActiveTab('financeiro')} />
            <SidebarItem icon={FileText} label="Relatórios" active={activeTab === 'relatorios'} onClick={() => setActiveTab('relatorios')} />
          </nav>

          <div className="p-6 border-t border-slate-100">
            <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
                AD
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold truncate">Administrador</p>
                <p className="text-xs text-slate-500 truncate">admin@sav.com</p>
              </div>
            </div>
            <button className="w-full flex items-center gap-3 px-4 py-2 text-slate-500 hover:text-rose-600 transition-colors">
              <LogOut size={18} />
              <span className="font-medium">Sair</span>
            </button>
          </div>
        </aside>
      )}

      {/* Main Content */}
      <main className={cn("flex-1 overflow-auto", activeTab === 'pdv' ? "p-0 h-screen" : "p-10")}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'pdv' && <PDV saleToEdit={saleToEdit} onClearEdit={() => setSaleToEdit(null)} onBack={() => setActiveTab('dashboard')} />}
            {activeTab === 'clientes' && <Clientes />}
            {activeTab === 'produtos' && <Produtos />}
            {activeTab === 'financeiro' && <Financeiro />}
            {activeTab === 'relatorios' && <Relatorios onEditVenda={handleEditVenda} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Top Bar (Floating) */}
      {activeTab !== 'pdv' && (
        <div className="fixed top-6 right-10 flex items-center gap-4 z-40">
          <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-slate-900 hover:shadow-md transition-all relative">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
          </button>
          <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-slate-900 hover:shadow-md transition-all">
            <Settings size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
