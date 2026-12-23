// ===== CONFIGURAÇÃO DA PIZZARIA =====
// Troque pelo WhatsApp real da pizzaria (código do país + DDD + número, só dígitos)
const WHATSAPP_NUMERO = "5513999999999";
const NOME_PIZZARIA = "Pizzaria SUA PIZZA";

// ===== CARDÁPIO =====
// Cada item tem "foto" (foto real da pizza, usada na roda e no detalhe) e também
// "sauce"/"cheese"/"toppings" como fallback — se "foto" não carregar ou for removida,
// basta apagar o campo "foto" que a pizza volta a ser desenhada em CSS.
// Numa pizzaria real, troque a URL de "foto" pela foto do prato da própria casa.
const CARDAPIO = [
  {
    id: "calabresa",
    foto: "fotos/calabresa.jpg",
    nome: "Calabresa com Cebola",
    categoria: "Tradicionais",
    desc: "Sem queijo: calabresa fatiada, cebola roxa e molho de tomate temperado.",
    precoBase: 42.90,
    sauce: "#b4341f",
    comQueijo: false,
    toppings: ["calabresa", "calabresa", "calabresa", "onion", "onion"],
    ingredientes: ["Molho de tomate", "Calabresa fatiada", "Cebola roxa", "Orégano"],
    alergenos: ["Glúten"]
  },
  {
    id: "margherita",
    foto: "fotos/margherita.jpg",
    nome: "Margherita",
    categoria: "Tradicionais",
    desc: "Clássica com mussarela de búfala e manjericão fresco.",
    precoBase: 44.90,
    sauce: "#b4341f",
    cheese: "#fbf3df",
    comQueijo: true,
    toppings: ["basil", "basil", "basil", "oliveoil"],
    ingredientes: ["Molho de tomate", "Mussarela de búfala", "Manjericão fresco", "Azeite"],
    alergenos: ["Glúten", "Lactose"]
  },
  {
    id: "frango-catupiry",
    foto: "fotos/frango-catupiry.jpg",
    nome: "Frango com Catupiry",
    categoria: "Especiais",
    desc: "Frango desfiado temperado com generosos fios de catupiry.",
    precoBase: 54.90,
    sauce: "#c9682e",
    cheese: "#f6ecc8",
    comQueijo: true,
    toppings: ["chicken", "chicken", "catupiry", "catupiry", "parsley"],
    ingredientes: ["Molho de tomate", "Frango desfiado", "Catupiry", "Mussarela"],
    alergenos: ["Glúten", "Lactose"]
  },
  {
    id: "peperoni",
    foto: "fotos/peperoni.jpg",
    nome: "Peperoni",
    categoria: "Tradicionais",
    desc: "Fatias generosas de peperoni sobre bastante mussarela derretida.",
    precoBase: 49.90,
    sauce: "#b4341f",
    cheese: "#f6e2ab",
    comQueijo: true,
    toppings: ["pepperoni", "pepperoni", "pepperoni", "pepperoni", "pepperoni"],
    ingredientes: ["Molho de tomate", "Mussarela", "Peperoni"],
    alergenos: ["Glúten", "Lactose"]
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

// ===== DESENHO DA PIZZA (CSS, sem fotos externas) =====
// Tamanho padrão (em px) de cada tipo de ingrediente, pensado pra parecer o mais "de verdade" possível.
const TOPPING_SIZE = {
  basil: 15, pepperoni: 19, calabresa: 17, mushroom: 16, tomato: 14,
  parmesan: 11, provolone: 13, gorgonzola: 15, truffle: 12, rucula: 11,
  strawberry: 16, "nutella-drizzle": 22, oliveoil: 26
};

function buildTopping(type, index) {
  const span = document.createElement("span");
  span.className = `topping t-${type}`;
  const size = TOPPING_SIZE[type] || 14;
  span.style.width = size + "px";
  span.style.height = size + "px";

  // distribuição em espiral com "ângulo dourado": parece espalhado à mão, não em grade.
  const angle = index * 137.5;
  const radius = 14 + ((index * 9) % 26); // varia o raio para não formar anéis perfeitos
  const rad = (angle * Math.PI) / 180;
  const topPct = 50 + radius * Math.sin(rad);
  const leftPct = 50 + radius * Math.cos(rad);
  span.style.top = topPct + "%";
  span.style.left = leftPct + "%";
  span.style.transform = `translate(-50%,-50%) rotate(${(angle * 2.3) % 360}deg)`;
  return span;
}

function buildPizzaDisc(item) {
  const div = document.createElement("div");
  div.className = "pizza-disc" + (item.comQueijo ? " com-queijo" : "");
  div.style.setProperty("--sauce", item.sauce);
  if (item.cheese) div.style.setProperty("--cheese", item.cheese);

  // Foto real da pizza (banco de imagens livre). Numa pizzaria real, troque "item.foto"
  // pela foto própria do prato — o layout já está pronto pra isso.
  if (item.foto) {
    const img = document.createElement("img");
    img.src = item.foto;
    img.alt = item.nome;
    img.loading = "lazy";
    img.className = "pizza-foto";
    if (item.fotoPos) img.style.objectPosition = item.fotoPos;
    div.appendChild(img);
    return div;
  }

  item.toppings.forEach((type, i) => div.appendChild(buildTopping(type, i)));
  return div;
}

// ===== RODA (WHEEL) =====
const wheelTrack = document.getElementById("wheelTrack");
const wheelPlate = document.getElementById("wheelPlate");
const wheelBasicInfo = document.getElementById("wheelBasicInfo");
const carDots = document.getElementById("carDots");

// a mesa de madeira gira de verdade por baixo das pizzas, como a mesa giratória do vídeo.
let plateRotation = 0;
function spinPlateTo(newIndex, oldIndex) {
  let step = newIndex - oldIndex;
  if (step > CARDAPIO.length / 2) step -= CARDAPIO.length;
  if (step < -CARDAPIO.length / 2) step += CARDAPIO.length;
  plateRotation -= step * (360 / CARDAPIO.length);
  if (wheelPlate) wheelPlate.style.transform = `rotate(${plateRotation}deg)`;
}

// Mostra só a pizza atual, em cima da mesa. Ao trocar (dir=1 próxima,
// dir=-1 anterior), a pizza velha desliza pra um lado e some, a nova entra
// do lado oposto — como se a mesa tivesse girado e trazido a próxima pizza.
function renderPizzaSwap(dir) {
  const item = CARDAPIO[wheelIndex];
  const outgoing = wheelTrack.querySelector(".wheel-pizza");

  const wrap = document.createElement("div");
  wrap.className = "wheel-pizza";
  wrap.appendChild(buildPizzaDisc(item));
  wrap.querySelector(".pizza-disc").addEventListener("click", () => openDetail(item.id));

  if (!outgoing || !dir) {
    // primeira renderização (ou popup reabrindo a mesma pizza): sem animação
    wheelTrack.innerHTML = "";
    wrap.style.transform = "translateX(0) scale(1)";
    wrap.style.opacity = "1";
    wheelTrack.appendChild(wrap);
    return;
  }

  // nova pizza entra do lado pro qual a mesa está girando
  wrap.style.transform = `translateX(${dir > 0 ? 170 : -170}px) scale(0.8)`;
  wrap.style.opacity = "0";
  wrap.style.zIndex = "5";
  wheelTrack.appendChild(wrap);

  // força o navegador a aplicar o estado inicial antes de animar
  void wrap.offsetWidth;

  outgoing.style.zIndex = "1";
  outgoing.style.transform = `translateX(${dir > 0 ? -170 : 170}px) scale(0.8)`;
  outgoing.style.opacity = "0";

  requestAnimationFrame(() => {
    wrap.style.transform = "translateX(0) scale(1)";
    wrap.style.opacity = "1";
  });

  setTimeout(() => outgoing.remove(), 480);
}

function renderWheel(dir) {
  renderPizzaSwap(dir);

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

function goTo(i, dir) {
  if (expandedId) closeDetail();
  const novo = (i + CARDAPIO.length) % CARDAPIO.length;
  if (dir === undefined) {
    let step = novo - wheelIndex;
    if (step > CARDAPIO.length / 2) step -= CARDAPIO.length;
    if (step < -CARDAPIO.length / 2) step += CARDAPIO.length;
    dir = step >= 0 ? 1 : -1;
  }
  spinPlateTo(novo, wheelIndex);
  wheelIndex = novo;
  renderWheel(dir);
}

document.getElementById("prevBtn").addEventListener("click", () => goTo(wheelIndex - 1, -1));
document.getElementById("nextBtn").addEventListener("click", () => goTo(wheelIndex + 1, 1));

// swipe no celular
let touchStartX = 0;
document.getElementById("wheelView").addEventListener("touchstart", (e) => touchStartX = e.touches[0].clientX);
document.getElementById("wheelView").addEventListener("touchend", (e) => {
  const diff = e.changedTouches[0].clientX - touchStartX;
  if (diff > 40) goTo(wheelIndex - 1, -1);
  if (diff < -40) goTo(wheelIndex + 1, 1);
});

// ===== POP-UP (toque na pizza) — aparece ao lado da imagem, sem trocar de tela =====
const wheelCard = document.getElementById("wheelCard");
const pizzaPopup = document.getElementById("pizzaPopup");

function openDetail(id) {
  expandedId = id;
  const idx = CARDAPIO.findIndex(p => p.id === id);
  wheelIndex = idx;

  const existing = Object.values(cart).find(e => e.item.id === id);
  detailSize = existing ? existing.size.id : TAMANHOS[0].id;
  detailQty = existing ? existing.qty : 1;

  renderWheel();
  renderDetail();
  wheelCard.classList.add("popup-open");
  pizzaPopup.classList.add("visible");
}

function closeDetail() {
  expandedId = null;
  wheelCard.classList.remove("popup-open");
  pizzaPopup.classList.remove("visible");
}

function renderDetail() {
  const item = CARDAPIO.find(p => p.id === expandedId);
  const idx = CARDAPIO.findIndex(p => p.id === expandedId);

  const tamanhoAtual = TAMANHOS.find(t => t.id === detailSize);
  const precoUnit = item.precoBase + tamanhoAtual.delta;

  pizzaPopup.innerHTML = `
    <div class="popup-head">
      <div class="detail-counter">${String(idx + 1).padStart(2, "0")} / ${String(CARDAPIO.length).padStart(2, "0")}</div>
      <button class="detail-close" id="detailCloseBtn">✕</button>
    </div>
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

  pizzaPopup.querySelector("#detailCloseBtn").addEventListener("click", closeDetail);

  pizzaPopup.querySelectorAll(".size-option").forEach(el => {
    el.addEventListener("click", () => {
      detailSize = el.dataset.size;
      renderDetail();
    });
  });

  pizzaPopup.querySelector("#qtyMinus").addEventListener("click", () => {
    detailQty = Math.max(1, detailQty - 1);
    renderDetail();
  });
  pizzaPopup.querySelector("#qtyPlus").addEventListener("click", () => {
    detailQty = Math.min(20, detailQty + 1);
    renderDetail();
  });

  pizzaPopup.querySelector("#addToCart").addEventListener("click", () => {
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
