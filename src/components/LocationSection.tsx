import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  MapPin,
  Clock,
  Navigation,
  Copy,
  Check,
  CarFront,
  Phone,
  Crosshair,
  ExternalLink,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { COPY, Lang } from '../data/translations';
import { WhatsAppIcon } from './Icons';

interface LocationSectionProps {
  lang: Lang;
  onOpenWhatsApp: (topic?: string) => void;
}

interface ResolvedShowroomPlace {
  position: google.maps.LatLngLiteral;
  displayName: string;
  formattedAddress: string;
  googleMapsURI: string;
}

const SHOWROOM_SEARCH_QUERY =
  'Jl. Puter, Rawajarit, Menganti, Kesugihan, Cilacap, Jawa Tengah';
const FALLBACK_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  SHOWROOM_SEARCH_QUERY,
)}`;

// Neutral Indonesia overview until Google Places API (New) resolves the showroom coordinates
const NEUTRAL_INITIAL_CENTER: google.maps.LatLngLiteral = {
  lat: -7.5,
  lng: 109.5,
};

function isQuotaError(err: unknown): boolean {
  const msg = String(err ?? '');
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('QuotaExceeded') ||
    msg.includes('429')
  );
}

interface ShowroomMapCanvasProps {
  lang: Lang;
  onResolvedPlace: (place: ResolvedShowroomPlace) => void;
  resolvedPlace: ResolvedShowroomPlace | null;
  recenterSignal: number;
}

function ShowroomMapCanvas({
  lang,
  onResolvedPlace,
  resolvedPlace,
  recenterSignal,
}: ShowroomMapCanvasProps) {
  const map = useMap();
  const placesLibrary = useMapsLibrary('places');
  const apiStatus = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Guard refs to prevent duplicate or infinite Places requests across StrictMode remounts
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const onResolvedRef = useRef(onResolvedPlace);
  onResolvedRef.current = onResolvedPlace;

  // Resolve real-world coordinates via Places API (New) Place.searchByText
  useEffect(() => {
    if (!placesLibrary || !map) return;

    const requestKey = `${SHOWROOM_SEARCH_QUERY}::${lang}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    setIsSearching(true);
    setLookupError(null);

    const runLookup = async () => {
      const { Place } = placesLibrary;
      const languageCode = lang === 'ID' ? 'id' : 'en';

      try {
        // Primary query: exact showroom street address
        let response = await Place.searchByText({
          textQuery: SHOWROOM_SEARCH_QUERY,
          fields: [
            'displayName',
            'formattedAddress',
            'location',
            'viewport',
            'googleMapsURI',
          ],
          language: languageCode,
          region: 'id',
          maxResultCount: 1,
        });

        // Secondary fallback query if street-level result is empty: village/district level
        if (!response.places || response.places.length === 0) {
          response = await Place.searchByText({
            textQuery: 'Rawajarit, Menganti, Kesugihan, Cilacap, Jawa Tengah',
            fields: [
              'displayName',
              'formattedAddress',
              'location',
              'viewport',
              'googleMapsURI',
            ],
            language: languageCode,
            region: 'id',
            maxResultCount: 1,
          });
        }

        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;

        const first = response.places?.[0];
        if (first?.location) {
          const lat = first.location.lat();
          const lng = first.location.lng();
          const nextPlace: ResolvedShowroomPlace = {
            position: { lat, lng },
            displayName: 'Showroom Gusmun Cilacap',
            formattedAddress: first.formattedAddress || SHOWROOM_SEARCH_QUERY,
            googleMapsURI: first.googleMapsURI || FALLBACK_MAPS_URL,
          };

          onResolvedRef.current(nextPlace);
          map.setCenter(nextPlace.position);
          map.setZoom(16);
          setInfoOpen(true);
        } else {
          setLookupError(
            lang === 'ID'
              ? 'Titik alamat belum ditemukan di pencarian otomatis. Silakan geser peta atau buka langsung di Google Maps.'
              : 'Address pin could not be resolved automatically. Pan the map or open in Google Maps directly.',
          );
        }
      } catch (err: unknown) {
        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setLookupError(
          lang === 'ID'
            ? 'Gagal memuat titik lokasi otomatis. Anda tetap dapat menjelajahi peta atau membuka Google Maps.'
            : 'Could not load automatic pin lookup. You can still browse the map or open Google Maps.',
        );
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    };

    if (inFlightRef.current?.key === requestKey) {
      void inFlightRef.current.promise;
    } else {
      const promise = runLookup().finally(() => {
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
      });
      inFlightRef.current = { key: requestKey, promise };
    }

    return () => {
      cancelled = true;
    };
  }, [placesLibrary, map, lang]);

  // Smooth recenter when user clicks "Pusatkan ke Showroom"
  useEffect(() => {
    if (recenterSignal === 0 || !map || !resolvedPlace) return;
    map.panTo(resolvedPlace.position);
    map.setZoom(16);
    setInfoOpen(true);
  }, [recenterSignal, map, resolvedPlace]);

  const handleCloseInfo = useCallback(() => setInfoOpen(false), []);

  if (
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="w-full h-[380px] sm:h-[430px] flex flex-col items-center justify-center p-6 text-center bg-slate-100 dark:bg-[#0F1B30]">
        <AlertCircle className="w-10 h-10 text-[#FF5500] mb-3" />
        <p className="text-[15px] font-bold text-[#1A2B4C] dark:text-white">
          {lang === 'ID'
            ? 'Peta Google Maps belum dapat dimuat'
            : 'Google Maps could not be loaded'}
        </p>
        <p className="mt-1 text-[13px] text-[#475569] dark:text-slate-300 max-w-sm">
          {SHOWROOM_SEARCH_QUERY}
        </p>
        <a
          href={FALLBACK_MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[13px] font-semibold transition-colors"
        >
          <span>{lang === 'ID' ? 'Buka di Google Maps' : 'Open in Google Maps'}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[380px] sm:h-[430px]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={NEUTRAL_INITIAL_CENTER}
        defaultZoom={9}
        gestureHandling="cooperative"
        mapTypeControl={true}
        streetViewControl={true}
        zoomControl={true}
        fullscreenControl={true}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        className="w-full h-full"
      >
        {resolvedPlace && (
          <AdvancedMarker
            ref={markerRef}
            position={resolvedPlace.position}
            title={resolvedPlace.displayName}
            onClick={() => setInfoOpen(true)}
          >
            <Pin
              background="#FF5500"
              borderColor="#1A2B4C"
              glyphColor="#FFFFFF"
              scale={1.15}
            />
          </AdvancedMarker>
        )}

        {resolvedPlace && infoOpen && marker && (
          <InfoWindow
            anchor={marker}
            maxWidth={270}
            onCloseClick={handleCloseInfo}
          >
            <div className="p-1 text-[#1A2B4C] font-sans">
              <p className="text-[13px] font-extrabold leading-snug text-[#1A2B4C]">
                {resolvedPlace.displayName}
              </p>
              <p className="mt-1 text-[12px] text-[#475569] leading-snug">
                {resolvedPlace.formattedAddress}
              </p>
              <a
                href={resolvedPlace.googleMapsURI}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-[12px] font-bold text-[#0B4FFF] hover:underline"
              >
                <span>
                  {lang === 'ID' ? 'Petunjuk Arah Google Maps' : 'Get Google Maps Directions'}
                </span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Subtle loading indicator while resolving Jl. Puter pin */}
      {isSearching && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 text-[#1A2B4C] text-[12px] font-semibold shadow-md border border-slate-200">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0B4FFF]" />
          <span>
            {lang === 'ID' ? 'Mencari titik Jl. Puter, Rawajarit...' : 'Locating Jl. Puter, Rawajarit...'}
          </span>
        </div>
      )}

      {lookupError && !isSearching && (
        <div className="absolute bottom-3 left-3 right-14 z-10 px-3 py-2 rounded-xl bg-white/95 text-[#1A2B4C] text-[12px] shadow-md border border-slate-200">
          {lookupError}
        </div>
      )}
    </div>
  );
}

export function LocationSection({ lang, onOpenWhatsApp }: LocationSectionProps) {
  const t = COPY[lang].locationSection;
  const [copied, setCopied] = useState(false);
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedShowroomPlace | null>(null);
  const [recenterSignal, setRecenterSignal] = useState(0);

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  const handleCopyAddress = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(t.fullAddress).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section
      id="lokasi"
      className="py-16 sm:py-20 bg-[#F8FAFC] dark:bg-[#0D1526] border-y border-slate-200/70 dark:border-slate-800/80 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-2xl mb-10">
          <h2 className="text-[28px] sm:text-[36px] font-extrabold tracking-tight text-[#1A2B4C] dark:text-white leading-tight text-balance">
            {t.heading}
          </h2>
          <p className="mt-3 text-[15px] sm:text-[16px] text-[#475569] dark:text-slate-300 leading-relaxed">
            {t.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Left: Real Interactive Google Maps Platform View */}
          <div className="lg:col-span-7 rounded-2xl overflow-hidden bg-white dark:bg-[#131F36] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
            {mapsApiKey ? (
              <APIProvider
                apiKey={mapsApiKey}
                libraries={['places', 'marker']}
                language={lang === 'ID' ? 'id' : 'en'}
                region="ID"
              >
                <ShowroomMapCanvas
                  lang={lang}
                  resolvedPlace={resolvedPlace}
                  onResolvedPlace={setResolvedPlace}
                  recenterSignal={recenterSignal}
                />
              </APIProvider>
            ) : (
              <div className="w-full h-[380px] sm:h-[430px] flex flex-col items-center justify-center p-6 text-center bg-slate-100 dark:bg-[#0F1B30]">
                <MapPin className="w-10 h-10 text-[#FF5500] mb-3" />
                <p className="text-[15px] font-bold text-[#1A2B4C] dark:text-white">
                  {t.mapCaption}
                </p>
                <a
                  href={FALLBACK_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[13px] font-semibold transition-colors"
                >
                  <span>{t.openGmaps}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {/* Bottom Map Action & Caption Strip */}
            <div className="px-5 py-3.5 bg-white dark:bg-[#131F36] border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#1A2B4C] dark:text-slate-200 min-w-0">
                <MapPin className="w-4 h-4 text-[#FF5500] shrink-0" />
                <span className="truncate">{t.mapCaption}</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {resolvedPlace && (
                  <button
                    type="button"
                    onClick={() => setRecenterSignal((n) => n + 1)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-[#1B2B4B] hover:bg-slate-200 dark:hover:bg-[#243860] text-[#1A2B4C] dark:text-slate-100 text-[12px] font-semibold transition-colors cursor-pointer"
                  >
                    <Crosshair className="w-3.5 h-3.5 text-[#0B4FFF] dark:text-[#4C82FF]" />
                    <span>{t.recenterBtn}</span>
                  </button>
                )}

                <a
                  href={resolvedPlace?.googleMapsURI || FALLBACK_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0B4FFF]/10 dark:bg-[#0B4FFF]/20 hover:bg-[#0B4FFF]/20 text-[#0B4FFF] dark:text-[#6091FF] text-[12px] font-bold transition-colors"
                >
                  <span>{t.openGmaps}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right: Structured Address, Opening Hours, Access Routes & Direct Actions */}
          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#131F36] border border-slate-200 dark:border-slate-800 p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              {/* Full Address Block */}
              <div>
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#FF5500]">
                  {t.addressLabel}
                </p>
                <p className="mt-1.5 text-[18px] sm:text-[19px] font-extrabold text-[#1A2B4C] dark:text-white leading-snug">
                  {t.fullAddress}
                </p>
              </div>

              {/* Detail Grid */}
              <div className="space-y-3.5 pt-4 border-t border-slate-100 dark:border-slate-800 text-[14px]">
                <div className="flex items-start gap-3">
                  <Clock className="w-4.5 h-4.5 text-[#0B4FFF] dark:text-[#4C82FF] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#1A2B4C] dark:text-white">
                      {t.hoursLabel}
                    </p>
                    <p className="text-[#475569] dark:text-slate-300 text-[13px]">
                      {t.hoursValue}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CarFront className="w-4.5 h-4.5 text-[#FF5500] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#1A2B4C] dark:text-white">
                      {t.serviceLabel}
                    </p>
                    <p className="text-[#475569] dark:text-slate-300 text-[13px]">
                      {t.serviceValue}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4.5 h-4.5 text-[#0B4FFF] dark:text-[#4C82FF] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#1A2B4C] dark:text-white">
                      {t.contactLabel}
                    </p>
                    <p className="text-[#475569] dark:text-slate-300 text-[13px] tabular-nums">
                      +62 812-9000-4545 · gusmun25@gmail.com
                    </p>
                  </div>
                </div>
              </div>

              {/* Access Landmark Estimates */}
              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-[13px] font-bold text-[#1A2B4C] dark:text-white">
                  <Navigation className="w-4 h-4 text-[#0B4FFF] dark:text-[#4C82FF]" />
                  <span>{t.routeTitle}</span>
                </div>
                <ul className="space-y-1.5 text-[13px] text-[#475569] dark:text-slate-300">
                  {t.routes.map((route) => (
                    <li key={route.from} className="flex items-center justify-between gap-2">
                      <span>{route.from}</span>
                      <span className="font-semibold text-[#1A2B4C] dark:text-slate-100 tabular-nums whitespace-nowrap">
                        {route.time}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onOpenWhatsApp(t.sharelocPrefill)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[13px] font-bold shadow-sm transition-colors whitespace-nowrap cursor-pointer"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#86EFAC] shrink-0" />
                <span>{t.sharelocCta}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#F8FAFC] dark:bg-[#1B2B4B] hover:bg-slate-200/70 dark:hover:bg-[#243860] border border-slate-200 dark:border-slate-700 text-[#1A2B4C] dark:text-white text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#25D366] shrink-0" />
                    <span>{t.copiedAddress}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#FF5500] shrink-0" />
                    <span>{t.copyAddress}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
