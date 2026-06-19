/**
 * ========================================================
 * Expense Tracker App — main.js
 * ========================================================
 * Tulis seluruh kode JavaScript kamu di sini.
 */

// TODO [Basic] Buat variabel array untuk menyimpan semua data transaksi, contoh: let transactions = []
let transactions = [];
let editingId = null; 
const STORAGE_KEY = 'EXPENSE_TRACKER_DATA';
const EVENT_UPDATED = 'transaction:updated'; 

// TODO [Basic] Buat fungsi untuk menghasilkan ID unik secara otomatis, contoh: gunakan +new Date()
function generateId() {
  return +new Date();
}

/**
 * ========================================================
 * Kriteria 1: Memanipulasi DOM untuk Form dan Daftar Transaksi
 * ========================================================
 */
// TODO [Basic] Ambil elemen kontainer incomeList dan expenseList dari DOM
// *Catatan: Pengambilan elemen dilakukan di dalam Custom Event Listener agar selalu sinkron saat di-render.

/**
 * TODO [Basic]:
 * Buat fungsi untuk menampilkan (render) semua transaksi ke layar:
 * - Kosongkan kontainer terlebih dahulu sebelum mengisi ulang
 * - Gunakan perulangan, buat setiap elemen kartu dengan document.createElement()
 * - Pastikan setiap elemen memiliki atribut data-testid yang sesuai (lihat panduan di rubrik)
 * - Masukkan kartu ke kontainer yang tepat: income → incomeList, expense → expenseList
 */
function makeTransactionElement(transaction) {
  const container = document.createElement('div');
  container.setAttribute('data-testid', 'transactionItem');
  container.classList.add('tracker-transaction-item');

  const icon = document.createElement('div');
  icon.classList.add('tracker-transaction-item__icon', `tracker-transaction-item__icon--${transaction.type}`);
  icon.innerText = transaction.type === 'income' ? '💰' : '💸';

  const detail = document.createElement('div');
  detail.classList.add('tracker-transaction-item__detail');

  const title = document.createElement('h3');
  title.setAttribute('data-testid', 'transactionItemTitle');
  title.classList.add('tracker-transaction-item__title');
  title.innerText = transaction.title;

  const date = document.createElement('p');
  date.setAttribute('data-testid', 'transactionItemDate');
  date.classList.add('tracker-transaction-item__date');
  date.innerText = `Tanggal: ${transaction.date}`;

  const typeText = document.createElement('p');
  typeText.setAttribute('data-testid', 'transactionItemType');
  typeText.classList.add('tracker-transaction-item__date');
  typeText.innerText = `Tipe: ${transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}`;

  detail.append(title, date, typeText);

  const rightSide = document.createElement('div');
  rightSide.classList.add('tracker-transaction-item__right');

  const amount = document.createElement('p');
  amount.setAttribute('data-testid', 'transactionItemAmount');
  amount.classList.add('tracker-transaction-item__amount', `tracker-transaction-item__amount--${transaction.type}`);
  amount.innerText = `Rp${transaction.amount}`;

  const actions = document.createElement('div');
  actions.classList.add('tracker-transaction-item__actions');

  /**
   * ========================================================
   * Kriteria 3: Fitur Interaktif (Pindah Kategori dan Pencarian)
   * ========================================================
   */
  /**
   * TODO [Basic]:
   * Tambahkan tombol "Ubah Tipe" pada setiap kartu transaksi:
   * - Saat diklik, ubah tipe transaksi: 'income' → 'expense' atau 'expense' → 'income'
   * - Simpan perubahan ke localStorage dan perbarui tampilan
   */
  const changeTypeBtn = document.createElement('button');
  changeTypeBtn.setAttribute('data-testid', 'transactionItemEditTypeButton');
  changeTypeBtn.classList.add('tracker-transaction-item__btn');
  changeTypeBtn.innerText = 'Ubah Tipe';
  changeTypeBtn.addEventListener('click', () => {
    transaction.type = transaction.type === 'income' ? 'expense' : 'income';
    saveData();
  });

  /**
   * TODO [Skilled] (Kriteria 2):
   * Tombol "Edit" berfungsi: saat ditekan, formulir (#transactionForm) secara otomatis terisi dengan data transaksi yang dipilih.
   * - Pengguna dapat mengubah data lalu menyimpan perubahan.
   * - Formulir kembali ke mode "Tambah" setelah pembaruan selesai.
   */
  const editBtn = document.createElement('button');
  editBtn.classList.add('tracker-transaction-item__btn');
  editBtn.innerText = 'Edit';
  editBtn.addEventListener('click', () => {
    document.getElementById('transactionFormTitleInput').value = transaction.title;
    document.getElementById('transactionFormAmountInput').value = transaction.amount;
    document.getElementById('transactionFormDateInput').value = transaction.date;
    document.getElementById('transactionFormTypeSelect').value = transaction.type;
    editingId = transaction.id; 
    document.querySelector('[data-testid="transactionFormSubmitButton"]').innerText = 'Perbarui Data';
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.setAttribute('data-testid', 'transactionItemDeleteButton');
  deleteBtn.classList.add('tracker-transaction-item__btn');
  deleteBtn.innerText = 'Hapus';
  deleteBtn.addEventListener('click', () => {
    const index = transactions.findIndex(t => t.id === transaction.id);
    if (index !== -1) {
      transactions.splice(index, 1);
      saveData();
    }
  });

  actions.append(changeTypeBtn, editBtn, deleteBtn);
  rightSide.append(amount, actions);
  container.append(icon, detail, rightSide);
  
  return container;
}

document.addEventListener('DOMContentLoaded', () => {
  if (isStorageExist()) {
    loadDataFromStorage();
  }

  // TODO [Basic] Tambahkan event listener 'submit' pada form, panggil e.preventDefault() di dalamnya
  const transactionForm = document.getElementById('transactionForm');
  transactionForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // TODO [Basic] Di dalam handler submit, ambil nilai input lalu tambahkan sebagai objek transaksi baru ke array
    const title = document.getElementById('transactionFormTitleInput').value.trim();
    const amount = Number(document.getElementById('transactionFormAmountInput').value);
    const date = document.getElementById('transactionFormDateInput').value;
    const type = document.getElementById('transactionFormTypeSelect').value;

    /**
     * TODO [Skilled]:
     * Tambahkan validasi input sebelum menyimpan data:
     * - Tampilkan alert() dan hentikan proses jika judul kosong
     * - Tampilkan alert() dan hentikan proses jika nominal kurang dari 1
     */
    if (!title) {
      alert('Keterangan transaksi tidak boleh kosong!');
      return;
    }
    if (amount < 1) {
      alert('Nominal harus lebih dari 0!');
      return;
    }

    if (editingId) {
      const index = transactions.findIndex(t => t.id === editingId);
      if (index !== -1) {
        transactions[index] = { id: editingId, title, amount, date, type };
      }
      editingId = null; 
      document.querySelector('[data-testid="transactionFormSubmitButton"]').innerText = 'Simpan';
    } else {
      const newTransaction = { id: generateId(), title, amount, date, type };
      transactions.push(newTransaction);
    }

    transactionForm.reset();
    saveData();
  });

  const searchForm = document.getElementById('searchTransactionForm');
  const searchInput = document.getElementById('searchTransactionFormTitleInput');

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault(); 
    document.dispatchEvent(new Event(EVENT_UPDATED));
  });

  /**
   * TODO [Skilled] (Kriteria 3):
   * Tambahkan event listener 'input' pada kolom pencarian:
   * - Filter array transaksi berdasarkan kecocokan kata kunci dengan judul transaksi
   * - Tampilkan hanya transaksi yang judulnya mengandung kata kunci tersebut
   */
  searchInput.addEventListener('input', () => {
    document.dispatchEvent(new Event(EVENT_UPDATED));
  });

  // --- PEMBARUAN: Logika Modal Laporan Kustom ---
  const reportDropdown = document.getElementById('reportDropdown');
  const reportModal = document.getElementById('reportModal');
  const closeReportBtn = document.getElementById('closeReportBtn');

  reportDropdown.addEventListener('change', (e) => {
    const val = e.target.value;
    if (!val) return;

    let reportHTML = '';
    let title = '';

    if (val === 'custom') {
      title = 'Cek Laporan Kustom';
      
      // Inject Form Filter Tanggal ke dalam Modal
      reportHTML = `
        <div style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 1rem;">
          <div>
            <label style="font-size: 0.85rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Dari Tanggal:</label>
            <input type="date" id="modalStartDate" class="tracker-form__input" style="width: 100%;">
          </div>
          <div>
            <label style="font-size: 0.85rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Sampai Tanggal:</label>
            <input type="date" id="modalEndDate" class="tracker-form__input" style="width: 100%;">
          </div>
          <button id="calculateModalBtn" class="tracker-form__submit" style="background: var(--accent-blue); width: 100%;">Hitung Rekapitulasi</button>
        </div>
        <div id="customReportResult"></div>
      `;

      document.getElementById('reportTitle').innerText = title;
      document.getElementById('reportContent').innerHTML = reportHTML;
      reportModal.style.display = 'flex';
      e.target.value = '';

      // Listener untuk Tombol Hitung di dalam Modal
      document.getElementById('calculateModalBtn').addEventListener('click', () => {
        const start = document.getElementById('modalStartDate').value;
        const end = document.getElementById('modalEndDate').value;
        
        if (!start || !end) {
          alert('Pilih rentang tanggal Mulai dan Sampai terlebih dahulu!');
          return;
        }

        let inc = 0;
        let exp = 0;

        transactions.forEach(t => {
          if (t.date >= start && t.date <= end) {
            if (t.type === 'income') inc += t.amount;
            else exp += t.amount;
          }
        });

        document.getElementById('customReportResult').innerHTML = `
          <hr style="border: 0; border-top: 1px solid var(--border-light); margin: 1rem 0;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.8rem;">
            <span>Total Pemasukan:</span>
            <strong style="color: var(--color-income);">+ Rp ${inc}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span>Total Pengeluaran:</span>
            <strong style="color: var(--color-expense);">- Rp ${exp}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 1.1rem; font-weight: 700; margin-top: 0.8rem;">
            <span>Selisih:</span>
            <strong style="color: var(--text-dark);">Rp ${inc - exp}</strong>
          </div>
        `;
      });

    } else {
      // Logika untuk Laporan Bulanan (Bawaan sebelumnya)
      const monthNames = ["", "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
      title = `Rekapitulasi: ${monthNames[parseInt(val)]}`;
      let inc = 0;
      let exp = 0;

      transactions.forEach(t => {
        const monthData = t.date.split('-')[1]; 
        if (monthData === val) {
          if (t.type === 'income') inc += t.amount;
          else exp += t.amount;
        }
      });

      reportHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.8rem;">
          <span>Total Pemasukan:</span>
          <strong style="color: var(--color-income);">+ Rp ${inc}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span>Total Pengeluaran:</span>
          <strong style="color: var(--color-expense);">- Rp ${exp}</strong>
        </div>
        <hr style="border: 0; border-top: 1px dashed var(--border-light); margin: 1rem 0;">
        <div style="display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: 700;">
          <span>Sisa Saldo:</span>
          <strong style="color: var(--text-dark);">Rp ${inc - exp}</strong>
        </div>
      `;

      document.getElementById('reportTitle').innerText = title;
      document.getElementById('reportContent').innerHTML = reportHTML;
      reportModal.style.display = 'flex';
      e.target.value = '';
    }
  });

  closeReportBtn.addEventListener('click', () => {
    reportModal.style.display = 'none';
  });
});

/**
 * TODO [Advanced]:
 * Setiap kali data transaksi berubah, perbarui Panel Dasbor:
 * - Hitung total pemasukan, total pengeluaran, dan saldo (pemasukan - pengeluaran)
 * - Tampilkan hasilnya ke elemen yang sesuai di HTML
 */
function updateDashboard(dataToCalculate) {
  let totalIncome = 0;
  let totalExpense = 0;

  for (const item of dataToCalculate) {
    if (item.type === 'income') {
      totalIncome += item.amount;
    } else {
      totalExpense += item.amount;
    }
  }

  const balance = totalIncome - totalExpense;

  document.querySelector('.tracker-summary__balance-amount').innerText = `Rp ${balance}`;
  document.querySelector('.tracker-summary__stat-amount--income').innerText = `Rp ${totalIncome}`;
  document.querySelector('.tracker-summary__stat-amount--expense').innerText = `Rp ${totalExpense}`;
}

/**
 * ========================================================
 * Kriteria 2: Mengelola Penyimpanan Data (Web Storage API)
 * ========================================================
 */
/**
 * TODO [Basic]:
 * Data transaksi disimpan ke localStorage menggunakan JSON.stringify(), dan dimuat kembali saat halaman dibuka menggunakan JSON.parse().
 * - Tombol "Hapus" berfungsi: transaksi yang dihapus langsung hilang dari layar dan dari localStorage.
 */
function isStorageExist() {
  if (typeof (Storage) === 'undefined') {
    alert('Browser kamu tidak mendukung local storage');
    return false;
  }
  return true;
}

function saveData() {
  if (isStorageExist()) {
    const parsed = JSON.stringify(transactions);
    localStorage.setItem(STORAGE_KEY, parsed);
    document.dispatchEvent(new Event(EVENT_UPDATED));
  }
}

function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  let data = JSON.parse(serializedData);
  if (data !== null) {
    transactions = data;
  }
  document.dispatchEvent(new Event(EVENT_UPDATED));
}

/**
 * TODO [Advanced]:
 * Gunakan Custom Event sebagai penghubung antara perubahan data dan pembaruan tampilan:
 * - Kirim sinyal dengan document.dispatchEvent(new Event('transaction:updated')) setiap kali data berubah
 * - Pasang satu listener untuk event tersebut yang memanggil fungsi render dan update dasbor
 */
document.addEventListener(EVENT_UPDATED, () => {
  const incomeList = document.getElementById('incomeList');
  const expenseList = document.getElementById('expenseList');

  incomeList.innerHTML = '';
  expenseList.innerHTML = '';

  const searchInput = document.getElementById('searchTransactionFormTitleInput');
  const keyword = searchInput.value.toLowerCase().trim();
  
  /**
   * TODO [Advanced] (Kriteria 3):
   * Pastikan fitur pencarian berjalan dengan baik di semua kondisi:
   * - Saat kolom pencarian dikosongkan, tampilkan kembali seluruh daftar transaksi
   */
  const filteredTransactions = transactions.filter((transaction) => {
    return transaction.title.toLowerCase().includes(keyword);
  });

  for (const transaction of filteredTransactions) {
    const el = makeTransactionElement(transaction);
    if (transaction.type === 'income') {
      incomeList.append(el);
    } else {
      expenseList.append(el);
    }
  }

  updateDashboard(filteredTransactions);
});