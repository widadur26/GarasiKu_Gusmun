import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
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
  Trash2,
} from 'lucide-react';
import { COPY, Lang } from '../data/translations';
import { TestimonialRecord, deleteMyTestimonial } from '../firebase';

interface AboutSectionProps {
  lang: Lang;
  user: User | null;
  communityTestimonials: TestimonialRecord[];
  onOpenTestimonialModal: () => void;
  onTestimonialDeleted: (id: string) => void;
}

interface ContactSectionProps {
  lang: Lang;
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
  user,
  communityTestimonials,
  onOpenTestimonialModal,
  onTestimonialDeleted,
}: AboutSectionProps) {
  const t = COPY[lang].about;

  // Sliding testimonials carousel state
  const perSlide = useTestimonialsPerSlide();
  const [testiSlide, setTestiSlide] = useState(0);
  const [testiPaused, setTestiPaused] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  const handleDeleteReview = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteMyTestimonial(id);
      onTestimonialDeleted(id);
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      id="tentang"
      className="py-16 sm:py-20 bg-white dark:bg-[#0B1220] transition-colors"
    >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight text-[#1A2B4C] dark:text-white leading-tight text-balance">
              {t.heading}
            </h2>
            <p className="mt-3 text-[15px] sm:text-[16px] text-[#475569] dark:text-slate-300 leading-relaxed">
              {t.subheading}
            </p>
          </div>

          {/* 4-Column Quantitative Proof Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-14">
            {t.stats.map((stat, idx) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-[#F8FAFC] dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6"
              >
                <p
                  className={`text-[26px] sm:text-[32px] font-extrabold tracking-tight tabular-nums ${
                    idx % 2 === 0
                      ? 'text-[#0B4FFF] dark:text-[#4C82FF]'
                      : 'text-[#FF5500]'
                  }`}
                >
                  {stat.value}
                </p>
                <p className="mt-1.5 text-[13px] sm:text-[14px] font-medium text-[#475569] dark:text-slate-300">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Sliding Buyer Testimonials Carousel + Submit Testimonial CTA */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <h3 className="text-[22px] sm:text-[24px] font-extrabold text-[#1A2B4C] dark:text-white">
                  {t.testimonialsTitle}
                </h3>
                <p className="mt-1 text-[13.5px] text-[#64748B] dark:text-slate-400">
                  {lang === 'ID'
                    ? `${allTestimonials.length} ulasan pembeli — geser otomatis atau klik panah untuk membaca cerita lainnya.`
                    : `${allTestimonials.length} verified buyer stories — slides smoothly so it stays clean and readable.`}
                </p>
              </div>

              <div className="flex items-center gap-2.5 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={onOpenTestimonialModal}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FF5500] hover:bg-[#E04B00] text-white text-[13px] font-semibold shadow-sm transition-colors whitespace-nowrap cursor-pointer"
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
                  className="w-10 h-10 rounded-full bg-[#F8FAFC] dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 hover:border-[#0B4FFF] text-[#1A2B4C] dark:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setTestiSlide((prev) => (prev + 1) % totalTestiSlides)}
                  aria-label="Testimoni berikutnya"
                  className="w-10 h-10 rounded-full bg-[#F8FAFC] dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 hover:border-[#0B4FFF] text-[#1A2B4C] dark:text-white flex items-center justify-center transition-colors cursor-pointer"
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
                    {pair.map((item) => {
                      const canDelete = Boolean(
                        item.isCommunity && user && item.userId === user.uid,
                      );
                      return (
                        <blockquote
                          key={item.id}
                          className="rounded-2xl bg-[#F8FAFC] dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between"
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
                                        ? 'fill-[#FF5500] text-[#FF5500]'
                                        : 'text-slate-300 dark:text-slate-700'
                                    }`}
                                  />
                                ))}
                              </div>

                              {canDelete && (
                                <button
                                  type="button"
                                  disabled={deletingId === item.id}
                                  onClick={() => void handleDeleteReview(item.id)}
                                  aria-label="Hapus testimoni saya"
                                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-red-500 hover:text-red-600 cursor-pointer disabled:opacity-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>{lang === 'ID' ? 'Hapus' : 'Delete'}</span>
                                </button>
                              )}
                            </div>

                            <p className="text-[14.5px] sm:text-[15px] leading-relaxed text-[#334155] dark:text-slate-200">
                              “{item.quote}”
                            </p>
                          </div>

                          <footer className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-[14px] font-bold text-[#1A2B4C] dark:text-white">
                                {item.name}
                              </p>
                              <p className="text-[12px] text-[#64748B] dark:text-slate-400">
                                {item.role}
                              </p>
                            </div>
                            {item.isCommunity && (
                              <span className="text-[11px] font-semibold text-[#0B4FFF] dark:text-[#6091FF] whitespace-nowrap">
                                {lang === 'ID' ? 'Terverifikasi' : 'Verified'}
                              </span>
                            )}
                          </footer>
                        </blockquote>
                      );
                    })}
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
                          ? 'w-7 bg-[#0B4FFF]'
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

export function ContactSection({ lang, onOpenWhatsApp }: ContactSectionProps) {
  const t = COPY[lang].about;
  const u = COPY[lang].utility;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || phone.replace(/\D/g, '').length < 9) {
      setError(
        lang === 'ID'
          ? 'Mohon lengkapi nama dan nomor WhatsApp aktif Anda.'
          : 'Please enter your full name and a valid WhatsApp number.',
      );
      return;
    }
    setError('');
    setSubmitted(true);
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <section
      id="kontak"
      className="py-16 sm:py-20 bg-white dark:bg-[#0B1220] border-t border-slate-200/70 dark:border-slate-800/80 transition-colors"
    >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Showroom Info */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#1A2B4C] dark:text-white leading-tight text-balance">
                  {t.contactTitle}
                </h2>
                <p className="mt-3 text-[15px] text-[#475569] dark:text-slate-300 leading-relaxed">
                  {t.contactDesc}
                </p>
              </div>

              <div className="space-y-4 text-[14px] text-[#334155] dark:text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#FF5500] shrink-0 mt-0.5" />
                  <span>{t.address}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#0B4FFF] dark:text-[#4C82FF] shrink-0 mt-0.5" />
                  <span>{t.openHours}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-[#0B4FFF] dark:text-[#4C82FF] shrink-0" />
                  <button
                    type="button"
                    onClick={() => onOpenWhatsApp()}
                    className="font-semibold text-[#1A2B4C] dark:text-white hover:text-[#0B4FFF] transition-colors tabular-nums cursor-pointer"
                  >
                    {u.phone}
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-[#0B4FFF] dark:text-[#4C82FF] shrink-0" />
                  <a
                    href={`mailto:${u.email}`}
                    className="hover:text-[#0B4FFF] transition-colors"
                  >
                    {u.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Quick Lead Form */}
            <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#131F36] border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
              {submitted ? (
                <div className="py-8 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-[#25D366] mx-auto" />
                  <p className="text-[16px] font-bold text-[#1A2B4C] dark:text-white">
                    {t.formSuccess}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 px-5 py-2 rounded-full bg-[#0B4FFF] text-white text-sm font-semibold hover:bg-[#083ED4] transition-colors cursor-pointer"
                  >
                    {lang === 'ID' ? 'Kirim Pesan Lain' : 'Send Another Message'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-[13px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1.5"
                      >
                        {t.formName}
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-[13px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1.5"
                      >
                        {t.formPhone}
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0812xxxxxxxx"
                        required
                        className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-[13px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1.5"
                    >
                      {t.formMessage}
                    </label>
                    <textarea
                      id="contact-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF] resize-none"
                    />
                  </div>

                  {error && (
                    <p className="text-[13px] font-medium text-red-600 dark:text-red-400">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{t.formSubmit}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
    </section>
  );
}
