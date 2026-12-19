import React from 'react';
import { Truck, PlusCircle, MapPin, Flag, Calendar } from 'lucide-react';

const MyPostsTab = ({ myRoutes, onGoToPost, onGoToRequests }) => (
  <div className="space-y-5 animate-in fade-in duration-200">
    <div className="bg-white rounded-3xl p-6 border border-[#E2EAF2] shadow-xs flex items-center justify-between">
      <div>
        <h2 className="text-2xl font-black text-[#0E284D] font-['Outfit']">
          My Posted Trucks
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
          Live trucks available for shippers on the K3 Transport network
        </p>
      </div>
      <button
        type="button"
        onClick={onGoToPost}
        className="px-5 py-2.5 rounded-xl bg-[#D60000] hover:bg-[#E68A0B] text-white text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer"
      >
        <PlusCircle className="w-4 h-4" />
        <span>Post New Truck</span>
      </button>
    </div>

    {myRoutes.length === 0 ? (
      <div className="bg-white rounded-3xl p-12 text-center border border-[#E2EAF2] shadow-xs space-y-3">
        <div className="w-16 h-16 rounded-full bg-[#EBF4FE] text-[#1D4ED8] flex items-center justify-center mx-auto">
          <Truck className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-[#0E284D]">No Active Truck Posts</h3>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
          You haven't posted any truck journeys yet. Share your available space to start receiving part-load booking requests.
        </p>
        <button
          type="button"
          onClick={onGoToPost}
          className="mt-2 px-6 py-2.5 rounded-xl bg-[#D60000] hover:bg-[#E68A0B] text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs"
        >
          <Truck className="w-4 h-4" />
          <span>Post Your Truck Now</span>
        </button>
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {myRoutes.map((route) => {
          const isFullyBooked =
            route.availableCapacity <= 0 ||
            route.status === 'Fully Booked' ||
            route.status === 'Full';
          return (
            <div
              key={route._id}
              className="bg-white rounded-3xl p-6 border border-[#E2EAF2] shadow-xs hover:border-[#CFE4F9] hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#CFE8FF] border border-[#B8DCFF] flex items-center justify-center text-[#D60000] shrink-0">
                    <Truck className="w-6 h-6 text-[#D60000]" />
                  </div>
                  <div>
                    <h4 className="text-base font-black text-[#0E284D] font-['Outfit']">
                      {route.truckType}
                    </h4>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                      {route.truckNumber}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
                    isFullyBooked
                      ? 'bg-amber-50 text-[#D60000] border-[#D60000]'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-300'
                  }`}
                >
                  {isFullyBooked ? 'Fully Booked' : 'Active'}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-[#EDF5FD] border border-[#CFE4F9] flex items-center justify-between text-xs sm:text-sm font-bold text-[#0E284D]">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#D60000]" />
                  <span>{route.pickupLocation || route.pickupCity}</span>
                </div>
                <span className="text-slate-400">──────→</span>
                <div className="flex items-center gap-1.5">
                  <Flag className="w-4 h-4 text-emerald-600" />
                  <span>{route.destinationLocation || route.destinationCity}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-center text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Total</span>
                  <span className="font-bold text-slate-700">
                    {route.totalCapacity} {route.capacityUnit || 'KG'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Loaded</span>
                  <span className="font-bold text-slate-700">
                    {route.loadedGoods || 0} {route.capacityUnit || 'KG'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-emerald-600 font-bold block uppercase">Available</span>
                  <span className="font-black text-emerald-700">
                    {route.availableCapacity} {route.capacityUnit || 'KG'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Journey: {route.journeyDate || route.travelDate}</span>
                </span>
                <button
                  type="button"
                  onClick={onGoToRequests}
                  className="font-bold text-[#1D4ED8] hover:underline"
                >
                  {route.bookings?.length || 0} Bookings →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);

export default MyPostsTab;
