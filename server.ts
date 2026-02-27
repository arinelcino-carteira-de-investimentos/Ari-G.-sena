import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("sav.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS empresas (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    cnpj TEXT UNIQUE NOT NULL,
    endereco TEXT,
    telefone TEXT,
    email TEXT,
    logo_url TEXT
  );

  CREATE TABLE IF NOT EXISTS clientes (
    id TEXT PRIMARY KEY,
    codigo INTEGER,
    nome TEXT NOT NULL,
    cpf_cnpj TEXT,
    celular TEXT,
    telefone TEXT,
    email TEXT,
    endereco TEXT,
    limite_credito REAL DEFAULT 0,
    debito REAL DEFAULT 0,
    status TEXT DEFAULT 'ATIVO'
  );

  CREATE TABLE IF NOT EXISTS produtos (
    id TEXT PRIMARY KEY,
    codigo_barras TEXT UNIQUE,
    descricao TEXT NOT NULL,
    unidade TEXT,
    preco_venda_vista REAL DEFAULT 0,
    preco_venda_prazo REAL DEFAULT 0,
    estoque_atual REAL DEFAULT 0,
    estoque_minimo REAL DEFAULT 0,
    foto_url TEXT,
    ativo INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS vendas (
    id TEXT PRIMARY KEY,
    numero_venda INTEGER NOT NULL,
    data_hora TEXT DEFAULT CURRENT_TIMESTAMP,
    id_cliente TEXT,
    total_bruto REAL DEFAULT 0,
    total_desconto REAL DEFAULT 0,
    total_liquido REAL DEFAULT 0,
    observacoes TEXT,
    status TEXT DEFAULT 'FINALIZADA',
    FOREIGN KEY(id_cliente) REFERENCES clientes(id)
  );

  CREATE TABLE IF NOT EXISTS itens_venda (
    id TEXT PRIMARY KEY,
    id_venda TEXT,
    id_produto TEXT,
    quantidade REAL NOT NULL,
    preco_unitario REAL NOT NULL,
    total_liquido REAL NOT NULL,
    FOREIGN KEY(id_venda) REFERENCES vendas(id),
    FOREIGN KEY(id_produto) REFERENCES produtos(id)
  );

  CREATE TABLE IF NOT EXISTS contas_receber (
    id TEXT PRIMARY KEY,
    id_venda TEXT,
    data_vencimento TEXT NOT NULL,
    valor REAL NOT NULL,
    pago INTEGER DEFAULT 0,
    data_pagamento TEXT,
    FOREIGN KEY(id_venda) REFERENCES vendas(id)
  );

  CREATE TABLE IF NOT EXISTS contas_pagar (
    id TEXT PRIMARY KEY,
    descricao TEXT NOT NULL,
    data_vencimento TEXT NOT NULL,
    valor REAL NOT NULL,
    pago INTEGER DEFAULT 0,
    data_pagamento TEXT,
    categoria TEXT
  );

  CREATE TABLE IF NOT EXISTS movimentacoes_caixa (
    id TEXT PRIMARY KEY,
    tipo TEXT NOT NULL, -- 'ENTRADA' or 'SAIDA'
    descricao TEXT NOT NULL,
    valor REAL NOT NULL,
    data_hora TEXT DEFAULT CURRENT_TIMESTAMP,
    categoria TEXT
  );
`);

// Migration: Add foto_url to produtos if not exists
try {
  db.prepare("ALTER TABLE produtos ADD COLUMN foto_url TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN marca TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN sku TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN tipo TEXT DEFAULT 'PRODUTO'").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN balanca INTEGER DEFAULT 0").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN preco_compra REAL DEFAULT 0").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN margem_lucro REAL DEFAULT 0").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN preco_cartao REAL DEFAULT 0").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN categoria TEXT DEFAULT 'PADRÃO'").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN fornecedor TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN referencia TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN tamanho TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN garantia TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN data_validade TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN controlar_estoque INTEGER DEFAULT 1").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN local_estoque TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE produtos ADD COLUMN observacoes TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE vendas ADD COLUMN observacoes TEXT").run();
} catch (e) {}

// Seed initial data if empty
const empresaCount = db.prepare("SELECT COUNT(*) as count FROM empresas").get() as { count: number };
if (empresaCount.count === 0) {
  db.prepare("INSERT INTO empresas (id, nome, cnpj, endereco, telefone, email) VALUES (?, ?, ?, ?, ?, ?)").run(
    "1",
    "ETHECNC INSTALAÇÕES E PROJETOS LTDA",
    "58.319.736/0001-07",
    "ESTRADA DAS LAGRIMAS, 429, IPIRANGA, SÃO PAULO - SP",
    "(11) 94046-2611",
    "contato@ethecnc.com.br"
  );

  // Seed some products
  const products = [
    ["p1", "7897250329852", "Cap Esgoto PVC DN 100", "UN", 9.92, 12.00, 50, 10],
    ["p2", "7898543593001", "Placa 3 Postos 4x2", "UN", 5.74, 7.50, 100, 20],
    ["p3", "7898904869002", "Módulo Tomada 10A", "UN", 10.06, 13.00, 80, 15],
    ["p4", "7891960180003", "Adesivo Instantâneo", "UN", 17.58, 22.00, 30, 5],
  ];

  for (const p of products) {
    db.prepare("INSERT INTO produtos (id, codigo_barras, descricao, unidade, preco_venda_vista, preco_venda_prazo, estoque_atual, estoque_minimo) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(...p);
  }

  // Seed some clients
  const clients = [
    ["c1", 1, "CONDOMINIO ROYAL", "12.345.678/0001-99", "(11) 98888-7777", "royal@condo.com", "Av. Paulista, 1000", 5000, 802.85],
    ["c2", 2, "BENATON SPECIALIST", "98.765.432/0001-11", "(11) 97777-6666", "contato@benaton.com", "Rua Augusta, 500", 10000, 0],
  ];

  for (const c of clients) {
    db.prepare("INSERT INTO clientes (id, codigo, nome, cpf_cnpj, celular, email, endereco, limite_credito, debito) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").run(...c);
  }

  // Seed some accounts payable
  const payables = [
    ["cp1", "ALUGUEL FEVEREIRO", "2026-02-25", 1800.00, 0, null, "FIXO"],
    ["cp2", "ENERGIA ELÉTRICA", "2026-02-23", 350.00, 0, null, "VARIÁVEL"],
    ["cp3", "INTERNET", "2026-02-20", 120.00, 1, "2026-02-18", "FIXO"],
  ];

  for (const cp of payables) {
    db.prepare("INSERT INTO contas_pagar (id, descricao, data_vencimento, valor, pago, data_pagamento, categoria) VALUES (?, ?, ?, ?, ?, ?, ?)").run(...cp);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/empresa", (req, res) => {
    const empresa = db.prepare("SELECT * FROM empresas LIMIT 1").get();
    res.json(empresa);
  });

  app.get("/api/dashboard/stats", (req, res) => {
    const vendasHoje = db.prepare("SELECT COUNT(*) as count, SUM(total_liquido) as total FROM vendas WHERE date(data_hora) = date('now')").get() as any;
    const clientesAtivos = db.prepare("SELECT COUNT(*) as count FROM clientes WHERE status = 'ATIVO'").get() as any;
    const produtosEstoque = db.prepare("SELECT COUNT(*) as count FROM produtos WHERE estoque_atual > 0").get() as any;
    const contasPagarVencendo = db.prepare("SELECT SUM(valor) as total FROM contas_pagar WHERE pago = 0 AND data_vencimento <= date('now')").get() as any;
    
    res.json({
      vendasHoje: vendasHoje.total || 0,
      vendasCount: vendasHoje.count || 0,
      clientesAtivos: clientesAtivos.count || 0,
      produtosEstoque: produtosEstoque.count || 0,
      contasPagarVencendo: contasPagarVencendo.total || 0
    });
  });

  app.get("/api/clientes", (req, res) => {
    const clientes = db.prepare("SELECT * FROM clientes ORDER BY nome").all();
    res.json(clientes);
  });

  app.post("/api/clientes", (req, res) => {
    const { nome, cpf_cnpj, celular, telefone, email, endereco, limite_credito, debito } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    const lastCodigo = (db.prepare("SELECT MAX(codigo) as max FROM clientes").get() as any).max || 0;
    const codigo = lastCodigo + 1;
    
    db.prepare("INSERT INTO clientes (id, codigo, nome, cpf_cnpj, celular, telefone, email, endereco, limite_credito, debito) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(
      id, codigo, nome, cpf_cnpj, celular, telefone, email, endereco, limite_credito, debito || 0
    );
    res.json({ id, nome, codigo });
  });

  app.put("/api/clientes/:id", (req, res) => {
    const { id } = req.params;
    const { nome, cpf_cnpj, celular, telefone, email, endereco, limite_credito, debito } = req.body;
    db.prepare("UPDATE clientes SET nome = ?, cpf_cnpj = ?, celular = ?, telefone = ?, email = ?, endereco = ?, limite_credito = ?, debito = ? WHERE id = ?").run(
      nome, cpf_cnpj, celular, telefone, email, endereco, limite_credito, debito, id
    );
    res.json({ id, nome });
  });

  app.get("/api/produtos", (req, res) => {
    const produtos = db.prepare("SELECT * FROM produtos ORDER BY descricao").all();
    res.json(produtos);
  });

  app.post("/api/produtos", (req, res) => {
    const { 
      codigo_barras, descricao, unidade, preco_venda_vista, preco_venda_prazo, 
      estoque_atual, estoque_minimo, foto_url, ativo, marca, sku,
      tipo, balanca, preco_compra, margem_lucro, preco_cartao, categoria, 
      fornecedor, referencia, tamanho, garantia, data_validade, controlar_estoque, 
      local_estoque, observacoes
    } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    db.prepare(`
      INSERT INTO produtos (
        id, codigo_barras, descricao, unidade, preco_venda_vista, preco_venda_prazo, 
        estoque_atual, estoque_minimo, foto_url, ativo, marca, sku,
        tipo, balanca, preco_compra, margem_lucro, preco_cartao, categoria,
        fornecedor, referencia, tamanho, garantia, data_validade, controlar_estoque,
        local_estoque, observacoes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, codigo_barras || null, descricao, unidade, preco_venda_vista, preco_venda_prazo, 
      estoque_atual, estoque_minimo, foto_url, ativo ?? 1, marca, sku,
      tipo || 'PRODUTO', balanca || 0, preco_compra || 0, margem_lucro || 0, preco_cartao || 0, categoria || 'PADRÃO',
      fornecedor, referencia, tamanho, garantia, data_validade, controlar_estoque ?? 1,
      local_estoque, observacoes
    );
    res.json({ id, descricao });
  });

  app.put("/api/produtos/:id", (req, res) => {
    const { id } = req.params;
    const { 
      codigo_barras, descricao, unidade, preco_venda_vista, preco_venda_prazo, 
      estoque_atual, estoque_minimo, foto_url, ativo, marca, sku,
      tipo, balanca, preco_compra, margem_lucro, preco_cartao, categoria, 
      fornecedor, referencia, tamanho, garantia, data_validade, controlar_estoque, 
      local_estoque, observacoes
    } = req.body;
    db.prepare(`
      UPDATE produtos SET 
        codigo_barras = ?, descricao = ?, unidade = ?, preco_venda_vista = ?, preco_venda_prazo = ?, 
        estoque_atual = ?, estoque_minimo = ?, foto_url = ?, ativo = ?, marca = ?, sku = ?,
        tipo = ?, balanca = ?, preco_compra = ?, margem_lucro = ?, preco_cartao = ?, categoria = ?,
        fornecedor = ?, referencia = ?, tamanho = ?, garantia = ?, data_validade = ?, controlar_estoque = ?,
        local_estoque = ?, observacoes = ?
      WHERE id = ?
    `).run(
      codigo_barras || null, descricao, unidade, preco_venda_vista, preco_venda_prazo, 
      estoque_atual, estoque_minimo, foto_url, ativo, marca, sku,
      tipo, balanca, preco_compra, margem_lucro, preco_cartao, categoria,
      fornecedor, referencia, tamanho, garantia, data_validade, controlar_estoque,
      local_estoque, observacoes, id
    );
    res.json({ id, descricao });
  });

  app.post("/api/vendas", (req, res) => {
    const { id_cliente, total_bruto, total_desconto, total_liquido, itens, pagamentos, observacoes } = req.body;
    const id_venda = Math.random().toString(36).substr(2, 9);
    const numero_venda = (db.prepare("SELECT MAX(numero_venda) as max FROM vendas").get() as any).max + 1 || 1;

    const transaction = db.transaction(() => {
      db.prepare("INSERT INTO vendas (id, numero_venda, id_cliente, total_bruto, total_desconto, total_liquido, observacoes) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
        id_venda, numero_venda, id_cliente, total_bruto, total_desconto, total_liquido, observacoes
      );

      for (const item of itens) {
        const id_item = Math.random().toString(36).substr(2, 9);
        db.prepare("INSERT INTO itens_venda (id, id_venda, id_produto, quantidade, preco_unitario, total_liquido) VALUES (?, ?, ?, ?, ?, ?)").run(
          id_item, id_venda, item.id_produto, item.quantidade, item.preco_unitario, item.total_liquido
        );
        // Update stock
        db.prepare("UPDATE produtos SET estoque_atual = estoque_atual - ? WHERE id = ?").run(item.quantidade, item.id_produto);
      }

      // Handle payments
      for (const pg of pagamentos) {
        if (pg.tipo === 'CREDIARIO') {
          const id_cr = Math.random().toString(36).substr(2, 9);
          db.prepare("INSERT INTO contas_receber (id, id_venda, data_vencimento, valor) VALUES (?, ?, ?, ?)").run(
            id_cr, id_venda, pg.vencimento, pg.valor
          );
          // Update client debt
          if (id_cliente) {
            db.prepare("UPDATE clientes SET debito = debito + ? WHERE id = ?").run(pg.valor, id_cliente);
          }
        } else {
          // Immediate cash entry
          const id_mov = Math.random().toString(36).substr(2, 9);
          db.prepare("INSERT INTO movimentacoes_caixa (id, tipo, descricao, valor, categoria) VALUES (?, ?, ?, ?, ?)").run(
            id_mov, 'ENTRADA', `VENDA #${numero_venda}`, pg.valor, 'VENDAS'
          );
        }
      }
    });

    transaction();
    res.json({ id: id_venda, numero_venda });
  });

  app.get("/api/vendas", (req, res) => {
    const vendas = db.prepare(`
      SELECT v.*, c.nome as cliente_nome 
      FROM vendas v 
      LEFT JOIN clientes c ON v.id_cliente = c.id 
      ORDER BY v.data_hora DESC
    `).all();
    res.json(vendas);
  });

  app.get("/api/vendas/:id", (req, res) => {
    const { id } = req.params;
    const venda = db.prepare(`
      SELECT v.*, c.nome as cliente_nome, c.cpf_cnpj as cliente_cpf_cnpj
      FROM vendas v 
      LEFT JOIN clientes c ON v.id_cliente = c.id 
      WHERE v.id = ?
    `).get() as any;
    
    if (!venda) return res.status(404).json({ error: 'Venda não encontrada' });
    
    const itens = db.prepare(`
      SELECT iv.*, p.descricao, p.foto_url, p.codigo_barras, p.preco_venda_vista
      FROM itens_venda iv 
      JOIN produtos p ON iv.id_produto = p.id 
      WHERE iv.id_venda = ?
    `).all();
    
    res.json({ ...venda, itens });
  });

  app.post("/api/vendas/:id/estorno", (req, res) => {
    const { id } = req.params;
    
    const transaction = db.transaction(() => {
      const venda = db.prepare("SELECT * FROM vendas WHERE id = ?").get() as any;
      if (!venda || venda.status === 'ESTORNADA') throw new Error('Venda não encontrada ou já estornada');

      // 1. Update sale status
      db.prepare("UPDATE vendas SET status = 'ESTORNADA' WHERE id = ?").run(id);

      // 2. Revert stock
      const itens = db.prepare("SELECT * FROM itens_venda WHERE id_venda = ?").all() as any[];
      for (const item of itens) {
        db.prepare("UPDATE produtos SET estoque_atual = estoque_atual + ? WHERE id = ?").run(item.quantidade, item.id_produto);
      }

      // 3. Revert client debt if crediario
      const crediario = db.prepare("SELECT * FROM contas_receber WHERE id_venda = ?").all() as any[];
      for (const cr of crediario) {
        if (venda.id_cliente) {
          db.prepare("UPDATE clientes SET debito = debito - ? WHERE id = ?").run(cr.valor, venda.id_cliente);
        }
        db.prepare("DELETE FROM contas_receber WHERE id = ?").run(cr.id);
      }

      // 4. Revert cash movements
      db.prepare("DELETE FROM movimentacoes_caixa WHERE descricao = ?").run(`VENDA #${venda.numero_venda}`);
    });

    try {
      transaction();
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  // Financial Routes
  app.get("/api/financeiro/contas-receber", (req, res) => {
    const contas = db.prepare(`
      SELECT cr.*, v.numero_venda, c.nome as cliente_nome 
      FROM contas_receber cr
      JOIN vendas v ON cr.id_venda = v.id
      JOIN clientes c ON v.id_cliente = c.id
      ORDER BY cr.data_vencimento
    `).all();
    res.json(contas);
  });

  app.get("/api/financeiro/contas-pagar", (req, res) => {
    const contas = db.prepare("SELECT * FROM contas_pagar ORDER BY data_vencimento").all();
    res.json(contas);
  });

  app.post("/api/financeiro/contas-pagar", (req, res) => {
    const { descricao, data_vencimento, valor, categoria } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    db.prepare("INSERT INTO contas_pagar (id, descricao, data_vencimento, valor, categoria) VALUES (?, ?, ?, ?, ?)").run(
      id, descricao, data_vencimento, valor, categoria
    );
    res.json({ id, descricao });
  });

  app.put("/api/financeiro/contas-pagar/:id", (req, res) => {
    const { id } = req.params;
    const { descricao, data_vencimento, valor, categoria } = req.body;
    db.prepare("UPDATE contas_pagar SET descricao = ?, data_vencimento = ?, valor = ?, categoria = ? WHERE id = ?").run(
      descricao, data_vencimento, valor, categoria, id
    );
    res.json({ id, descricao });
  });

  app.put("/api/financeiro/contas-receber/:id", (req, res) => {
    const { id } = req.params;
    const { data_vencimento, valor } = req.body;
    db.prepare("UPDATE contas_receber SET data_vencimento = ?, valor = ? WHERE id = ?").run(
      data_vencimento, valor, id
    );
    res.json({ id });
  });

  app.post("/api/financeiro/baixar-pagar", (req, res) => {
    const { id } = req.body;
    const conta = db.prepare("SELECT * FROM contas_pagar WHERE id = ?").get() as any;
    if (conta) {
      db.prepare("UPDATE contas_pagar SET pago = 1, data_pagamento = CURRENT_TIMESTAMP WHERE id = ?").run(id);
      // Register cash exit
      const id_mov = Math.random().toString(36).substr(2, 9);
      db.prepare("INSERT INTO movimentacoes_caixa (id, tipo, descricao, valor, categoria) VALUES (?, ?, ?, ?, ?)").run(
        id_mov, 'SAIDA', `PAGTO: ${conta.descricao}`, conta.valor, conta.categoria
      );
    }
    res.json({ success: true });
  });

  app.get("/api/financeiro/fluxo-caixa", (req, res) => {
    const movs = db.prepare("SELECT * FROM movimentacoes_caixa ORDER BY data_hora DESC LIMIT 50").all();
    res.json(movs);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
