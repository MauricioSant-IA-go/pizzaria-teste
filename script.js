// ===== CONFIGURAÇÃO DA PIZZARIA =====
// Troque pelo WhatsApp real da pizzaria (código do país + DDD + número, só dígitos)
const WHATSAPP_NUMERO = "5513999999999";
const NOME_PIZZARIA = "Forno di Pietra";

// ===== CARDÁPIO =====
// "sauce" e "toppings" geram o desenho da pizza em CSS (sem depender de fotos externas).
// Numa pizzaria real, basta trocar o .pizza-disc por uma <img> com a foto do prato.
const CARDAPIO = [
  {
    id: "marinara",
    nome: "Marinara",
    categoria: "Tradicionais",
    desc: "A mais antiga de Nápoles. Sem queijo: tomate, alho e azeite bom.",
    precoBase: 39.90,
    sauce: "#b4341f",
    toppings: [
      { color: "#2f6b2f", top: "20%", left: "30%", size: 10 },
      { color: "#2f6b2f", top: "55%", left: "65%", size: 9 },
      { color: "#2f6b2f", top: "70%", left: "35%", size: 8 }
    ],
    ingredientes: ["Molho San Marzano", "Alho", "Orégano", "Azeite extra virgem"],
    alergenos: ["Pode conter traços de glúten"]
  },
  {
    id: "margherita",
    nome: "Margherita",
    categoria: "Tradicionais",
    desc: "Clássica com mussarela de búfala e manjericão fresco.",
    precoBase: 44.90,
    sauce: "#b4341f",
    toppings: [
      { color: "#fff6e6", top: "25%", left: "25%", size: 26 },
      { color: "#fff6e6", top: "50%", left: "60%", size: 22 },
      { color: "#fff6e6", top: "70%", left: "30%", size: 18 },
      { color: "#2f6b2f", top: "30%", left: "55%", size: 10 },
      { color: "#2f6b2f", top: "65%", left: "65%", size: 9 }
    ],
    ingredientes: ["Molho de tomate", "Mussarela de búfala", "Manjericão fresco", "Azeite"],
    alergenos: ["Glúten", "Lactose"]
  },
  {
    id: "funghi-tartufo",
    nome: "Funghi e Tartufo",
    categoria: "Especiais",
    desc: "Base branca de creme de trufa, cogumelos de temporada e lascas de parmesão.",
    precoBase: 69.90,
    sauce: "#d8c9a3",
    toppings: [
      { color: "#6b4a2f", top: "25%", left: "35%", size: 18 },
      { color: "#6b4a2f", top: "55%", left: "60%", size: 20 },
      { color: "#6b4a2f", top: "65%", left: "30%", size: 14 },
      { color: "#efe7d3", top: "35%", left: "60%", size: 10 }
    ],
    ingredientes: ["Creme de trufa", "Cogumelos frescos", "Parmesão 24 meses", "Rúcula"],
    alergenos: ["Glúten", "Lactose"]
  },
  {
    id: "diavola",
    nome: "Diavola",
    categoria: "Especiais",
    desc: "Para quem gosta de um calor a mais na massa.",
    precoBase: 54.90,
    sauce: "#b4341f",
    toppings: [
      { color: "#7a1f1f", top: "22%", left: "30%", size: 16 },
      { color: "#7a1f1f", top: "40%", left: "60%", size: 16 },
      { color: "#7a1f1f", top: "60%", left: "35%", size: 16 },
      { color: "#7a1f1f", top: "65%", left: "62%", size: 14 }
    ],
    ingredientes: ["Molho de tomate", "Mussarela", "Calabresa picante", "Pimenta calabresa"],
    alergenos: ["Glúten", "Lactose"]
  },
  {
    id: "quatro-queijos",
    nome: "Quattro Formaggi",
    categoria: "Especiais",
    desc: "Mussarela, gorgonzola, parmesão e provolone.",
    precoBase: 59.90,
    sauce: "#e8dcb8",
    toppings: [
      { color: "#3d5a80", top: "30%", left: "35%", size: 14 },
      { color: "#fff6e6", top: "55%", left: "60%", size: 18 },
      { color: "#f1c40f", top: "65%", left: "30%", size: 12 }
    ],
    ingredientes: ["Mussarela", "Gorgonzola", "Parmesão", "Provolone"],
    alergenos: ["Glúten", "Lactose"]
  },
  {
    id: "nutella",
    nome: "Nutella com Morango",
    categoria: "Doces",
    desc: "Massa crocante, nutella quente e morangos frescos.",
    precoBase: 42.90,
    sauce: "#4a2c1d",
    toppings: [
      { color: "#c0392b", top: "25%", left: "30%", size: 14 },
      { color: "#c0392b", top: "55%", left: "62%", size: 14 },
      { color: "#c0392b", top: "68%", left: "35%", size: 12 }
    ],
    ingredientes: ["Massa de pizza", "Nutella", "Morangos frescos", "Açúcar de confeiteiro"],
    alergenos: ["Glúten", "Lactose", "Avelã"]
  }
];

const TAMANHOS = [
  { id: "normal", label: "Normal · 30 cm", delta: 0 },
  { id: "grande", label: "Grande · 36 cm", delta: 3 }
];

const BEBIDAS = [
  { nome: "Água mineral 500ml", preco: 6.00 },
  { nome: "Refrigerante lata", preco: 7.50 },
  { nome: "Suco natural 300ml", preco: 10.00 },
  { nome: "Cerveja long neck", preco: 12.00 }
];

// ===== ESTADO =====
let wheelIndex = 0;
let expandedId = null;
let detailSize = TAMANHOS[0].id;
let detailQty = 1;
let cart = {}; // chave: `${id}__${sizeId}` -> { item, size, qty }

function fmt(v) {
  return "R$ " + v.toFixed(2).replace(".", ",");
}

// ===== DESENHO DA PIZZA (CSS) =====
function buildPizzaDisc(item) {
  const div = document.createElement("div");
  div.className = "pizza-disc";
  div.style.setProperty("--sauce", item.sauce);
  item.toppings.forEach(t => {
    const dot = document.createElement("span");
    dot.className = "topping";
    dot.style.background = t.color;
    dot.style.width = t.size + "px";
    dot.style.height = t.size + "px";
    dot.style.top = t.top;
    dot.style.left = t.left;
    div.appendChild(dot);
  });
  return div;
}

// ===== RODA (WHEEL) =====
const wheelTrack = document.getElementById("wheelTrack");
const wheelBasicInfo = document.getElementById("wheelBasicInfo");
const carDots = document.getElementById("carDots");
const carHint = document.getElementById("carHint");

function renderWheel() {
  wheelTrack.innerHTML = "";

  CARDAPIO.forEach((item, i) => {
    const wrap = document.createElement("div");
    wrap.className = "wheel-pizza";
    wrap.appendChild(buildPizzaDisc(item));

    // posição relativa ao item ativo: -1 (anterior), 0 (atual), 1 (próximo), etc.
    let rel = i - wheelIndex;
    // aproxima para o caminho mais curto (efeito de roda contínua)
    if (rel > CARDAPIO.length / 2) rel -= CARDAPIO.length;
    if (rel < -CARDAPIO.length / 2) rel += CARDAPIO.length;

    const offsetPx = rel * 130;
    let scale = 1, opacity = 1;
    if (rel === 0) { scale = 1; opacity = 1; }
    else if (Math.abs(rel) === 1) { scale = 0.68; opacity = 0.55; }
    else { scale = 0.5; opacity = 0; }

    wrap.style.transform = `translateX(${offsetPx}px) scale(${scale})`;
    wrap.style.opacity = opacity;
    wrap.style.zIndex = rel === 0 ? 5 : 1;

    wrap.querySelector(".pizza-disc").addEventListener("click", () => {
      if (rel === 0) openDetail(item.id);
      else goTo(i);
    });

    wheelTrack.appendChild(wrap);
  });

  const atual = CARDAPIO[wheelIndex];
  wheelBasicInfo.innerHTML = `
    <div class="pizza-name">${atual.nome}</div>
    <div class="pizza-desc">${atual.desc}</div>
    <span class="pizza-price">${fmt(atual.precoBase)}</span>
    <button class="btn btn-accent" id="verPedirBtn">Ver e pedir</button>
  `;
  document.getElementById("verPedirBtn").addEventListener("click", () => openDetail(atual.id));

  carDots.innerHTML = CARDAPIO.map((_, i) =>
    `<span class="car-dot ${i === wheelIndex ? "active" : ""}"></span>`
  ).join("");
}

function goTo(i) {
  wheelIndex = (i + CARDAPIO.length) % CARDAPIO.length;
  renderWheel();
}

document.getElementById("prevBtn").addEventListener("click", () => goTo(wheelIndex - 1));
document.getElementById("nextBtn").addEventListener("click", () => goTo(wheelIndex + 1));

// swipe no celular
let touchStartX = 0;
document.getElementById("wheelView").addEventListener("touchstart", (e) => touchStartX = e.touches[0].clientX);
document.getElementById("wheelView").addEventListener("touchend", (e) => {
  const diff = e.changedTouches[0].clientX - touchStartX;
  if (diff > 40) goTo(wheelIndex - 1);
  if (diff < -40) goTo(wheelIndex + 1);
});

// ===== VISÃO EXPANDIDA (toque na pizza) =====
const wheelCard = document.getElementById("wheelCard");
const detailVisual = document.getElementById("detailVisual");
const detailPanel = document.getElementById("detailPanel");

function openDetail(id) {
  expandedId = id;
  const idx = CARDAPIO.findIndex(p => p.id === id);
  wheelIndex = idx;

  const existing = Object.values(cart).find(e => e.item.id === id);
  detailSize = existing ? existing.size.id : TAMANHOS[0].id;
  detailQty = existing ? existing.qty : 1;

  renderDetail();
  wheelCard.classList.add("expanded");
  carHint.textContent = "Escolha o tamanho e adicione ao pedido.";
}

function closeDetail() {
  expandedId = null;
  wheelCard.classList.remove("expanded");
  carHint.textContent = "Deslize ou use as setas. Toque na pizza para ver ingredientes, alergênicos e tamanho.";
  renderWheel();
}

function renderDetail() {
  const item = CARDAPIO.find(p => p.id === expandedId);
  const idx = CARDAPIO.findIndex(p => p.id === expandedId);

  detailVisual.innerHTML = "";
  detailVisual.appendChild(buildPizzaDisc(item));

  const tamanhoAtual = TAMANHOS.find(t => t.id === detailSize);
  const precoUnit = item.precoBase + tamanhoAtual.delta;

  detailPanel.innerHTML = `
    <button class="detail-close" id="detailCloseBtn">✕</button>
    <div class="detail-counter">${String(idx + 1).padStart(2, "0")} / ${String(CARDAPIO.length).padStart(2, "0")}</div>
    <h3>${item.nome}</h3>
    <p class="detail-desc">${item.desc}</p>

    <div class="detail-label">Ingredientes</div>
    <div class="chips">${item.ingredientes.map(i => `<span class="chip">${i}</span>`).join("")}</div>

    <div class="detail-label">Alergênicos</div>
    <div class="chips">${item.alergenos.map(a => `<span class="chip allergen">${a}</span>`).join("")}</div>

    <div class="detail-label">Tamanho</div>
    <div class="size-options">
      ${TAMANHOS.map(t => `
        <div class="size-option ${t.id === detailSize ? "selected" : ""}" data-size="${t.id}">
          <strong>${t.label.split(" · ")[0]}</strong>${t.label.split(" · ")[1]}${t.delta > 0 ? ` (+${fmt(t.delta)})` : ""}
        </div>
      `).join("")}
    </div>

    <div class="detail-actions">
      <div class="qty-control">
        <button id="qtyMinus">−</button>
        <span id="qtyValue">${detailQty}</span>
        <button id="qtyPlus">+</button>
      </div>
      <button class="btn btn-accent add-to-order" id="addToCart">Adicionar ao pedido · ${fmt(precoUnit * detailQty)}</button>
    </div>
  `;

  detailPanel.querySelector("#detailCloseBtn").addEventListener("click", closeDetail);

  detailPanel.querySelectorAll(".size-option").forEach(el => {
    el.addEventListener("click", () => {
      detailSize = el.dataset.size;
      renderDetail();
    });
  });

  detailPanel.querySelector("#qtyMinus").addEventListener("click", () => {
    detailQty = Math.max(1, detailQty - 1);
    renderDetail();
  });
  detailPanel.querySelector("#qtyPlus").addEventListener("click", () => {
    detailQty = Math.min(20, detailQty + 1);
    renderDetail();
  });

  detailPanel.querySelector("#addToCart").addEventListener("click", () => {
    const key = `${item.id}__${detailSize}`;
    cart[key] = { item, size: tamanhoAtual, qty: detailQty };
    updateCartBar();
    showToast(`${item.nome} ${tamanhoAtual.label.split(" · ")[0].toLowerCase()} adicionada ao pedido`);
    closeDetail();
  });
}

// ===== TOAST =====
const toastEl = document.getElementById("toast");
let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("visible"), 2600);
}

// ===== CARRINHO =====
const cartBar = document.getElementById("cartBar");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

function updateCartBar() {
  const entries = Object.values(cart);
  const totalItens = entries.reduce((s, e) => s + e.qty, 0);
  const totalValor = entries.reduce((s, e) => s + e.qty * (e.item.precoBase + e.size.delta), 0);

  cartCount.textContent = totalItens;
  cartTotal.textContent = fmt(totalValor);
  cartBar.classList.toggle("visible", totalItens > 0);
}

document.getElementById("cartSend").addEventListener("click", () => {
  const entries = Object.values(cart);
  if (entries.length === 0) return;

  let msg = `Olá! Quero fazer um pedido no *${NOME_PIZZARIA}*:%0A%0A`;
  entries.forEach(e => {
    const preco = e.item.precoBase + e.size.delta;
    msg += `• ${e.qty}x ${e.item.nome} (${e.size.label}) — ${fmt(preco * e.qty)}%0A`;
  });
  const total = entries.reduce((s, e) => s + e.qty * (e.item.precoBase + e.size.delta), 0);
  msg += `%0A*Total: ${fmt(total)}*`;

  window.open(`https://wa.me/${WHATSAPP_NUMERO}?text=${msg}`, "_blank");
});

// ===== CARTA COMPLETA =====
const menuGroups = document.getElementById("menuGroups");

function renderMenuCompleto() {
  const categorias = [...new Set(CARDAPIO.map(p => p.categoria))];
  let html = "";

  categorias.forEach(cat => {
    html += `<div class="menu-group"><h3>${cat}</h3>`;
    CARDAPIO.filter(p => p.categoria === cat).forEach(p => {
      html += `<div class="menu-item"><span class="menu-item-thumb"></span><span class="menu-item-name">${p.nome}</span><span>${fmt(p.precoBase)}</span></div>`;
    });
    html += `</div>`;
  });

  html += `<div class="menu-group"><h3>Bebidas</h3>`;
  BEBIDAS.forEach(b => {
    html += `<div class="menu-item"><span class="menu-item-thumb"></span><span class="menu-item-name">${b.nome}</span><span>${fmt(b.preco)}</span></div>`;
  });
  html += `</div>`;

  menuGroups.innerHTML = html;
}

// ===== RESERVAS =====
document.getElementById("resForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = document.getElementById("resNome").value;
  const data = document.getElementById("resData").value;
  const hora = document.getElementById("resHora").value;
  const pessoas = document.getElementById("resPessoas").value;

  const msg = `Olá! Quero reservar uma mesa no *${NOME_PIZZARIA}*:%0A%0A` +
    `Nome: ${nome}%0AData: ${data}%0AHora: ${hora}%0APessoas: ${pessoas}`;

  window.open(`https://wa.me/${WHATSAPP_NUMERO}?text=${msg}`, "_blank");
});

// ===== INIT =====
renderWheel();
renderMenuCompleto();
