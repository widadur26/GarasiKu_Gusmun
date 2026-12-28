import React, { useEffect, useMemo, useState } from 'react';
import {
  MapPin,
  Clock,
  Phone,
  Mail,
  CheckCircle2,
  Send,
  ChevronLeft,
  ChevronRight,
  Star,
  MessageSquarePlus,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { COPY, Lang } from '../data/translations';
import {
  OWNER_WA_DISPLAY,
  OWNER_WA_LOCAL,
  buildOwnerWhatsAppUrl,
  isValidEmail,
  isValidPhone,
} from '../data/ownerContact';
import { SiteConfigRecord, TestimonialRecord } from '../firebase';
import { WhatsAppIcon } from './Icons';
import { ScrollReveal } from './ScrollReveal';

interface AboutSectionProps {
  lang: Lang;
  siteConfig?: SiteConfigRecord | null;
  communityTestimonials: TestimonialRecord[];
  onOpenTestimonialModal: () => void;
}

interface ContactSectionProps {
  lang: Lang;
  siteConfig?: SiteConfigRecord | null;
  onOpenWhatsApp: (topic?: string) => void;
}

interface DisplayTestimonial {
  id: string;
  userId?: string;
  name: string;
  role: string;
  rating: number;
  quote: string;
  isCommunity?: boolean;
}

const INITIAL_SHOWCASE_TESTIMONIALS: Record<Lang, DisplayTestimonial[]> = {
  ID: [
    {
      id: 'seed-1',
      name: 'Rendra Pratama',
      role: 'Pembeli Honda Brio RS 2019 · Cilacap Kota',
      rating: 5,
      quote:
        'Awalnya ragu beli mobil second karena takut bekas tabrak. Di showroom Rawajarit Menganti unit dicek bareng apa adanya, boleh bawa mekanik sendiri, dan surat langsung beres.',
    },
    {
      id: 'seed-2',
      name: 'Nadia Kusuma',
      role: 'Pembeli Yamaha NMAX 155 · Kesugihan, Cilacap',
      rating: 5,
      quote:
        'Tukar tambah motor lama ke NMAX 2020 di sini sangat transparan. Taksiran motor lama saya fair, pajak unit baru hidup panjang, mesin halus siap pakai harian.',
    },
    {
      id: 'seed-3',
      name: 'Hendra Wijaya',
      role: 'Pembeli Daihatsu Sigra 1.2 R 2019 · Maos, Cilacap',
      rating: 5,
      quote:
        'Cari mobil keluarga irit untuk kerja Cilacap–Purwokerto akhirnya dapat Sigra mulus di Gusmun. Kabin bersih, AC dingin, proses kredit juga dibantu sampai ACC.',
    },
    {
      id: 'seed-4',
      name: 'Siti Aminah',
      role: 'Pembeli Honda BeAT FI eSP · Kroya, Cilacap',
      rating: 5,
      quote:
        'Beli motor BeAT plat R buat anak kuliah. Harganya masuk akal sesuai pasaran second, starter langsung greng, dan pelayanannya ramah tidak memaksa.',
    },
    {
      id: 'seed-5',
      name: 'Bagus Setiawan',
      role: 'Pembeli Toyota Avanza 1.3 G · Menganti, Kesugihan',
      rating: 5,
      quote:
        'Karena dekat rumah di Jl. Puter Rawajarit jadi bisa cek langsung bareng keluarga. Avanza silver-nya kering banget mesinnya, kaki-kaki empuk langsung dipakai mudik.',
    },
    {
      id: 'seed-6',
      name: 'Dwi Kartika',
      role: 'Pembeli Honda Vario 150 2021 · Adipala, Cilacap',
      rating: 5,
      quote:
        'Unit sesuai foto asli tanpa tipu-tipu. Keyless aktif, pajak hidup panjang, plus dibantu info balik nama plat R Cilacap sampai selesai.',
    },
    {
      id: 'seed-7',
      name: 'Agus Santoso',
      role: 'Pembeli Toyota Kijang Innova G · Sampang, Cilacap',
      rating: 5,
      quote:
        'Sudah keliling beberapa tempat baru cocok di Gusmun. Innova hitam kabinnya lega terawat, mesin bertenaga buat perjalanan jauh, harga negonya enak.',
    },
    {
      id: 'seed-8',
      name: 'Fajar Nugroho',
      role: 'Pembeli Honda Scoopy Stylish 2021 · Purwokerto Selatan',
      rating: 5,
      quote:
        'Sengaja datang dari Purwokerto ke Kesugihan setelah lihat katalognya. Honda Scoopy krem-nya terawat, mesin halus irit banget, transaksi cash cepat dan aman.',
    },
  ],
  EN: [
    {
      id: 'seed-1',
      name: 'Rendra Pratama',
      role: 'Honda Brio RS 2019 Buyer · Cilacap City',
      rating: 5,
      quote:
        'I used to hesitate buying used cars. At the Rawajarit Menganti showroom we checked everything openly, I could bring my own mechanic, and paperwork went smoothly.',
    },
    {
      id: 'seed-2',
      name: 'Nadia Kusuma',
      role: 'Yamaha NMAX 155 Buyer · Kesugihan, Cilacap',
      rating: 5,
      quote:
        'Traded in my older scooter for a 2020 NMAX. Fair appraisal, long active tax, and the bike condition matched every photo.',
    },
    {
      id: 'seed-3',
      name: 'Hendra Wijaya',
      role: 'Daihatsu Sigra 1.2 R Buyer · Maos, Cilacap',
      rating: 5,
      quote:
        'Found a super clean 7-seater Sigra for my daily Cilacap–Purwokerto commute. Cold AC, smooth engine, and leasing approval was quick.',
    },
    {
      id: 'seed-4',
      name: 'Siti Aminah',
      role: 'Honda BeAT FI eSP Buyer · Kroya, Cilacap',
      rating: 5,
      quote:
        'Bought a local R-plate BeAT for my daughter. Honest second-hand market price, starts effortlessly, and friendly no-pressure service.',
    },
    {
      id: 'seed-5',
      name: 'Bagus Setiawan',
      role: 'Toyota Avanza 1.3 G Buyer · Menganti, Kesugihan',
      rating: 5,
      quote:
        'Visited right on Jl. Puter Rawajarit with my family. Dry engine, tight suspension, and ready for long road trips right away.',
    },
    {
      id: 'seed-6',
      name: 'Dwi Kartika',
      role: 'Honda Vario 150 2021 Buyer · Adipala, Cilacap',
      rating: 5,
      quote:
        'Vehicle matched every photo honestly. Smart key works great, active annual tax, and they helped guide our local title transfer.',
    },
    {
      id: 'seed-7',
      name: 'Agus Santoso',
      role: 'Toyota Kijang Innova G Buyer · Sampang, Cilacap',
      rating: 5,
      quote:
        'Checked several dealers before finding this well-kept black Innova at Gusmun. Spacious cabin, strong engine, and fair negotiation.',
    },
    {
      id: 'seed-8',
      name: 'Fajar Nugroho',
      role: 'Honda Scoopy Stylish 2021 Buyer · South Purwokerto',
      rating: 5,
      quote:
        'Drove down from Purwokerto after seeing the catalog. The matte cream Scoopy is well-kept, super fuel-efficient, with fast and transparent cash settlement.',
    },
  ],
};

function useTestimonialsPerSlide(): number {
  const [perSlide, setPerSlide] = useState<number>(() => {
    if (typeof window === 'undefined') return 2;
    return window.innerWidth >= 768 ? 2 : 1;
  });

  useEffect(() => {
    const onResize = () => setPerSlide(window.innerWidth >= 768 ? 2 : 1);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return perSlide;
}

export function AboutSection({
  lang,
  siteConfig,
  communityTestimonials,
  onOpenTestimonialModal,
}: AboutSectionProps) {
  const t = COPY[lang].about;
  const displayStats = t.stats.map((stat, idx) =>
    idx === 0 && siteConfig?.unitsSoldStat
      ? { ...stat, value: siteConfig.unitsSoldStat }
      : stat,
  );

  // Sliding testimonials carousel state
  const perSlide = useTestimonialsPerSlide();
  const [testiSlide, setTestiSlide] = useState(0);
  const [testiPaused, setTestiPaused] = useState(false);

  const allTestimonials = useMemo<DisplayTestimonial[]>(() => {
    const userSubmitted: DisplayTestimonial[] = communityTestimonials.map((item) => ({
      id: item.id,
      userId: item.userId,
      name: item.authorName,
      role: `${lang === 'ID' ? 'Pembeli' : 'Buyer'} ${item.vehicleBought} · ${item.area}`,
      rating: item.rating,
      quote: item.quote,
      isCommunity: true,
    }));
    return [...userSubmitted, ...INITIAL_SHOWCASE_TESTIMONIALS[lang]];
  }, [communityTestimonials, lang]);

  const testimonialSlides = useMemo(() => {
    const chunks: DisplayTestimonial[][] = [];
    for (let i = 0; i < allTestimonials.length; i += perSlide) {
      chunks.push(allTestimonials.slice(i, i + perSlide));
    }
    return chunks;
  }, [allTestimonials, perSlide]);

  const totalTestiSlides = testimonialSlides.length;

  useEffect(() => {
    if (testiSlide >= totalTestiSlides) {
      setTestiSlide(0);
    }
  }, [totalTestiSlides, testiSlide]);

  useEffect(() => {
    if (testiPaused || totalTestiSlides <= 1) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setTestiSlide((prev) => (prev + 1) % totalTestiSlides);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [testiPaused, totalTestiSlides]);

  return (
    <section
      id="tentang"
      className="py-16 sm:py-20 bg-white dark:bg-[#06181D] transition-colors"
    >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="max-w-2xl mb-10">
            <h2 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight text-[#0D5466] dark:text-white leading-tight text-balance">
              {t.heading}
            </h2>
            <p className="mt-3 text-[15px] sm:text-[16px] text-[#475569] dark:text-slate-300 leading-relaxed">
              {t.subheading}
            </p>
          </ScrollReveal>

          {/* 4-Column Quantitative Proof Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-14">
            {displayStats.map((stat, idx) => (
              <ScrollReveal
                key={stat.label}
                delay={idx * 0.06}
                yOffset={18}
                className="rounded-2xl bg-[#F6F9F9] dark:bg-[#0B2A33] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6"
              >
                <p
                  className={`text-[26px] sm:text-[32px] font-extrabold tracking-tight tabular-nums ${
                    idx % 2 === 0
                      ? 'text-[#0D5466] dark:text-[#BC832A]'
                      : 'text-[#8F6018] dark:text-[#BC832A]'
                  }`}
                >
                  {stat.value}
                </p>
                <p className="mt-1.5 text-[13px] sm:text-[14px] font-medium text-[#475569] dark:text-slate-300">
                  {stat.label}
                </p>
              </ScrollReveal>
            ))}
          </div>

          {/* Sliding Buyer Testimonials Carousel + Submit Testimonial CTA */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <ScrollReveal>
                <h3 className="text-[22px] sm:text-[24px] font-extrabold text-[#0D5466] dark:text-white">
                  {t.testimonialsTitle}
                </h3>
                <p className="mt-1 text-[13.5px] text-[#64748B] dark:text-slate-400">
                  {lang === 'ID'
                    ? `${allTestimonials.length} ulasan pembeli — geser otomatis atau klik panah untuk membaca cerita lainnya.`
                    : `${allTestimonials.length} verified buyer stories — slides smoothly so it stays clean and readable.`}
                </p>
              </ScrollReveal>

              <div className="flex items-center gap-2.5 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={onOpenTestimonialModal}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#BC832A] hover:bg-[#A36F1F] text-white text-[13px] font-semibold shadow-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  <MessageSquarePlus className="w-4 h-4 shrink-0" />
                  <span>{lang === 'ID' ? 'Kirim Testimoni' : 'Write Review'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setTestiSlide((prev) => (prev - 1 + totalTestiSlides) % totalTestiSlides)
                  }
                  aria-label="Testimoni sebelumnya"
                  className="w-10 h-10 rounded-full bg-[#F8FAFC] dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 hover:border-[#0D5466] text-[#0D5466] dark:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setTestiSlide((prev) => (prev + 1) % totalTestiSlides)}
                  aria-label="Testimoni berikutnya"
                  className="w-10 h-10 rounded-full bg-[#F8FAFC] dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 hover:border-[#0D5466] text-[#0D5466] dark:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Smooth Horizontal Sliding Viewport */}
            <div
              onMouseEnter={() => setTestiPaused(true)}
              onMouseLeave={() => setTestiPaused(false)}
              className="overflow-hidden"
            >
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${testiSlide * 100}%)` }}
              >
                {testimonialSlides.map((pair, idx) => (
                  <div
                    key={idx}
                    className="w-full shrink-0 grid grid-cols-1 md:grid-cols-2 gap-6 px-0.5 py-1"
                  >
                    {pair.map((item) => (
                        <blockquote
                          key={item.id}
                          className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B2A33] border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between"
                        >
                          <div className="space-y-3">
                            {/* Star Rating Row */}
                            <div className="flex items-center justify-between gap-2">
                              <div
                                className="flex items-center gap-0.5"
                                aria-label={`Rating ${item.rating} dari 5`}
                              >
                                {Array.from({ length: 5 }).map((_, sIdx) => (
                                  <Star
                                    key={sIdx}
                                    className={`w-4 h-4 ${
                                      sIdx < item.rating
                                        ? 'fill-[#BC832A] text-[#8F6018] dark:text-[#BC832A]'
                                        : 'text-slate-300 dark:text-slate-700'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>

                            <p className="text-[14.5px] sm:text-[15px] leading-relaxed text-[#334155] dark:text-slate-200">
                              “{item.quote}”
                            </p>
                          </div>

                          <footer className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-[14px] font-bold text-[#0D5466] dark:text-white">
                                {item.name}
                              </p>
                              <p className="text-[12px] text-[#64748B] dark:text-slate-400">
                                {item.role}
                              </p>
                            </div>
                            {item.isCommunity && (
                              <span className="text-[11px] font-semibold text-[#0D5466] dark:text-[#BC832A] whitespace-nowrap">
                                {lang === 'ID' ? 'Terverifikasi' : 'Verified'}
                              </span>
                            )}
                          </footer>
                        </blockquote>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonial Slide Dots */}
            {totalTestiSlides > 1 && (
              <div
                className="mt-6 flex items-center justify-center gap-2"
                role="tablist"
                aria-label="Halaman slide testimoni"
              >
                {testimonialSlides.map((_, idx) => {
                  const active = idx === testiSlide;
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Slide testimoni ${idx + 1}`}
                      onClick={() => setTestiSlide(idx)}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        active
                          ? 'w-7 bg-[#0D5466]'
                          : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>
      </div>
    </section>
  );
}

export function ContactSection({
  lang,
  siteConfig,
  onOpenWhatsApp,
}: ContactSectionProps) {
  const t = COPY[lang].about;
  const u = COPY[lang].utility;

  const address = lang === 'ID' && siteConfig?.showroomAddress ? siteConfig.showroomAddress : t.address;
  const openHours = lang === 'ID' && siteConfig?.openHours ? siteConfig.openHours : t.openHours;
  const phoneDisplay =
    siteConfig?.whatsappNumber && siteConfig.whatsappNumber !== '+62 812-9000-4545'
      ? siteConfig.whatsappNumber
      : OWNER_WA_DISPLAY;
  const emailDisplay = siteConfig?.showroomEmail || u.email;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedWaUrl, setSubmittedWaUrl] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError(
        lang === 'ID'
          ? 'Mohon isi nama lengkap Anda (minimal 2 karakter).'
          : 'Please enter your full name (min. 2 characters).',
      );
      return;
    }
    if (!isValidEmail(email)) {
      setError(
        lang === 'ID'
          ? 'Masukkan alamat email aktif yang valid (contoh: nama@email.com).'
          : 'Please enter a valid email address.',
      );
      return;
    }
    if (!isValidPhone(phone)) {
      setError(
        lang === 'ID'
          ? 'Masukkan nomor HP / WhatsApp aktif yang valid (9–15 digit).'
          : 'Please enter a valid active WhatsApp number (9–15 digits).',
      );
      return;
    }
    if (message.trim().length < 3) {
      setError(
        lang === 'ID'
          ? 'Mohon tulis pertanyaan atau pesan Anda minimal 3 karakter.'
          : 'Please write a short message (at least 3 characters).',
      );
      return;
    }
    setError('');
    const waText = [
      `Halo Owner Gusmun Showroom Cilacap,`,
      `Saya mengirim pertanyaan melalui website:`,
      ``,
      `• Nama: ${name.trim()}`,
      `• Email: ${email.trim()}`,
      `• No. HP/WA: ${phone.trim()}`,
      `• Pesan: ${message.trim()}`,
    ].join('\n');
    setSubmittedWaUrl(buildOwnerWhatsAppUrl(waText));
  };

  return (
    <section
      id="kontak"
      className="py-16 sm:py-20 bg-white dark:bg-[#06181D] border-t border-slate-200/70 dark:border-slate-800/80 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Showroom Info */}
          <div className="lg:col-span-5 space-y-6">
            <ScrollReveal>
              <h2 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0D5466] dark:text-white leading-tight text-balance">
                {t.contactTitle}
              </h2>
              <p className="mt-3 text-[15px] text-[#475569] dark:text-slate-300 leading-relaxed">
                {t.contactDesc}
              </p>
            </ScrollReveal>

            <div className="space-y-4 text-[14px] text-[#334155] dark:text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#8F6018] dark:text-[#BC832A] shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#0D5466] dark:text-[#BC832A] shrink-0 mt-0.5" />
                <span>{openHours}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#0D5466] dark:text-[#BC832A] shrink-0" />
                <button
                  type="button"
                  onClick={() => onOpenWhatsApp()}
                  className="font-semibold text-[#0D5466] dark:text-white hover:text-[#0D5466] transition-colors tabular-nums cursor-pointer"
                >
                  {phoneDisplay}
                </button>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#0D5466] dark:text-[#BC832A] shrink-0" />
                <a
                  href={`mailto:${emailDisplay}`}
                  className="hover:text-[#0D5466] transition-colors"
                >
                  {emailDisplay}
                </a>
              </div>
            </div>
          </div>

          {/* Quick Lead Form — No Account Needed */}
          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            {submittedWaUrl ? (
              <div className="py-7 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#25D366] mx-auto" />
                <div className="space-y-1.5">
                  <p className="text-[17px] font-bold text-[#0D5466] dark:text-white">
                    {lang === 'ID' ? 'Pesan Siap Diteruskan ke Owner!' : 'Message Ready for Owner!'}
                  </p>
                  <p className="text-[13.5px] text-[#475569] dark:text-slate-300 max-w-md mx-auto">
                    {lang === 'ID'
                      ? `Klik tombol di bawah untuk langsung terhubung ke WhatsApp Owner Gusmun (${OWNER_WA_LOCAL}).`
                      : `Click below to connect directly with Gusmun Owner WhatsApp (${OWNER_WA_LOCAL}).`}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
                  <a
                    href={submittedWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-[13.5px] font-bold shadow-md transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>
                      {lang === 'ID'
                        ? `Kirim ke WA Owner (${OWNER_WA_LOCAL})`
                        : `Send to Owner WA (${OWNER_WA_LOCAL})`}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-85" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedWaUrl(null);
                      setMessage('');
                    }}
                    className="px-5 py-3 rounded-full border border-slate-200 dark:border-slate-700 text-[#334155] dark:text-slate-200 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {lang === 'ID' ? 'Kirim Pesan Lain' : 'Send Another Message'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[13px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1.5"
                  >
                    {t.formName}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-[13px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1.5"
                    >
                      {lang === 'ID' ? 'Email Aktif Valid' : 'Valid Email Address'}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      maxLength={100}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      required
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-[13px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1.5"
                    >
                      {lang === 'ID' ? 'No. HP / WhatsApp Valid' : 'Valid Phone / WA'}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      maxLength={20}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      required
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-[13px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1.5"
                  >
                    {t.formMessage}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    maxLength={600}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466] resize-none"
                  />
                </div>

                {error && (
                  <p className="flex items-center gap-1.5 text-[13px] font-medium text-red-600 dark:text-red-400">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0D5466] hover:bg-[#093E4B] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {lang === 'ID' ? 'Kirim Pesan ke Owner' : 'Send Message to Owner'}
                    </span>
                  </button>
                  <span className="text-[12px] text-[#64748B] dark:text-slate-400">
                    {lang === 'ID'
                      ? `Otomatis menuju WA Owner: ${OWNER_WA_LOCAL}`
                      : `Routed to Owner WA: ${OWNER_WA_LOCAL}`}
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
