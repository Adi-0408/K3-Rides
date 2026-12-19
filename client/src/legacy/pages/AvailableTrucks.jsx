import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import TruckCard from '../components/TruckCard';
import RevealSection from '../components/RevealSection';
import { Truck, Search, Filter, RotateCcw, SlidersHorizontal, Loader2 } from 'lucide-react';

const AvailableTrucks = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [trucks, setTrucks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [selectedType, setSelectedType] = useState(searchParams.get('type') || 'All');
  const [availability, setAvailability] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(15000);
  const [minCapacity, setMinCapacity] = useState(0);

  const truckTypes = [
    'All',
    'Mini Truck',
    'Pickup Truck',
    'Tata Ace',
    'Light Commercial Vehicle',
    'Medium Truck',
    'Heavy Truck',
    'Container Truck',
    'Trailer Truck',
  ];

  const fetchTrucks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedType && selectedType !== 'All') params.type = selectedType;
      if (availability && availability !== 'All') params.availability = availability;
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (maxPrice) params.maxPrice = maxPrice;
      if (minCapacity > 0) params.minCapacity = minCapacity;

      const res = await api.getTrucks(params);
      if (res.success) {
        setTrucks(res.trucks || []);
      }
    } catch (err) {
      console.error('Error fetching trucks fleet:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrucks();
  }, [selectedType, availability, maxPrice, minCapacity]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTrucks();
  };

  const handleResetFilters = () => {
    setSelectedType('All');
    setAvailability('All');
    setSearchQuery('');
    setMaxPrice(15000);
    setMinCapacity(0);
    setSearchParams({});
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Header Banner */}
      <RevealSection className="bg-[#CFE8FF] text-black border border-[#B8DCFF] rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-soft">
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#9A5B08] bg-[#FEE2E2] px-3 py-1 rounded-full border border-[#D60000]/30">
            K3 Transport Verified Commercial Fleet
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-['Outfit'] mt-2 text-black">
            Available Trucks & Freight Carriers
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Browse our diverse, all-weather commercial trucks. Filter by payload capacity, vehicle class, or starting tariff.
          </p>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-15 pointer-events-none hidden md:block">
          <Truck className="w-full h-full text-black" />
        </div>
      </RevealSection>

      {/* Filter & Search Bar */}
      <RevealSection className="bg-white p-6 rounded-3xl border border-softBlue shadow-soft space-y-5">
        <div className="flex flex-col md:flex-row items-center gap-4">
          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
            <input
              type="text"
              placeholder="Search truck by name, registration (e.g. MH-12), or features..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs font-medium pl-10 pr-24 py-3 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
            />
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
            <button
              type="submit"
              className="btn-shimmer absolute right-2 top-2 bg-secondary hover:bg-secondary-hover text-white text-xs font-bold px-3.5 py-1.5 rounded-lg transition-colors shadow-sm"
            >
              Search
            </button>
          </form>

          {/* Reset Filters */}
          <button
            onClick={handleResetFilters}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-darkNavy px-3 py-2 rounded-xl border border-softBlue hover:bg-lightBlue transition-colors shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-softBlue/60 text-xs">
          {/* Truck Type */}
          <div>
            <label className="block text-slate-500 font-bold mb-1">Truck Type / Class</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full text-xs font-semibold p-2.5 rounded-xl border border-softBlue bg-lightBlue/30 focus:outline-none focus:ring-2 focus:ring-secondary/40"
            >
              {truckTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Availability */}
          <div>
            <label className="block text-slate-500 font-bold mb-1">Availability</label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full text-xs font-semibold p-2.5 rounded-xl border border-softBlue bg-lightBlue/30 focus:outline-none focus:ring-2 focus:ring-secondary/40"
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available Now</option>
              <option value="Under Maintenance">Under Maintenance</option>
            </select>
          </div>

          {/* Min Capacity */}
          <div>
            <div className="flex justify-between font-bold text-slate-500 mb-1">
              <span>Min Payload</span>
              <span className="text-primary font-bold">{minCapacity > 0 ? `${minCapacity} kg` : 'Any'}</span>
            </div>
            <input
              type="range"
              min={0}
              max={30000}
              step={500}
              value={minCapacity}
              onChange={(e) => setMinCapacity(Number(e.target.value))}
              className="w-full accent-secondary cursor-pointer"
            />
          </div>

          {/* Max Starting Price */}
          <div>
            <div className="flex justify-between font-bold text-slate-500 mb-1">
              <span>Max Starting Fare</span>
              <span className="text-secondary font-bold">₹{maxPrice.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min={600}
              max={15000}
              step={200}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-secondary cursor-pointer"
            />
          </div>
        </div>
      </RevealSection>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
        <span>Showing {trucks.length} Trucks Matching Criteria</span>
        <span className="text-secondary">● All Vehicles Include Verified Captain</span>
      </div>

      {/* Truck Cards Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-10 h-10 text-secondary animate-spin" />
          <p className="text-xs font-bold text-slate-400">Loading K3 Transport Commercial Fleet...</p>
        </div>
      ) : trucks.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-softBlue shadow-soft space-y-3">
          <Truck className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-darkNavy">No Trucks Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No transport carriers match your current filters. Try relaxing the price range or payload filter.
          </p>
          <button
            onClick={handleResetFilters}
            className="mt-2 bg-secondary text-white text-xs font-bold px-4 py-2 rounded-xl"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {trucks.map((truck) => (
            <TruckCard key={truck._id} truck={truck} />
          ))}
        </div>
      )}
    </div>
  );
};

export default AvailableTrucks;
