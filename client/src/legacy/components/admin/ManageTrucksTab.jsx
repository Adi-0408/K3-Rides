import React, { useState } from 'react';
import {
  Truck,
  Plus,
  Eye,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Filter,
  Search,
  Fuel,
  UserCheck,
  Shield,
  Layers,
  Upload,
  FolderOpen
} from 'lucide-react';

const initialFleet = [
  {
    id: 'TRK-001',
    name: 'Tata Ace Gold EV & Diesel',
    category: 'Mini Truck',
    regNumber: 'MH-12-KT-1045',
    capacity: '750 kg',
    ratePerKm: 25,
    baseFare: 600,
    driverName: 'Mohammad Imran',
    driverPhone: '9876543210',
    driverPhoto: '/images/drivers/driver-mohammad-imran.jpg',
    image: '/images/mini-truck.jpg',
    status: 'Active',
    tripsCompleted: 142
  },
  {
    id: 'TRK-002',
    name: 'Mahindra Bolero Maxi Truck Plus',
    category: 'Mini Truck',
    regNumber: 'MH-14-KT-2290',
    capacity: '1.25 Tons',
    ratePerKm: 32,
    baseFare: 800,
    driverName: 'Ashok Varma',
    driverPhone: '9822012345',
    driverPhoto: '/images/drivers/driver-bolero-maxi.jpg',
    image: '/images/mini-truck.jpg',
    status: 'Active',
    tripsCompleted: 98
  },
  {
    id: 'TRK-003',
    name: 'Ashok Leyland Dost Strong',
    category: 'Mini Truck',
    regNumber: 'MH-09-KT-3188',
    capacity: '1.5 Tons',
    ratePerKm: 38,
    baseFare: 950,
    driverName: 'Suresh More',
    driverPhone: '9765432109',
    driverPhoto: '/images/drivers/driver-ashok-leyland.jpg',
    image: '/images/mini-truck.jpg',
    status: 'Active',
    tripsCompleted: 116
  },
  {
    id: 'TRK-004',
    name: 'Tata 407 Gold SFC LCV',
    category: 'Medium Truck',
    regNumber: 'MH-12-KT-4071',
    capacity: '2.5 Tons',
    ratePerKm: 48,
    baseFare: 1400,
    driverName: 'Ranjit Singh',
    driverPhone: '9812345678',
    driverPhoto: '/images/drivers/driver-ranjit-singh.jpg',
    image: '/images/medium-truck.jpg',
    status: 'Active',
    tripsCompleted: 87
  },
  {
    id: 'TRK-005',
    name: 'Eicher Pro 2059XP Medium Hauler',
    category: 'Medium Truck',
    regNumber: 'MH-15-KT-5059',
    capacity: '7.5 Tons',
    ratePerKm: 65,
    baseFare: 2200,
    driverName: 'Mohammad Imran',
    driverPhone: '9890123456',
    driverPhoto: '/images/drivers/driver-mohammad-imran.jpg',
    image: '/images/medium-truck.jpg',
    status: 'Active',
    tripsCompleted: 64
  },
  {
    id: 'TRK-006',
    name: 'BharatBenz 1617R Heavy Hauler',
    category: 'Heavy Truck',
    regNumber: 'MH-43-KT-6170',
    capacity: '16 Tons',
    ratePerKm: 95,
    baseFare: 3800,
    driverName: 'Mohan Pal',
    driverPhone: '9845012345',
    driverPhoto: '/images/drivers/driver-mohan-pal.jpg',
    image: '/images/heavy-truck.jpg',
    status: 'Active',
    tripsCompleted: 52
  },
  {
    id: 'TRK-007',
    name: 'Tata Signa 2823 32ft Container',
    category: 'Heavy Truck',
    regNumber: 'MH-04-KT-8230',
    capacity: '24 Tons',
    ratePerKm: 130,
    baseFare: 5500,
    driverName: 'Dinesh Yadav',
    driverPhone: '9870098765',
    driverPhoto: '/images/drivers/driver-tata-signa.jpg',
    image: '/images/heavy-truck.jpg',
    status: 'Maintenance',
    tripsCompleted: 41
  }
];

const ManageTrucksTab = () => {
  const [fleet, setFleet] = useState(initialFleet);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [editTruck, setEditTruck] = useState(null);
  const [deleteConfirmTruck, setDeleteConfirmTruck] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addTruckImage, setAddTruckImage] = useState('');
  const [addDriverPhoto, setAddDriverPhoto] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const filteredFleet = fleet.filter((truck) => {
    const matchesCategory = categoryFilter === 'All' || truck.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || truck.status === statusFilter;
    const matchesSearch =
      truck.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      truck.regNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      truck.driverName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  });

  const handleSaveEdit = (e) => {
    e.preventDefault();
    setFleet((prev) =>
      prev.map((t) => (t.id === editTruck.id ? { ...editTruck } : t))
    );
    showToast(`Truck "${editTruck.name}" (${editTruck.regNumber}) updated successfully!`);
    setEditTruck(null);
  };

  const handleDelete = () => {
    if (deleteConfirmTruck) {
      setFleet((prev) => prev.filter((t) => t.id !== deleteConfirmTruck.id));
      showToast(`Truck ${deleteConfirmTruck.regNumber} removed from active fleet.`);
      setDeleteConfirmTruck(null);
    }
  };

  const handleAddTruck = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newTruck = {
      id: `TRK-${String(fleet.length + 1).padStart(3, '0')}`,
      name: fd.get('name'),
      category: fd.get('category'),
      regNumber: fd.get('regNumber'),
      capacity: fd.get('capacity'),
      ratePerKm: Number(fd.get('ratePerKm')),
      baseFare: Number(fd.get('baseFare')),
      driverName: fd.get('driverName'),
      driverPhone: fd.get('driverPhone') || '9876543210',
      driverPhoto: addDriverPhoto || '/images/drivers/driver-mohammad-imran.jpg',
      image: addTruckImage || (fd.get('category') === 'Heavy Truck' ? '/images/heavy-truck.jpg' : fd.get('category') === 'Medium Truck' ? '/images/medium-truck.jpg' : '/images/mini-truck.jpg'),
      status: fd.get('status') || 'Active',
      tripsCompleted: 0
    };
    setFleet((prev) => [newTruck, ...prev]);
    showToast(`New truck ${newTruck.regNumber} registered successfully!`);
    setAddTruckImage('');
    setAddDriverPhoto('');
    setAddModalOpen(false);
  };

  const toggleStatus = (truckId) => {
    setFleet((prev) =>
      prev.map((t) => {
        if (t.id === truckId) {
          const nextStatus = t.status === 'Active' ? 'Maintenance' : 'Active';
          showToast(`Truck ${t.regNumber} status changed to ${nextStatus}.`);
          return { ...t, status: nextStatus };
        }
        return t;
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between shadow-sm animate-fadeIn">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {toastMsg}
          </span>
          <button onClick={() => setToastMsg('')} className="text-emerald-700 hover:text-emerald-900 font-bold">✕</button>
        </div>
      )}

      {/* Top Header & Fleet Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-400 block">Total Registered Fleet</span>
          <span className="text-2xl font-black text-[#0c182c] font-['Outfit']">{fleet.length} Trucks</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-semibold text-emerald-600 block">Active On Duty</span>
          <span className="text-2xl font-black text-emerald-700 font-['Outfit']">
            {fleet.filter((t) => t.status === 'Active').length} Trucks
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-semibold text-[#D60000] block">In Maintenance</span>
          <span className="text-2xl font-black text-[#D60000] font-['Outfit']">
            {fleet.filter((t) => t.status === 'Maintenance').length} Trucks
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-semibold text-blue-500 block">Verified Drivers</span>
          <span className="text-2xl font-black text-blue-700 font-['Outfit']">
            {new Set(fleet.map((t) => t.driverName)).size} Assigned
          </span>
        </div>
      </div>

      {/* Filter Bar & Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search model, reg, driver..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#D60000]"
            />
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#D60000] cursor-pointer"
          >
            <option value="All">All Categories</option>
            <option value="Mini Truck">Mini Trucks</option>
            <option value="Medium Truck">Medium Haulers</option>
            <option value="Heavy Truck">Heavy Multi-Axle</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#D60000] cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>

        {/* Add Truck Button */}
        <button
          onClick={() => setAddModalOpen(true)}
          className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#D60000] shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center gap-2 cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Truck</span>
        </button>
      </div>

      {/* Fleet Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-400 font-semibold uppercase text-[10px] tracking-wider whitespace-nowrap">
                <th className="py-3 px-4 min-w-[240px]">Truck Model</th>
                <th className="py-3 px-4 min-w-[130px]">Reg Number</th>
                <th className="py-3 px-4 min-w-[120px]">Category</th>
                <th className="py-3 px-4 min-w-[100px]">Capacity</th>
                <th className="py-3 px-4 min-w-[110px]">Tariff / KM</th>
                <th className="py-3 px-4 min-w-[180px]">Driver</th>
                <th className="py-3 px-4 text-center min-w-[120px]">Status</th>
                <th className="py-3 px-4 text-center min-w-[100px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredFleet.map((truck) => (
                <tr key={truck.id} className="hover:bg-slate-50/80 transition-colors">
                  {/* Truck Model + Image */}
                  <td className="py-3 px-4 font-bold text-[#0c182c]">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-9 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                        <img
                          src={truck.image}
                          alt={truck.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/images/mini-truck.jpg';
                          }}
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="block font-bold text-slate-800 truncate">{truck.name}</span>
                        <span className="text-[10px] text-slate-400 font-semibold whitespace-nowrap">
                          {truck.id} • {truck.tripsCompleted} trips
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Reg No */}
                  <td className="py-3 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap">
                    {truck.regNumber}
                  </td>

                  {/* Category */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 inline-block">
                      {truck.category}
                    </span>
                  </td>

                  {/* Capacity */}
                  <td className="py-3 px-4 font-semibold text-slate-700 whitespace-nowrap">
                    {truck.capacity}
                  </td>

                  {/* Tariff */}
                  <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                    ₹{truck.ratePerKm} <span className="text-[10px] text-slate-400 font-normal">/km</span>
                  </td>

                  {/* Driver */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                        <img
                          src={truck.driverPhoto}
                          alt={truck.driverName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/images/drivers/driver-mohammad-imran.jpg';
                          }}
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="block font-semibold text-slate-800 whitespace-nowrap">{truck.driverName}</span>
                        <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap">{truck.driverPhone}</span>
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <button
                      onClick={() => toggleStatus(truck.id)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide cursor-pointer transition-all ${
                        truck.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-red-50 text-[#D60000] border border-red-200'
                      }`}
                      title="Click to toggle status"
                    >
                      ● {truck.status}
                    </button>
                  </td>

                  {/* Actions: View, Edit, Delete */}
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => setSelectedTruck(truck)}
                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setEditTruck({ ...truck })}
                        className="p-1.5 rounded-lg text-[#D60000] hover:bg-red-50 transition-colors cursor-pointer"
                        title="Edit Truck"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setDeleteConfirmTruck(truck)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete Truck"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MODAL: VIEW TRUCK ================= */}
      {selectedTruck && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0c182c] font-['Outfit']">
                {selectedTruck.name}
              </h3>
              <button
                onClick={() => setSelectedTruck(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3">
              <div className="h-40 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                <img
                  src={selectedTruck.image}
                  alt={selectedTruck.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/images/mini-truck.jpg';
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-semibold block">Reg Number</span>
                  <span className="font-mono font-bold text-slate-800">{selectedTruck.regNumber}</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-semibold block">Payload Capacity</span>
                  <span className="font-bold text-slate-800">{selectedTruck.capacity}</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-semibold block">Rate / KM</span>
                  <span className="font-bold text-slate-800">₹{selectedTruck.ratePerKm}</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-semibold block">Base Fare</span>
                  <span className="font-bold text-slate-800">₹{selectedTruck.baseFare}</span>
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                  <img
                    src={selectedTruck.driverPhoto}
                    alt={selectedTruck.driverName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/images/drivers/driver-mohammad-imran.jpg';
                    }}
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block">Assigned Commercial Driver</span>
                  <span className="font-bold text-slate-900 block">{selectedTruck.driverName}</span>
                  <span className="text-[11px] text-slate-500 font-mono">+91 {selectedTruck.driverPhone}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedTruck(null)}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT TRUCK ================= */}
      {editTruck && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#D60000]" /> Edit Truck & Driver
              </h3>
              <button
                onClick={() => setEditTruck(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3 pt-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Truck Model Name</label>
                <input
                  type="text"
                  required
                  value={editTruck.name}
                  onChange={(e) => setEditTruck({ ...editTruck, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Reg Number</label>
                  <input
                    type="text"
                    required
                    value={editTruck.regNumber}
                    onChange={(e) => setEditTruck({ ...editTruck, regNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={editTruck.category}
                    onChange={(e) => setEditTruck({ ...editTruck, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Mini Truck">Mini Truck</option>
                    <option value="Medium Truck">Medium Truck</option>
                    <option value="Heavy Truck">Heavy Truck</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Payload Capacity</label>
                  <input
                    type="text"
                    required
                    value={editTruck.capacity}
                    onChange={(e) => setEditTruck({ ...editTruck, capacity: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Rate / KM (₹)</label>
                  <input
                    type="number"
                    required
                    value={editTruck.ratePerKm}
                    onChange={(e) => setEditTruck({ ...editTruck, ratePerKm: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Assigned Driver</label>
                  <input
                    type="text"
                    required
                    value={editTruck.driverName}
                    onChange={(e) => setEditTruck({ ...editTruck, driverName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Driver Contact (10 digits)</label>
                  <input
                    type="text"
                    maxLength="10"
                    required
                    value={editTruck.driverPhone}
                    onChange={(e) => setEditTruck({ ...editTruck, driverPhone: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              {/* Truck Image and Driver Photo with Local Upload */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-bold text-slate-700">Truck Image</label>
                    <label className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer">
                      <Upload className="w-3 h-3" /> Upload Local
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const r = new FileReader();
                            r.onload = (ev) => setEditTruck({ ...editTruck, image: ev.target.result });
                            r.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={editTruck.image}
                    onChange={(e) => setEditTruck({ ...editTruck, image: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-xs"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-bold text-slate-700">Driver Photo</label>
                    <label className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer">
                      <Upload className="w-3 h-3" /> Upload Local
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const r = new FileReader();
                            r.onload = (ev) => setEditTruck({ ...editTruck, driverPhoto: ev.target.result });
                            r.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={editTruck.driverPhoto}
                    onChange={(e) => setEditTruck({ ...editTruck, driverPhoto: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-xs"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditTruck(null)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: DELETE CONFIRMATION ================= */}
      {deleteConfirmTruck && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#0c182c] font-['Outfit']">
              Delete Truck from Fleet?
            </h3>
            <p className="text-slate-500 mt-1.5 leading-relaxed">
              Are you sure you want to delete <strong>{deleteConfirmTruck.name}</strong> ({deleteConfirmTruck.regNumber})?
            </p>
            <div className="flex gap-2.5 pt-4">
              <button
                onClick={handleDelete}
                className="flex-1 py-2.5 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setDeleteConfirmTruck(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD TRUCK ================= */}
      {addModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#D60000]" /> Register Commercial Truck
              </h3>
              <button
                onClick={() => setAddModalOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddTruck} className="space-y-3 pt-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Truck Model Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Tata Signa 2823 32ft"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Registration No</label>
                  <input
                    type="text"
                    name="regNumber"
                    required
                    placeholder="MH-12-KT-9999"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    name="category"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Mini Truck">Mini Truck (Up to 1.5T)</option>
                    <option value="Medium Truck">Medium Hauler (Up to 7.5T)</option>
                    <option value="Heavy Truck">Heavy Multi-Axle (16T+)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Payload Capacity</label>
                  <input
                    type="text"
                    name="capacity"
                    required
                    placeholder="e.g. 16 Tons"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tariff Rate / KM (₹)</label>
                  <input
                    type="number"
                    name="ratePerKm"
                    required
                    defaultValue={45}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Driver Name</label>
                  <input
                    type="text"
                    name="driverName"
                    required
                    placeholder="e.g. Mohan Pal"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Driver Phone</label>
                  <input
                    type="text"
                    name="driverPhone"
                    maxLength="10"
                    placeholder="9876543210"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              {/* Truck Image and Driver Photo with Local Upload */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-bold text-slate-700">Truck Image</label>
                    <label className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer">
                      <Upload className="w-3 h-3" /> Upload Local
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const r = new FileReader();
                            r.onload = (ev) => setAddTruckImage(ev.target.result);
                            r.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="/images/heavy-truck.jpg"
                    value={addTruckImage}
                    onChange={(e) => setAddTruckImage(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-xs"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-bold text-slate-700">Driver Photo</label>
                    <label className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer">
                      <Upload className="w-3 h-3" /> Upload Local
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const r = new FileReader();
                            r.onload = (ev) => setAddDriverPhoto(ev.target.result);
                            r.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="/images/drivers/driver-1.jpg"
                    value={addDriverPhoto}
                    onChange={(e) => setAddDriverPhoto(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-xs"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
                >
                  Register Truck
                </button>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageTrucksTab;
