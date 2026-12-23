// ===== CONFIGURAÇÃO DA PIZZARIA =====
// Troque o número abaixo pelo WhatsApp real da pizzaria (código do país + DDD + número, só dígitos)
const WHATSAPP_NUMERO = "5513999999999";
const NOME_PIZZARIA = "Forno di Pietra";

// ===== CARDÁPIO =====
// "emoji" é só um placeholder visual. Numa pizzaria real, troque por <img src="fotos/nome.jpg">
const CARDAPIO = [
  {
    id: "marinara",
    nome: "Marinara",
    categoria: "Tradicionais",
    emoji: "🍕",
    preco: 39.90,
    desc: "A mais antiga de Nápoles.",
    ingredientes: ["Molho San Marzano", "Alho", "Orégano", "Azeite extra virgem"],
    alergenos: ["Pode conter traços de glúten"]
  },
  {
    id: "margherita",
    nome: "Margherita",
    categoria: "Tradicionais",
    emoji: "🍕",
    preco: 44.90,
    desc: "Clássica com mussarela de búfala e manjericão fresco.",
    ingredientes: ["Molho de tomate", "Mussarela de búfala", "Manjericão fresco", "Azeite"],
    alergenos: ["Glúten", "Lactose"]
  },
  {
    id: "funghi-tartufo",
    nome: "Funghi e Tartufo",
    categoria: "Especiais",
    emoji: "🍄",
    preco: 69.90,
    desc: "Cogumelos salteados com um toque de trufa negra.",
    ingredientes: ["Mussarela", "Cogumelos frescos", "Creme de trufa", "Parmesão"],
    alergenos: ["Glúten", "Lactose"]
  },
  {
    id: "diavola",
    nome: "Diavola",
    categoria: "Especiais",
    emoji: "🌶️",
    preco: 54.90,
    desc: "Para quem gosta de um calor a mais.",
    ingredientes: ["Molho de tomate", "Mussarela", "Calabresa picante", "Pimenta calabresa"],
    alergenos: ["Glúten", "Lactose"]
  },
  {
    id: "quatro-queijos",
    nome: "Quattro Formaggi",
    categoria: "Especiais",
    emoji: "🧀",
    preco: 59.90,
    desc: "Mussarela, gorgonzola, parmesão e provolone.",
    ingredientes: ["Mussarela", "Gorgonzola", "Parmesão", "Provolone"],
    alergenos: ["Glúten", "Lactose"]
  },
  {
    id: "nutella",
    nome: "Nutella com Morango",
    categoria: "Doces",
    emoji: "🍓",
    preco: 42.90,
    desc: "Massa crocante, nutella quente e morangos frescos.",
    ingredientes: ["Massa de pizza", "Nutella", "Morangos frescos", "Açúcar de confeiteiro"],
    alergenos: ["Glúten", "Lactose", "Avelã"]
  }
];

const BEBIDAS = [
  { nome: "Água mineral 500ml", preco: 6.00 },
  { nome: "Refrigerante lata", preco: 7.50 },
  { nome: "Suco natural 300ml", preco: 10.00 },
  { nome: "Cerveja long neck", preco: 12.00 }
];

// ===== ESTADO =====
let carouselIndex = 0;
let cart = {}; // { id: { item, qty } }

// ===== CARROSSEL =====
const carTrack = document.getElementById("carTrack");
const carDots = document.getElementById("carDots");

function renderCarousel() {
  const item = CARDAPIO[carouselIndex];
  carTrack.innerHTML = `
    <div class="pizza-card" data-id="${item.id}">
      <div class="pizza-visual">${item.emoji}</div>
      <div class="pizza-name">${item.nome}</div>
      <div class="pizza-desc">${item.desc}</div>
      <div class="pizza-price">R$ ${item.preco.toFixed(2).replace(".", ",")}</div>
      <div class="pizza-tap-hint">toque para ver ingredientes ↑</div>
    </div>
  `;
  carTrack.querySelector(".pizza-card").addEventListener("click", () => openModal(item.id));

  carDots.innerHTML = CARDAPIO.map((_, i) =>
    `<span class="car-dot ${i === carouselIndex ? "active" : ""}"></span>`
  ).join("");
}

document.getElementById("prevBtn").addEventListener("click", () => {
  carouselIndex = (carouselIndex - 1 + CARDAPIO.length) % CARDAPIO.length;
  renderCarousel();
});
document.getElementById("nextBtn").addEventListener("click", () => {
  carouselIndex = (carouselIndex + 1) % CARDAPIO.length;
  renderCarousel();
});

// swipe no celular
let touchStartX = 0;
carTrack.addEventListener("touchstart", (e) => touchStartX = e.touches[0].clientX);
carTrack.addEventListener("touchend", (e) => {
  const diff = e.changedTouches[0].clientX - touchStartX;
  if (diff > 40) document.getElementById("prevBtn").click();
  if (diff < -40) document.getElementById("nextBtn").click();
});

// ===== MODAL DE DETALHES =====
const modalOverlay = document.getElementById("modalOverlay");
const modalCard = document.getElementById("modalCard");

function openModal(id) {
  const item = CARDAPIO.find(p => p.id === id);
  const qtyAtual = cart[id] ? cart[id].qty : 0;

  modalCard.innerHTML = `
    <button class="modal-close" id="modalClose">✕</button>
    <h3>${item.nome}</h3>
    <div class="modal-price">R$ ${item.preco.toFixed(2).replace(".", ",")}</div>
    <p>${item.desc}</p>

    <div class="modal-label">Ingredientes</div>
    <div class="modal-chips">
      ${item.ingredientes.map(i => `<span class="chip">${i}</span>`).join("")}
    </div>

    <div class="modal-label">Alergênicos</div>
    <div class="modal-chips">
      ${item.alergenos.map(a => `<span class="chip allergen">${a}</span>`).join("")}
    </div>

    <div class="modal-actions">
      <div class="qty-control">
        <button id="qtyMinus">−</button>
        <span id="qtyValue">${qtyAtual}</span>
        <button id="qtyPlus">+</button>
      </div>
      <button class="btn btn-accent" id="addToCart" style="flex:1">Adicionar ao pedido</button>
    </div>
  `;

  let qty = qtyAtual || 1;
  document.getElementById("qtyValue").textContent = qty;

  document.getElementById("qtyMinus").addEventListener("click", () => {
    qty = Math.max(1, qty - 1);
    document.getElementById("qtyValue").textContent = qty;
  });
  document.getElementById("qtyPlus").addEventListener("click", () => {
    qty = Math.min(20, qty + 1);
    document.getElementById("qtyValue").textContent = qty;
  });
  document.getElementById("addToCart").addEventListener("click", () => {
    cart[id] = { item, qty };
    updateCartBar();
    closeModal();
  });
  document.getElementById("modalClose").addEventListener("click", closeModal);

  modalOverlay.classList.add("open");
}

function closeModal() {
  modalOverlay.classList.remove("open");
}
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

// ===== CARRINHO =====
const cartBar = document.getElementById("cartBar");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

function updateCartBar() {
  const entries = Object.values(cart);
  const totalItens = entries.reduce((s, e) => s + e.qty, 0);
  const totalValor = entries.reduce((s, e) => s + e.qty * e.item.preco, 0);

  cartCount.textContent = totalItens;
  cartTotal.textContent = `R$ ${totalValor.toFixed(2).replace(".", ",")}`;
  cartBar.classList.toggle("visible", totalItens > 0);
}

document.getElementById("cartSend").addEventListener("click", () => {
  const entries = Object.values(cart);
  if (entries.length === 0) return;

  let msg = `Olá! Quero fazer um pedido no *${NOME_PIZZARIA}*:%0A%0A`;
  entries.forEach(e => {
    msg += `• ${e.qty}x ${e.item.nome} — R$ ${(e.qty * e.item.preco).toFixed(2).replace(".", ",")}%0A`;
  });
  const total = entries.reduce((s, e) => s + e.qty * e.item.preco, 0);
  msg += `%0A*Total: R$ ${total.toFixed(2).replace(".", ",")}*`;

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
      html += `<div class="menu-item"><span>${p.nome}</span><span>R$ ${p.preco.toFixed(2).replace(".", ",")}</span></div>`;
    });
    html += `</div>`;
  });

  html += `<div class="menu-group"><h3>Bebidas</h3>`;
  BEBIDAS.forEach(b => {
    html += `<div class="menu-item"><span>${b.nome}</span><span>R$ ${b.preco.toFixed(2).replace(".", ",")}</span></div>`;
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
renderCarousel();
renderMenuCompleto();
