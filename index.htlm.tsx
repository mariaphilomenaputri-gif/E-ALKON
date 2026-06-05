import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  History, 
  Plus, 
  ArrowDownToLine, 
  ArrowUpFromLine, 
  AlertCircle, 
  Search, 
  X,
  FileText
} from 'lucide-react';

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  
  // State Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // 'add_item', 'stock_in', 'stock_out'
  const [selectedItem, setSelectedItem] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    category: 'Pil',
    stock: 0,
    unit: 'Pcs',
    minStock: 0,
    amount: 0, // for in/out
    note: ''
  });

  // Data Dummy Awal
  const [items, setItems] = useState([
    { id: 1, name: 'IUD Copper T', category: 'IUD', stock: 150, unit: 'Pcs', minStock: 50 },
    { id: 2, name: 'Pil KB Kombinasi', category: 'Pil', stock: 500, unit: 'Siklus', minStock: 100 },
    { id: 3, name: 'Kondom', category: 'Kondom', stock: 1200, unit: 'Gross', minStock: 200 },
    { id: 4, name: 'Suntikan 3 Bulan (Depo)', category: 'Suntikan', stock: 300, unit: 'Vial', minStock: 100 },
    { id: 5, name: 'Implant (Susuk KB)', category: 'Implant', stock: 25, unit: 'Set', minStock: 30 }, // Sengaja dibuat kurang dari minStock
  ]);

  const [transactions, setTransactions] = useState([
    { id: 101, date: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(), itemName: 'Kondom', type: 'in', amount: 500, note: 'Penerimaan dari Provinsi' },
    { id: 102, date: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(), itemName: 'Implant (Susuk KB)', type: 'out', amount: 15, note: 'Distribusi ke Puskesmas Rantauprapat' },
  ]);

  // Handler untuk membuka modal
  const openModal = (type, item = null) => {
    setModalType(type);
    setSelectedItem(item);
    if (type === 'add_item') {
      setFormData({ name: '', category: 'Pil', stock: 0, unit: 'Pcs', minStock: 0, amount: 0, note: '' });
    } else {
      setFormData({ ...formData, amount: 0, note: '' });
    }
    setIsModalOpen(true);
  };

  // Handler untuk menutup modal
  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedItem(null);
  };

  // Handler form submit
  const handleSubmit = (e) => {
    e.preventDefault();
    const now = new Date().toISOString();

    if (modalType === 'add_item') {
      const newItem = {
        id: Date.now(),
        name: formData.name,
        category: formData.category,
        stock: parseInt(formData.stock),
        unit: formData.unit,
        minStock: parseInt(formData.minStock)
      };
      setItems([...items, newItem]);
      setTransactions([{ id: Date.now(), date: now, itemName: newItem.name, type: 'in', amount: newItem.stock, note: 'Stok Awal' }, ...transactions]);
    } else if (modalType === 'stock_in' || modalType === 'stock_out') {
      const amount = parseInt(formData.amount);
      if (amount <= 0) return alert('Jumlah harus lebih dari 0');
      
      if (modalType === 'stock_out' && selectedItem.stock < amount) {
        return alert('Stok tidak mencukupi!');
      }

      const updatedItems = items.map(item => {
        if (item.id === selectedItem.id) {
          return {
            ...item,
            stock: modalType === 'stock_in' ? item.stock + amount : item.stock - amount
          };
        }
        return item;
      });

      setItems(updatedItems);
      setTransactions([
        { id: Date.now(), date: now, itemName: selectedItem.name, type: modalType === 'stock_in' ? 'in' : 'out', amount: amount, note: formData.note },
        ...transactions
      ]);
    }
    closeModal();
  };

  // Filter items based on search
  const filteredItems = items.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.category.toLowerCase().includes(searchQuery.toLowerCase()));

  // Statistik Dashboard
  const lowStockItems = items.filter(item => item.stock <= item.minStock);
  const totalStockUnits = items.reduce((acc, curr) => acc + curr.stock, 0);

  // Format Tanggal
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute:'2-digit' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-slate-800">
      
      {/* Sidebar */}
      <div className="w-64 bg-blue-900 text-white flex flex-col shadow-xl">
        <div className="p-6 border-b border-blue-800">
          <h1 className="text-2xl font-bold tracking-tight">E-ALKON</h1>
          <p className="text-blue-200 text-sm mt-1">DPPKB Labuhanbatu</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-blue-800 text-white' : 'text-blue-100 hover:bg-blue-800/50'}`}
          >
            <LayoutDashboard size={20} />
            <span className="font-medium">Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveTab('stock')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'stock' ? 'bg-blue-800 text-white' : 'text-blue-100 hover:bg-blue-800/50'}`}
          >
            <Package size={20} />
            <span className="font-medium">Stok Alkon</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'history' ? 'bg-blue-800 text-white' : 'text-blue-100 hover:bg-blue-800/50'}`}
          >
            <History size={20} />
            <span className="font-medium">Riwayat Transaksi</span>
          </button>
        </nav>
        <div className="p-4 text-xs text-blue-300 border-t border-blue-800/50 text-center">
          &copy; 2026 Gudang DPPKB Labuhanbatu
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 p-4 px-8 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800 capitalize">
            {activeTab === 'dashboard' ? 'Ringkasan Dashboard' : activeTab === 'stock' ? 'Manajemen Stok Alat Kontrasepsi' : 'Riwayat Mutasi Barang'}
          </h2>
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-500">Admin Gudang</span>
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold border-2 border-blue-200">
              AD
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-8">
          
          {/* DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center space-x-4">
                  <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                    <Package size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Total Jenis Alkon</p>
                    <p className="text-2xl font-bold text-gray-800">{items.length}</p>
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center space-x-4">
                  <div className="p-3 rounded-full bg-green-100 text-green-600">
                    <FileText size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Total Stok Keseluruhan</p>
                    <p className="text-2xl font-bold text-gray-800">{totalStockUnits.toLocaleString('id-ID')}</p>
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center space-x-4">
                  <div className={`p-3 rounded-full ${lowStockItems.length > 0 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}`}>
                    <AlertCircle size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Peringatan Stok Menipis</p>
                    <p className={`text-2xl font-bold ${lowStockItems.length > 0 ? 'text-red-600' : 'text-gray-800'}`}>{lowStockItems.length} Item</p>
                  </div>
                </div>
              </div>

              {/* Low Stock Alert List */}
              {lowStockItems.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-red-800 mb-4 flex items-center">
                    <AlertCircle className="mr-2" size={20}/>
                    Perhatian: Stok Berikut Menipis
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {lowStockItems.map(item => (
                      <div key={item.id} className="bg-white p-4 rounded-lg shadow-sm border border-red-100">
                        <p className="font-semibold text-gray-800">{item.name}</p>
                        <div className="flex justify-between mt-2 text-sm">
                          <span className="text-gray-500">Sisa: <span className="font-bold text-red-600">{item.stock} {item.unit}</span></span>
                          <span className="text-gray-400">Min: {item.minStock} {item.unit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Activity */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Aktivitas Terakhir</h3>
                <div className="space-y-4">
                  {transactions.slice(0, 5).map((trx) => (
                    <div key={trx.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
                      <div className="flex items-center space-x-4">
                        <div className={`p-2 rounded-full ${trx.type === 'in' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                          {trx.type === 'in' ? <ArrowDownToLine size={20} /> : <ArrowUpFromLine size={20} />}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{trx.itemName}</p>
                          <p className="text-sm text-gray-500">{formatDate(trx.date)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold ${trx.type === 'in' ? 'text-green-600' : 'text-orange-600'}`}>
                          {trx.type === 'in' ? '+' : '-'}{trx.amount}
                        </p>
                        <p className="text-xs text-gray-500 max-w-[200px] truncate">{trx.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STOCK VIEW */}
          {activeTab === 'stock' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="relative w-full sm:w-64">
                  <input 
                    type="text" 
                    placeholder="Cari Alkon..." 
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                </div>
                <button 
                  onClick={() => openModal('add_item')}
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                >
                  <Plus size={18} />
                  <span>Tambah Alkon Baru</span>
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="p-4 text-sm font-semibold text-gray-600">Nama Barang</th>
                      <th className="p-4 text-sm font-semibold text-gray-600">Kategori</th>
                      <th className="p-4 text-sm font-semibold text-gray-600 text-right">Stok Saat Ini</th>
                      <th className="p-4 text-sm font-semibold text-gray-600 text-center">Status</th>
                      <th className="p-4 text-sm font-semibold text-gray-600 text-center">Aksi Mutasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredItems.map((item) => (
                      <tr key={item.id} className="hover:bg-blue-50/50 transition-colors">
                        <td className="p-4 font-medium text-gray-800">{item.name}</td>
                        <td className="p-4 text-gray-600">
                          <span className="bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full text-xs font-medium">
                            {item.category}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <span className="font-bold text-gray-800">{item.stock}</span>
                          <span className="text-gray-500 ml-1 text-sm">{item.unit}</span>
                        </td>
                        <td className="p-4 text-center">
                          {item.stock <= item.minStock ? (
                            <span className="inline-flex items-center text-red-600 bg-red-50 px-2.5 py-1 rounded-full text-xs font-medium">
                              <AlertCircle size={14} className="mr-1" /> Menipis
                            </span>
                          ) : (
                            <span className="text-green-600 bg-green-50 px-2.5 py-1 rounded-full text-xs font-medium">
                              Aman
                            </span>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center space-x-2">
                            <button 
                              onClick={() => openModal('stock_in', item)}
                              className="bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1.5 rounded text-sm font-medium transition-colors flex items-center"
                              title="Barang Masuk"
                            >
                              <ArrowDownToLine size={16} className="mr-1" /> Masuk
                            </button>
                            <button 
                              onClick={() => openModal('stock_out', item)}
                              className="bg-orange-100 hover:bg-orange-200 text-orange-700 px-3 py-1.5 rounded text-sm font-medium transition-colors flex items-center"
                              title="Barang Keluar"
                            >
                              <ArrowUpFromLine size={16} className="mr-1" /> Keluar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredItems.length === 0 && (
                      <tr>
                        <td colSpan="5" className="p-8 text-center text-gray-500">
                          Tidak ada data alkon ditemukan.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* HISTORY VIEW */}
          {activeTab === 'history' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-800">Riwayat Barang Masuk & Keluar</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="p-4 text-sm font-semibold text-gray-600">Tanggal & Waktu</th>
                      <th className="p-4 text-sm font-semibold text-gray-600">Tipe Mutasi</th>
                      <th className="p-4 text-sm font-semibold text-gray-600">Nama Barang</th>
                      <th className="p-4 text-sm font-semibold text-gray-600 text-right">Jumlah</th>
                      <th className="p-4 text-sm font-semibold text-gray-600">Keterangan / Tujuan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {transactions.map((trx) => (
                      <tr key={trx.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-4 text-sm text-gray-600 whitespace-nowrap">{formatDate(trx.date)}</td>
                        <td className="p-4">
                          {trx.type === 'in' ? (
                            <span className="inline-flex items-center text-green-700 bg-green-50 px-2 py-1 rounded text-xs font-bold border border-green-200">
                              <ArrowDownToLine size={12} className="mr-1" /> MASUK
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-orange-700 bg-orange-50 px-2 py-1 rounded text-xs font-bold border border-orange-200">
                              <ArrowUpFromLine size={12} className="mr-1" /> KELUAR
                            </span>
                          )}
                        </td>
                        <td className="p-4 font-medium text-gray-800">{trx.itemName}</td>
                        <td className="p-4 text-right font-bold text-gray-800">{trx.amount}</td>
                        <td className="p-4 text-sm text-gray-600">{trx.note}</td>
                      </tr>
                    ))}
                    {transactions.length === 0 && (
                      <tr>
                        <td colSpan="5" className="p-8 text-center text-gray-500">
                          Belum ada riwayat transaksi.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODALS */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className={`px-6 py-4 border-b flex justify-between items-center ${
              modalType === 'add_item' ? 'bg-blue-600 text-white' : 
              modalType === 'stock_in' ? 'bg-green-600 text-white' : 'bg-orange-600 text-white'
            }`}>
              <h3 className="text-lg font-bold">
                {modalType === 'add_item' ? 'Tambah Jenis Alkon Baru' : 
                 modalType === 'stock_in' ? 'Barang Masuk (Penerimaan)' : 'Barang Keluar (Distribusi)'}
              </h3>
              <button onClick={closeModal} className="text-white/80 hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {modalType === 'add_item' ? (
                // Form Tambah Item Baru
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Alkon</label>
                    <input required type="text" className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" 
                           value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Cth: IUD Nova T" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                      <select className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
                              value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                        <option value="Pil">Pil</option>
                        <option value="Suntikan">Suntikan</option>
                        <option value="IUD">IUD</option>
                        <option value="Implant">Implant</option>
                        <option value="Kondom">Kondom</option>
                        <option value="Lainnya">Lainnya</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Satuan</label>
                      <input required type="text" className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" 
                             value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} placeholder="Cth: Pcs, Vial" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Stok Awal</label>
                      <input required type="number" min="0" className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" 
                             value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Batas Minimum Stok</label>
                      <input required type="number" min="0" className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" 
                             value={formData.minStock} onChange={e => setFormData({...formData, minStock: e.target.value})} />
                    </div>
                  </div>
                </>
              ) : (
                // Form Barang Masuk / Keluar
                <>
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4">
                    <p className="text-sm text-gray-500">Barang Terpilih:</p>
                    <p className="font-bold text-lg text-gray-800">{selectedItem?.name}</p>
                    <p className="text-sm text-gray-600">Sisa Stok Saat Ini: <span className="font-bold">{selectedItem?.stock} {selectedItem?.unit}</span></p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah {modalType === 'stock_in' ? 'Masuk' : 'Keluar'} ({selectedItem?.unit})</label>
                    <input required type="number" min="1" max={modalType === 'stock_out' ? selectedItem?.stock : undefined} 
                           className="w-full p-3 text-lg font-bold border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" 
                           value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} placeholder="Masukkan angka..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Keterangan / Tujuan (Opsional)</label>
                    <textarea className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" rows="3"
                              value={formData.note} onChange={e => setFormData({...formData, note: e.target.value})} 
                              placeholder={modalType === 'stock_in' ? 'Contoh: Penerimaan dari pusat' : 'Contoh: Distribusi ke Puskesmas A'}></textarea>
                  </div>
                </>
              )}
              
              <div className="mt-6 flex space-x-3">
                <button type="button" onClick={closeModal} className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded hover:bg-gray-200 transition-colors">
                  Batal
                </button>
                <button type="submit" className={`flex-1 px-4 py-2 font-medium rounded text-white transition-colors ${
                  modalType === 'add_item' ? 'bg-blue-600 hover:bg-blue-700' : 
                  modalType === 'stock_in' ? 'bg-green-600 hover:bg-green-700' : 'bg-orange-600 hover:bg-orange-700'
                }`}>
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;