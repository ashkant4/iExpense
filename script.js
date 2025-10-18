// ===== Pages & Tabs =====
const pages = {
  overview: document.getElementById("overviewPage"),
  add: document.getElementById("addPage"),
  history: document.getElementById("historyPage"),
  settings: document.getElementById("settingsPage")
};

const tabs = {
  overview: document.getElementById("tabOverview"),
  add: document.getElementById("tabAdd"),
  history: document.getElementById("tabHistory"),
  settings: document.getElementById("tabSettings")
};

const pageTitle = document.getElementById("pageTitle");

function switchPage(page) {
  Object.values(pages).forEach(p => p.classList.remove("active"));
  Object.values(tabs).forEach(t => {
    t.classList.remove("tab-active");
    t.classList.add("tab-inactive");
  });
  pages[page].classList.add("active");
  tabs[page].classList.add("tab-active");
  
  pageTitle.textContent = page === "overview" ? "Overview" :
    page === "add" ? "Add Transaction" :
    page === "history" ? "History" : "Settings";
}

tabs.overview.addEventListener("click", () => switchPage("overview"));
tabs.add.addEventListener("click", () => switchPage("add"));
tabs.history.addEventListener("click", () => switchPage("history"));
tabs.settings.addEventListener("click", () => switchPage("settings"));

// ===== Transactions =====
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

const descInput = document.getElementById("descInput");
const amountInput = document.getElementById("amountInput");
const typeSelect = document.getElementById("typeSelect");
const addTxBtn = document.getElementById("addTxBtn");

const overviewList = document.getElementById("overviewList");
const historyList = document.getElementById("historyList");
const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balanceEl = document.getElementById("balance");

// Save transactions to localStorage
function saveTransactions() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Render transactions and totals
function renderTransactions() {
  overviewList.innerHTML = "";
  historyList.innerHTML = "";
  
  let income = 0;
  let expense = 0;
  
  transactions.slice().reverse().forEach(tx => {
    // Overview List
    const liOv = document.createElement("li");
    liOv.className = "flex justify-between bg-purple-50 rounded-xl px-4 py-2 shadow-sm";
    liOv.innerHTML = `<span class="${tx.type === 'expense' ? 'text-red-500' : 'text-purple-700'}">${tx.text}</span>
                      <span class="${tx.type === 'expense' ? 'text-red-500' : 'text-purple-700'}">
                        <i class="fas fa-dollar-sign"></i>${tx.amount}
                      </span>`;
    overviewList.appendChild(liOv);
    
    // History List
    const liHist = document.createElement("li");
    liHist.className = "flex justify-between bg-white rounded-xl px-4 py-2 shadow-sm";
    liHist.innerHTML = `<span>${tx.text}</span>
                        <span class="${tx.type === 'expense' ? 'text-red-500' : 'text-purple-700'}">
                          <i class="fas fa-dollar-sign"></i>${tx.amount}
                        </span>`;
    historyList.appendChild(liHist);
    
    // Sum totals
    if (tx.type === "income") income += parseFloat(tx.amount);
    else expense += parseFloat(tx.amount);
  });
  
  // Update totals
  totalIncome.innerHTML = `<i class="fas fa-dollar-sign"></i>${income}`;
  totalExpense.innerHTML = `<i class="fas fa-dollar-sign"></i>${expense}`;
  
  // Update balance
  const balance = income - expense;
  balanceEl.innerHTML = `<i class="fas fa-dollar-sign"></i>${balance}`;
  
  // Change card color if negative
  if (balance < 0) {
    balanceEl.parentElement.classList.remove("bg-green-100");
    balanceEl.parentElement.classList.add("bg-red-100");
    balanceEl.classList.remove("text-green-700");
    balanceEl.classList.add("text-red-500");
  } else {
    balanceEl.parentElement.classList.remove("bg-red-100");
    balanceEl.parentElement.classList.add("bg-green-100");
    balanceEl.classList.remove("text-red-500");
    balanceEl.classList.add("text-green-700");
  }
}

// Add new transaction
addTxBtn.addEventListener("click", () => {
  const desc = descInput.value.trim();
  const amt = amountInput.value.trim();
  const type = typeSelect.value;
  
  if (!desc || !amt) return;
  
  transactions.push({ text: desc, amount: parseFloat(amt), type: type });
  descInput.value = "";
  amountInput.value = "";
  
  saveTransactions();
  renderTransactions();
  switchPage("overview");
});

// Initial render
renderTransactions();