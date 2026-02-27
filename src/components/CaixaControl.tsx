import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Printer } from 'lucide-react';

export default function CaixaControl({ onClose }: { onClose: () => void }) {
  const [status, setStatus] = useState<'NÃO ABERTO' | 'ABERTO'>('NÃO ABERTO');
  const [dataAbertura, setDataAbertura] = useState('');
  const [valorAbertura, setValorAbertura] = useState(0);

  const handleAbrirCaixa = () => {
    const valor = prompt('Digite o valor de abertura de caixa:', '0.00');
    if (valor !== null) {
      setValorAbertura(parseFloat(valor) || 0);
      setStatus('ABERTO');
      setDataAbertura(new Date().toLocaleString());
    }
  };

  const handleFecharCaixa = () => {
    if (window.confirm('Deseja realmente fechar o caixa?')) {
      setStatus('NÃO ABERTO');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-100 rounded-lg w-full max-w-6xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]"
      >
        <div className="p-3 border-b border-slate-300 flex items-center justify-between bg-white">
          <h2 className="text-sm font-bold text-slate-800 uppercase">Abertura e Fechamento de Caixa</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-rose-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 flex-1 overflow-y-auto flex gap-4">
          {/* Main Content */}
          <div className="flex-1 flex flex-col gap-4">
            {/* Top Buttons */}
            <div className="flex gap-2">
              <button 
                onClick={handleAbrirCaixa}
                disabled={status === 'ABERTO'}
                className="flex-1 py-2 bg-blue-600 text-white font-bold rounded border border-blue-800 disabled:opacity-50 shadow-sm"
              >
                Abrir Caixa
              </button>
              <button 
                onClick={handleFecharCaixa}
                disabled={status === 'NÃO ABERTO'}
                className="flex-1 py-2 bg-slate-300 text-slate-500 font-bold rounded border border-slate-400 disabled:opacity-50 shadow-sm"
              >
                Fechar Caixa
              </button>
              <button className="flex-1 py-2 bg-rose-600 text-white font-bold rounded border border-rose-800 shadow-sm">
                Sangria
              </button>
              <button className="flex-1 py-2 bg-lime-500 text-white font-bold rounded border border-lime-700 shadow-sm">
                Adicionar Dinheiro
              </button>
              <button className="flex-1 py-2 bg-orange-500 text-white font-bold rounded border border-orange-700 shadow-sm">
                Alterar
              </button>
              <button onClick={onClose} className="flex-1 py-2 bg-rose-700 text-white font-bold rounded border border-rose-900 shadow-sm">
                Fechar
              </button>
            </div>

            {/* Status Info */}
            <div className="grid grid-cols-4 gap-2">
              <div className="bg-white border border-slate-300 rounded overflow-hidden flex flex-col">
                <div className="bg-slate-100 text-center text-xs font-bold py-1 border-b border-slate-300">Data abertura do caixa</div>
                <div className="flex-1 flex items-center justify-center font-bold text-sm">{dataAbertura}</div>
              </div>
              <div className="bg-white border border-slate-300 rounded overflow-hidden flex flex-col">
                <div className="bg-slate-100 text-center text-xs font-bold py-1 border-b border-slate-300">Status</div>
                <div className={`flex-1 flex items-center justify-center font-bold text-lg text-white ${status === 'ABERTO' ? 'bg-emerald-500' : 'bg-rose-500'}`}>
                  {status}
                </div>
              </div>
              <div className="bg-white border border-slate-300 rounded overflow-hidden flex flex-col">
                <div className="bg-slate-100 text-center text-xs font-bold py-1 border-b border-slate-300">Usuário logado</div>
                <div className="flex-1 flex items-center justify-center font-bold text-lg text-white bg-sky-400">
                  Admin
                </div>
              </div>
              <div className="bg-white border border-slate-300 rounded overflow-hidden flex flex-col">
                <div className="bg-slate-100 text-center text-xs font-bold py-1 border-b border-slate-300 text-slate-400">Valor da abertura do caixa</div>
                <div className="flex-1 flex items-center justify-center font-bold text-lg text-slate-500">
                  R$ {valorAbertura.toFixed(2).replace('.', ',')}
                </div>
              </div>
            </div>

            {/* Movimentação a Vista */}
            <div className="border border-slate-300 rounded bg-white overflow-hidden">
              <div className="bg-emerald-600 text-white text-center font-bold text-xs py-1">
                MOVIMENTAÇÃO FORMA DE PAGAMENTO A VISTA
              </div>
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-500 text-white">
                  <tr>
                    <th className="px-2 py-1 border-r border-slate-400">DESCRIÇÃO</th>
                    <th className="px-2 py-1 border-r border-slate-400 text-right">VALOR</th>
                    <th className="px-2 py-1 border-r border-slate-400 text-right">ADICIONADO</th>
                    <th className="px-2 py-1 border-r border-slate-400 text-right">DESPESA</th>
                    <th className="px-2 py-1 border-r border-slate-400 text-right">DEVOLUÇÃO</th>
                    <th className="px-2 py-1 border-r border-slate-400 text-right">SANGRIA</th>
                    <th className="px-2 py-1 text-right">SALDO</th>
                  </tr>
                </thead>
                <tbody>
                  {['Total Dinheiro:', 'Total Cartão:', 'Total Cheque:', 'Total Crediário:', 'Total Boleto:', 'Total Transf. Bancária:', 'Total PIX:'].map((desc, i) => (
                    <tr key={i} className="border-b border-slate-200">
                      <td className="px-2 py-1 font-bold border-r border-slate-200">{desc}</td>
                      <td className="px-2 py-1 text-right text-blue-700 font-bold border-r border-slate-200">{i === 0 || i > 1 ? 'R$0,00' : ''}</td>
                      <td className="px-2 py-1 text-right text-blue-700 font-bold border-r border-slate-200">R$0,00</td>
                      <td className="px-2 py-1 text-right text-rose-600 font-bold border-r border-slate-200">R$0,00</td>
                      <td className="px-2 py-1 text-right text-rose-600 font-bold border-r border-slate-200">R$0,00</td>
                      <td className="px-2 py-1 text-right text-rose-600 font-bold border-r border-slate-200">R$0,00</td>
                      <td className="px-2 py-1 text-right font-bold"></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Resumo */}
            <div className="flex gap-2">
              <div className="w-1/3 border border-slate-300 rounded bg-white overflow-hidden">
                <table className="w-full text-xs font-bold">
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="px-2 py-1 border-r border-slate-200">Abertura de caixa</td>
                      <td className="px-2 py-1 text-right text-blue-700">R$0,00</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="px-2 py-1 border-r border-slate-200">Total Entrada:</td>
                      <td className="px-2 py-1 text-right"></td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="px-2 py-1 border-r border-slate-200">Total Adicionado:</td>
                      <td className="px-2 py-1 text-right"></td>
                    </tr>
                    <tr className="border-b border-slate-200 bg-sky-100">
                      <td className="px-2 py-1 border-r border-slate-200">Total Geral Entrada:</td>
                      <td className="px-2 py-1 text-right"></td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="px-2 py-1 border-r border-slate-200">Total Despesa:</td>
                      <td className="px-2 py-1 text-right"></td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="px-2 py-1 border-r border-slate-200">Total Devolução:</td>
                      <td className="px-2 py-1 text-right"></td>
                    </tr>
                    <tr className="border-b border-slate-200 text-slate-400">
                      <td className="px-2 py-1 border-r border-slate-200">Total Sangria:</td>
                      <td className="px-2 py-1 text-right"></td>
                    </tr>
                    <tr className="border-b border-slate-200 bg-rose-100">
                      <td className="px-2 py-1 border-r border-slate-200">Total Geral Saída:</td>
                      <td className="px-2 py-1 text-right"></td>
                    </tr>
                    <tr>
                      <td className="px-2 py-1 border-r border-slate-200">Saldo em Caixa:</td>
                      <td className="px-2 py-1 text-right"></td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="flex-1 border border-slate-300 rounded bg-white flex flex-col">
                <div className="bg-slate-100 text-center text-xs font-bold py-1 border-b border-slate-300">
                  Observações
                </div>
                <div className="flex-1 p-2"></div>
              </div>
            </div>

            {/* Movimentação a Prazo */}
            <div className="border border-slate-300 rounded bg-white overflow-hidden">
              <div className="bg-rose-700 text-white text-center font-bold text-xs py-1">
                MOVIMENTAÇÃO FORMA DE PAGAMENTO A PRAZO
              </div>
              <table className="w-full text-xs text-center font-bold">
                <thead className="bg-slate-100 border-b border-slate-300">
                  <tr>
                    <th className="px-2 py-1 border-r border-slate-300">Total Cartão</th>
                    <th className="px-2 py-1 border-r border-slate-300">Total Cheque</th>
                    <th className="px-2 py-1 border-r border-slate-300">Total Crediário</th>
                    <th className="px-2 py-1 border-r border-slate-300">Total Boleto</th>
                    <th className="px-2 py-1 text-rose-600">Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-2 py-1 border-r border-slate-300"></td>
                    <td className="px-2 py-1 border-r border-slate-300 text-blue-700">R$0,00</td>
                    <td className="px-2 py-1 border-r border-slate-300 text-blue-700">R$0,00</td>
                    <td className="px-2 py-1 border-r border-slate-300 text-blue-700">R$0,00</td>
                    <td className="px-2 py-1"></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Sidebar Buttons */}
          <div className="w-48 flex flex-col gap-2">
            <button className="flex-1 bg-cyan-500 text-white font-bold rounded border border-cyan-600 flex flex-col items-center justify-center text-xs shadow-sm">
              Imprimir<br/>(A4)
            </button>
            <button className="flex-1 bg-cyan-500 text-white font-bold rounded border border-cyan-600 flex flex-col items-center justify-center text-xs shadow-sm">
              Imprimir<br/>(58mm)
            </button>
            <button className="flex-1 bg-cyan-500 text-white font-bold rounded border border-cyan-600 flex flex-col items-center justify-center text-xs shadow-sm">
              Imprimir<br/>(80mm)
            </button>
            <button className="flex-1 bg-cyan-600 text-white font-bold rounded border border-cyan-700 flex flex-col items-center justify-center text-xs shadow-sm">
              Imprimir Resumo<br/>(58mm)
            </button>
            <button className="flex-1 bg-cyan-600 text-white font-bold rounded border border-cyan-700 flex flex-col items-center justify-center text-xs shadow-sm">
              Imprimir Resumo<br/>(80mm)
            </button>
            <button className="flex-1 bg-cyan-600 text-white font-bold rounded border border-cyan-700 flex flex-col items-center justify-center text-xs shadow-sm">
              Histórico de caixa<br/>(A4)
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
