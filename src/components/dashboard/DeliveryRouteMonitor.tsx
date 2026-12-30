import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bike, CarFront, CheckCircle2, MapPin, PauseCircle, Route } from 'lucide-react';

export interface SimulatedRoute {
  id: string;
  originCode: string;
  originLabel: string;
  destCode: string;
  destCity: string;
  destLabel: string;
  unitName: string;
  category: 'car' | 'motorcycle';
  driverCode: string;
  date: string;
  departureTime: string;
  arrivalTime: string;
  deliveryCode: string;
  distanceKm: string;
  statusText: string;
}

const SIMULATED_ROUTES: SimulatedRoute[] = [
  {
    id: 'clp-kry',
    originCode: 'CLP',
    originLabel: 'Showroom / Berangkat',
    destCode: 'KRY',
    destCity: 'Kroya',
    destLabel: 'Tujuan / Tiba',
    unitName: 'Toyota Avanza G 2022',
    category: 'car',
    driverCode: 'SIM-01',
    date: '30 Des 2026',
    departureTime: '09:30 WIB',
    arrivalTime: '10:35 · Simulasi',
    deliveryCode: 'GSM-KRY-01',
    distanceKm: '28 km',
    statusText: 'Siap antar',
  },
  {
    id: 'clp-mjn',
    originCode: 'CLP',
    originLabel: 'Showroom / Berangkat',
    destCode: 'MJN',
    destCity: 'Majenang',
    destLabel: 'Tujuan / Tiba',
    unitName: 'Honda Brio RS 2023',
    category: 'car',
    driverCode: 'SIM-02',
    date: '31 Des 2026',
    departureTime: '08:00 WIB',
    arrivalTime: '10:15 · Simulasi',
    deliveryCode: 'GSM-MJN-02',
    distanceKm: '72 km',
    statusText: 'Terjadwal',
  },
  {
    id: 'clp-pwt',
    originCode: 'CLP',
    originLabel: 'Showroom / Berangkat',
    destCode: 'PWT',
    destCity: 'Purwokerto',
    destLabel: 'Tujuan / Tiba',
    unitName: 'Yamaha NMAX 155 2023',
    category: 'motorcycle',
    driverCode: 'SIM-03',
    date: '02 Jan 2027',
    departureTime: '10:00 WIB',
    arrivalTime: '11:40 · Simulasi',
    deliveryCode: 'GSM-PWT-03',
    distanceKm: '48 km',
    statusText: 'Menunggu unit',
  },
  {
    id: 'clp-sdp',
    originCode: 'CLP',
    originLabel: 'Showroom / Berangkat',
    destCode: 'SDP',
    destCity: 'Sidareja',
    destLabel: 'Tujuan / Tiba',
    unitName: 'Daihatsu Sigra R 2021',
    category: 'car',
    driverCode: 'SIM-04',
    date: '03 Jan 2027',
    departureTime: '13:00 WIB',
    arrivalTime: '14:30 · Simulasi',
    deliveryCode: 'GSM-SDP-04',
    distanceKm: '51 km',
    statusText: 'Draft tampilan',
  },
];

interface DeliveryRouteMonitorProps {
  /** Compact mode embeds inside Overview; full mode renders route cards below. */
  compact?: boolean;
  onOpenFullView?: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function DeliveryRouteMonitor({
  compact = false,
  onOpenFullView,
}: DeliveryRouteMonitorProps) {
  const [selectedId, setSelectedId] = useState<string>(SIMULATED_ROUTES[0].id);
  const [animationOn, setAnimationOn] = useState<boolean>(true);
  const [prefersReduced, setPrefersReduced] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const route =
    SIMULATED_ROUTES.find((r) => r.id === selectedId) || SIMULATED_ROUTES[0];
  const isAnimating = animationOn && !prefersReduced;
  const VehicleIcon = route.category === 'motorcycle' ? Bike : CarFront;

  return (
    <div className="space-y-5">
      {/* Main Dark Luxury Monitoring Showcase Card (Ilustrasi Tampilan Saja) */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
        className="relative overflow-hidden rounded-2xl bg-[#07161B] border border-[#BC832A]/28 text-white shadow-2xl shadow-black/25 p-5 sm:p-7 lg:p-8"
      >
        {/* Subtle Warm Antique Gold & Deep Teal Ambient Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/4 w-[380px] h-[260px] rounded-full bg-[#BC832A]/12 blur-[95px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/6 w-[360px] h-[240px] rounded-full bg-[#0D5466]/35 blur-[95px]"
        />

        <div className="relative z-10">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#E2B25D]">
                <span className="relative flex h-2 w-2 shrink-0">
                  {isAnimating && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E2B25D] opacity-70" />
                  )}
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E2B25D]" />
                </span>
                <span>Monitor Pengantaran · Rute</span>
              </div>

              <h3 className="text-[22px] sm:text-[28px] font-extrabold tracking-tight text-white leading-tight">
                Monitoring rute pengantaran
              </h3>
              <p className="text-[13px] text-white/65 max-w-xl">
                Pilih jadwal untuk melihat ringkasan ilustrasi rute pengantaran unit dari showroom Cilacap ke lokasi pembeli.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-start">
              <button
                type="button"
                onClick={() => setAnimationOn((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  animationOn
                    ? 'bg-white/[0.06] border-white/25 text-white hover:border-[#E2B25D]/60'
                    : 'bg-white/[0.03] border-white/12 text-white/65 hover:text-white'
                }`}
              >
                {animationOn ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#E2B25D]" />
                ) : (
                  <PauseCircle className="w-3.5 h-3.5 text-white/60" />
                )}
                <span>{animationOn ? 'Animasi ON' : 'Animasi OFF'}</span>
              </button>

              {compact && onOpenFullView && (
                <button
                  type="button"
                  onClick={onOpenFullView}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#BC832A]/40 bg-[#BC832A]/15 hover:bg-[#BC832A]/25 text-[#E9C789] text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Route className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Menu Rute</span>
                </button>
              )}
            </div>
          </div>

          {/* Route Switcher Pills */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {SIMULATED_ROUTES.map((item) => {
              const active = item.id === route.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`relative px-3 py-1.5 rounded-full text-[11.5px] font-mono-num font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#BC832A] border-[#BC832A] text-white'
                      : 'bg-white/[0.04] border-white/12 text-white/70 hover:text-white hover:border-[#BC832A]/50'
                  }`}
                >
                  {item.originCode} → {item.destCode}{' '}
                  <span className="font-sans font-medium opacity-85">({item.destCity})</span>
                </button>
              );
            })}
          </div>

          {/* Center Animated Route Track */}
          <AnimatePresence mode="wait">
            <motion.div
              key={route.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              className="mt-8 sm:mt-10 pb-8"
            >
              <p className="text-center text-[11px] font-bold uppercase tracking-[0.2em] text-[#E2B25D]/85 mb-6">
                Jadwal Pengantaran
              </p>

              {/* Track Line + Nodes */}
              <div className="relative px-3 sm:px-8">
                <div className="relative flex items-center justify-between">
                  {/* Left Origin Ring */}
                  <div className="relative z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#BC832A]/35 bg-[#07161B] flex items-center justify-center shrink-0">
                    <span className="w-4 h-4 rounded-full border-2 border-[#E2B25D] bg-[#07161B]" />
                  </div>

                  {/* Connecting Route Track */}
                  <div className="relative flex-1 mx-2 sm:mx-4 h-10 flex items-center">
                    {/* Base subtle horizontal rail */}
                    <div className="w-full h-[1.5px] bg-gradient-to-r from-[#E2B25D]/50 via-white/25 to-[#E2B25D]/50" />

                    {/* Dashed golden progress trail behind icon */}
                    {isAnimating && (
                      <motion.div
                        aria-hidden="true"
                        initial={{ scaleX: 0, opacity: 0.9 }}
                        animate={{ scaleX: [0, 0.96, 1], opacity: [0.95, 0.9, 0] }}
                        transition={{
                          duration: 4.8,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          times: [0, 0.86, 1],
                        }}
                        style={{ transformOrigin: 'left center' }}
                        className="absolute left-0 right-0 h-[2px] border-t-2 border-dashed border-[#E2B25D]/80"
                      />
                    )}

                    {/* Moving Vehicle Icon */}
                    <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2">
                      {isAnimating ? (
                        <motion.div
                          initial={{ left: '2%', opacity: 0 }}
                          animate={{
                            left: ['2%', '90%', '96%'],
                            opacity: [0, 1, 1, 0],
                          }}
                          transition={{
                            duration: 4.8,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            times: [0, 0.12, 0.88, 1],
                          }}
                          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
                        >
                          <div className="relative flex items-center justify-center">
                            <span
                              aria-hidden="true"
                              className="absolute w-11 h-11 rounded-full bg-[#E2B25D]/25 blur-md"
                            />
                            <span className="relative w-9 h-9 rounded-full bg-[#0C262E] border border-[#E2B25D] flex items-center justify-center shadow-lg shadow-[#E2B25D]/20">
                              <VehicleIcon className="w-4.5 h-4.5 text-[#F4D08B]" />
                            </span>
                          </div>
                        </motion.div>
                      ) : (
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                          <span className="w-9 h-9 rounded-full bg-[#0C262E] border border-[#E2B25D]/70 flex items-center justify-center">
                            <VehicleIcon className="w-4.5 h-4.5 text-[#F4D08B]" />
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Destination Ring */}
                  <div className="relative z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#BC832A]/35 bg-[#07161B] flex items-center justify-center shrink-0">
                    <span className="w-4 h-4 rounded-full border-2 border-[#E2B25D] bg-[#07161B]" />
                  </div>
                </div>

                {/* Micro Disclaimer Directly Below Line */}
                <p className="mt-3 text-center text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
                  Ilustrasi rute · bukan pelacakan live
                </p>

                {/* Origin / Unit Info / Destination Labels */}
                <div className="mt-4 grid grid-cols-3 items-start gap-2">
                  <div className="text-left">
                    <p className="text-[28px] sm:text-[38px] font-extrabold font-mono-num tracking-tight text-white leading-none">
                      {route.originCode}
                    </p>
                    <p className="mt-1.5 text-[11.5px] sm:text-[12.5px] text-white/60">
                      {route.originLabel}
                    </p>
                  </div>

                  <div className="text-center pt-1">
                    <p className="text-[13px] sm:text-[14.5px] font-bold text-white truncate">
                      {route.unitName}{' '}
                      <span className="font-normal text-white/60">(simulasi)</span>
                    </p>
                    <p className="mt-1 inline-flex items-center justify-center gap-1.5 text-[11.5px] font-mono-num text-[#E2B25D]">
                      <VehicleIcon className="w-3.5 h-3.5" />
                      <span>{route.driverCode}</span>
                      <span className="text-white/40">·</span>
                      <span className="text-white/60">{route.distanceKm}</span>
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[28px] sm:text-[38px] font-extrabold font-mono-num tracking-tight text-white leading-none">
                      {route.destCode}
                    </p>
                    <p className="mt-1.5 text-[11.5px] sm:text-[12.5px] text-white/60">
                      {route.destLabel}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom 4-Column Schedule Strip */}
              <div className="mt-8 pt-5 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-[12.5px]">
                <div>
                  <p className="text-white/50 text-[11.5px]">Tanggal</p>
                  <p className="mt-0.5 font-bold font-mono-num text-white">{route.date}</p>
                </div>
                <div>
                  <p className="text-white/50 text-[11.5px]">Berangkat</p>
                  <p className="mt-0.5 font-bold font-mono-num text-white">{route.departureTime}</p>
                </div>
                <div>
                  <p className="text-white/50 text-[11.5px]">Estimasi Tiba</p>
                  <p className="mt-0.5 font-bold font-mono-num text-white">{route.arrivalTime}</p>
                </div>
                <div>
                  <p className="text-white/50 text-[11.5px]">Kode Pengantaran</p>
                  <p className="mt-0.5 font-bold font-mono-num text-[#E2B25D]">
                    {route.deliveryCode}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.section>

      {/* Full Menu Mode: Route Cards List for Quick Visual Preview */}
      {!compact && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-[15px] font-bold text-[#0D5466] dark:text-white">
                Daftar Simulasi Rute Area Cilacap &amp; Sekitarnya
              </h4>
              <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                Tampilan ilustrasi saja — klik kartu untuk menampilkan animasi rute pada monitor di atas.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#8F6018] dark:text-[#E2B25D] bg-[#BC832A]/12 px-3 py-1.5 rounded-full self-start">
              <MapPin className="w-3.5 h-3.5" />
              <span>Mode Tampilan Simulasi</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {SIMULATED_ROUTES.map((item) => {
              const active = item.id === route.id;
              const ItemIcon = item.category === 'motorcycle' ? Bike : CarFront;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`text-left rounded-xl border p-4 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0D5466] border-[#0D5466] text-white shadow-lg shadow-[#0D5466]/20'
                      : 'bg-white dark:bg-[#0A242B] border-slate-200 dark:border-slate-800 hover:border-[#BC832A] text-[#0D5466] dark:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono-num text-[12px] font-extrabold ${
                        active ? 'text-[#E9C789]' : 'text-[#8F6018] dark:text-[#E2B25D]'
                      }`}
                    >
                      {item.originCode} → {item.destCode}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        active
                          ? 'bg-white/15 text-white'
                          : 'bg-[#0D5466]/10 dark:bg-[#0D5466]/40 text-[#0D5466] dark:text-[#E2B25D]'
                      }`}
                    >
                      <ItemIcon className="w-4 h-4" />
                    </span>
                  </div>

                  <p className="mt-3 text-[13.5px] font-bold truncate">{item.unitName}</p>
                  <p
                    className={`text-[12px] mt-0.5 ${
                      active ? 'text-white/75' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Tujuan {item.destCity} · {item.distanceKm}
                  </p>

                  <div
                    className={`mt-3 pt-2.5 border-t flex items-center justify-between text-[11.5px] font-mono-num ${
                      active ? 'border-white/15 text-white/85' : 'border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span>{item.date}</span>
                    <span className="font-sans font-semibold">{item.statusText}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
