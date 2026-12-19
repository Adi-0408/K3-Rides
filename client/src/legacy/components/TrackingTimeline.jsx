import React from 'react';
import {
  CheckCircle2,
  Clock,
  Truck,
  PackageCheck,
  MapPin,
  CircleDot,
  Radio,
  FileCheck
} from 'lucide-react';

const TrackingTimeline = ({ timeline = [], currentStatus = '' }) => {
  const stepsList = [
    { key: 'Booking Confirmed', label: 'Booking Confirmed', icon: FileCheck },
    { key: 'Truck Assigned', label: 'Truck Assigned', icon: Truck },
    { key: 'Goods Picked Up', label: 'Goods Picked Up', icon: PackageCheck },
    { key: 'In Transit', label: 'In Transit', icon: Radio },
    { key: 'Reached Destination', label: 'Reached Destination', icon: MapPin },
    { key: 'Delivered Successfully', label: 'Delivered Successfully', icon: CheckCircle2 },
  ];

  const getTimelineItem = (stepKey) => {
    return timeline.find((t) => t.status === stepKey);
  };

  const getStepIndex = (status) => {
    return stepsList.findIndex((s) => s.key === status);
  };

  const currentIdx = getStepIndex(currentStatus);

  return (
    <div className="py-6 px-4 sm:px-8 bg-white rounded-3xl border border-softBlue shadow-soft">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-softBlue/60">
        <div>
          <h3 className="text-base font-bold text-darkNavy font-['Outfit']">Shipment Milestone Progress</h3>
          <p className="text-xs text-slate-500">Live operational events verified via K3 Transport telematics</p>
        </div>
        <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-lightOrange text-secondary border border-secondary/30">
          Status: {currentStatus}
        </span>
      </div>

      {/* Horizontal / Stepper View */}
      <div className="relative">
        {/* Desktop Step Flow */}
        <div className="hidden md:grid md:grid-cols-6 gap-2 relative">
          {stepsList.map((step, index) => {
            const item = getTimelineItem(step.key);
            const isCompleted = item?.completed || (currentIdx >= index && currentStatus !== 'Cancelled');
            const isCurrent = step.key === currentStatus;
            const Icon = step.icon;

            return (
              <div key={step.key} className="flex flex-col items-center text-center relative group">
                {/* Connecting Line between steps */}
                {index < stepsList.length - 1 && (
                  <div
                    className={`absolute top-6 left-1/2 w-full h-1 -z-0 transition-colors ${
                      isCompleted && currentIdx > index ? 'bg-secondary' : 'bg-softBlue/60'
                    }`}
                  />
                )}

                {/* Step Circle */}
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 z-10 ${
                    isCurrent
                      ? 'bg-secondary text-white ring-4 ring-secondary/30 shadow-lg scale-110 shadow-secondary/20'
                      : isCompleted
                        ? 'bg-primary text-white shadow-sm'
                        : 'bg-lightBlue text-slate-400 border border-softBlue'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                {/* Step Text Info */}
                <div className="mt-3 space-y-1">
                  <p
                    className={`text-xs font-bold ${
                      isCurrent
                        ? 'text-secondary'
                        : isCompleted
                          ? 'text-darkNavy'
                          : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </p>
                  <p className="text-[10px] text-slate-500 font-medium">
                    {item?.timestamp
                      ? new Date(item.timestamp).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                        }) +
                        ', ' +
                        new Date(item.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Pending'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile Vertical Stepper */}
        <div className="md:hidden space-y-6 relative pl-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-softBlue/60">
          {stepsList.map((step, index) => {
            const item = getTimelineItem(step.key);
            const isCompleted = item?.completed || (currentIdx >= index && currentStatus !== 'Cancelled');
            const isCurrent = step.key === currentStatus;
            const Icon = step.icon;

            return (
              <div key={step.key} className="relative flex items-start gap-4">
                {/* Circle Dot */}
                <div
                  className={`absolute -left-6 top-0.5 w-6 h-6 rounded-full flex items-center justify-center ${
                    isCurrent
                      ? 'bg-secondary text-white ring-4 ring-secondary/30'
                      : isCompleted
                        ? 'bg-primary text-white'
                        : 'bg-lightBlue text-slate-400 border border-softBlue'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>

                <div className="flex-1 bg-lightBlue/30 p-3 rounded-xl border border-softBlue">
                  <div className="flex items-center justify-between">
                    <p
                      className={`text-xs font-bold ${
                        isCurrent
                          ? 'text-secondary'
                          : isCompleted
                            ? 'text-darkNavy'
                            : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </p>
                    <span className="text-[10px] text-slate-400">
                      {item?.timestamp
                        ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : 'Pending'}
                    </span>
                  </div>
                  {item?.description && (
                    <p className="text-[11px] text-slate-600 mt-1">{item.description}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TrackingTimeline;
