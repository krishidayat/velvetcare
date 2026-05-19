const express = require('express')
const path = require('path')
const session = require('express-session')
const fs = require('fs')

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(session({
  secret: 'velvetcare-secret-key-2026',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}))

app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

const pwaFiles = ['manifest.json', 'sw.js', 'favicon.ico']
pwaFiles.forEach(f => {
  app.get('/' + f, (req, res) => res.sendFile(path.join(__dirname, f)))
})
app.use('/icons', express.static(path.join(__dirname, 'icons')))

app.use('/api/auth', require('./api/auth'))
app.use('/api/services', require('./api/services'))
app.use('/api/doctors', require('./api/doctors'))
app.use('/api/testimonials', require('./api/testimonials'))
app.use('/api/hours', require('./api/hours'))
app.use('/api/blog', require('./api/blog'))

app.get('/api/site', (req, res) => {
  const db = require('./db')
  res.json({
    services: db.getTable('services'),
    doctors: db.getTable('doctors'),
    testimonials: db.getTable('testimonials'),
    hours: db.getTable('hours'),
    blogs: db.getTable('blogs').filter(b => b.published).sort((a, b) => new Date(b.date) - new Date(a.date)),
    settings: db.getSettings()
  })
})

app.get('/admin/*', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'index.html'))
})

app.get('/admin', (req, res) => {
  res.redirect('/admin/')
})

app.get('/', (req, res) => {
  const db = require('./db')
  const data = db.load()

  const s = data.settings || {}

  let hoursRows = (data.hours || []).map(h => `
    <div class="hours-item">
      <span>${h.day}</span>
      <span>${h.open} - ${h.close}</span>
    </div>
  `).join('')

  let serviceCards = (data.services || []).map(svc => `
    <div class="col-md-4">
      <div class="service-item">
        <div class="service-icon"><i class="bi bi-${svc.icon}"></i></div>
        <h4>${svc.title}</h4>
        <p>${svc.description}</p>
      </div>
    </div>
  `).join('')

  let doctorCards = (data.doctors || []).map(d => `
    <div class="col-md-3">
      <div class="vet-card">
        <div class="vet-avatar"><i class="bi bi-person"></i></div>
        <h5>${d.name}</h5>
        <p>${d.title}</p>
      </div>
    </div>
  `).join('')

  let testimonialCards = (data.testimonials || []).map(t => {
    let stars = ''
    for (let i = 0; i < (t.rating || 5); i++) stars += '<i class="bi bi-star-fill"></i>'
    return `
    <div class="col-md-4">
      <div class="testimonial-card">
        <div class="stars">${stars}</div>
        <p>"${t.text}"</p>
        <p class="mb-0"><strong>${t.name}</strong></p>
      </div>
    </div>`
  }).join('')

  let blogCards = (data.blogs || []).filter(b => b.published).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3).map(b => `
    <div class="col-md-4">
      <div class="blog-card">
        <img src="${b.image || 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600'}" alt="${b.title}" class="blog-card-img">
        <div class="blog-card-body">
          <div class="blog-date"><i class="bi bi-calendar3"></i> ${b.date}</div>
          <h4>${b.title}</h4>
          <p>${b.excerpt ? b.excerpt.substring(0, 100) + '...' : ''}</p>
          <a href="/blog/${b.slug}" class="btn btn-sm btn-outline-primary" style="border-color:#6B21A8;color:#6B21A8;border-radius:50px">Baca <i class="bi bi-arrow-right"></i></a>
        </div>
      </div>
    </div>
  `).join('')

  const wa = s.wa_number || '628123456789'
  const waLink = `https://wa.me/${wa}`

  res.send(`<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${s.clinic_name || 'Velvet Care'} - ${s.tagline || 'Klinik Hewan Terpercaya di Cibubur Raya'}</title>
    <meta name="description" content="${s.tagline || 'Velvet Care - Klinik Hewan Terpercaya di Cibubur Raya'}">
    <meta property="og:title" content="${s.clinic_name || 'Velvet Care'} - Klinik Hewan Terpercaya">
    <meta property="og:description" content="${s.tagline || 'Perawatan optimal untuk hewan kesayangan Anda'}">
    <link rel="manifest" href="/manifest.json">
    <link rel="icon" href="/favicon.ico" type="image/x-icon">
    <link rel="apple-touch-icon" href="/icons/icon-192.png">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
    <meta name="theme-color" content="#6B21A8">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css">
    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
    <style>
        :root { --primary: #6B21A8; --primary-light: #9333EA; --primary-dark: #4C1D95; --accent: #F59E0B; --dark: #1a1a1a; --light: #f8f9fa; }
        body { font-family: 'Nunito', sans-serif; }
        .top-bar { background: var(--primary-dark); color: white; padding: 8px 0; font-size: 0.9rem; }
        .top-bar a { color: white; text-decoration: none; margin-right: 20px; }
        .top-bar a:hover { color: var(--accent); }
        .navbar { background: white !important; box-shadow: 0 2px 20px rgba(0,0,0,0.08); padding: 15px 0; }
        .navbar-brand { font-weight: 800; font-size: 1.8rem; color: var(--primary) !important; }
        .nav-link { font-weight: 600; color: var(--dark) !important; padding: 8px 16px !important; transition: all 0.3s; }
        .nav-link:hover { color: var(--primary) !important; }
        .btn-appointment { background: var(--primary); color: white; font-weight: 700; padding: 10px 25px; border-radius: 50px; border: none; }
        .btn-appointment:hover { background: var(--primary-dark); color: white; }
        .hero { background: linear-gradient(135deg, rgba(107,33,168,0.9), rgba(147,51,234,0.8)), url('https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=1920') center/cover; color: white; padding: 120px 0; }
        .hero h1 { font-weight: 800; font-size: 3rem; }
        .hero h2 { font-weight: 600; font-size: 1.5rem; opacity: 0.9; }
        .btn-hero { background: var(--accent); color: var(--dark); font-weight: 700; padding: 15px 40px; border-radius: 50px; border: none; transition: all 0.3s; }
        .btn-hero:hover { background: #FFC107; transform: translateY(-3px); color: var(--dark); }
        .btn-outline-hero { background: transparent; color: white; font-weight: 700; padding: 15px 40px; border-radius: 50px; border: 2px solid white; }
        .btn-outline-hero:hover { background: white; color: var(--primary); }
        .section-title { font-weight: 800; color: var(--primary); margin-bottom: 10px; }
        .section-subtitle { color: #666; margin-bottom: 50px; }
        .service-item { text-align: center; padding: 40px 20px; border-radius: 20px; background: white; box-shadow: 0 5px 20px rgba(0,0,0,0.08); transition: all 0.3s; height: 100%; }
        .service-item:hover { transform: translateY(-10px); box-shadow: 0 15px 40px rgba(0,0,0,0.15); }
        .service-icon { width: 80px; height: 80px; background: linear-gradient(135deg, var(--primary), var(--primary-light)); border-radius: 20px; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; }
        .service-icon i { font-size: 32px; color: white; }
        .service-item h4 { font-weight: 700; margin-bottom: 10px; }
        .service-item p { color: #666; font-size: 0.95rem; }
        .about-section { background: #f8f9fa; padding: 80px 0; }
        .about-content h2 { font-weight: 800; color: var(--primary); margin-bottom: 20px; }
        .about-content p { color: #555; line-height: 1.8; }
        .about-image { border-radius: 20px; overflow: hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.15); }
        .why-item { text-align: center; padding: 30px; }
        .why-icon { width: 80px; height: 80px; background: var(--primary); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; }
        .why-icon i { font-size: 32px; color: white; }
        .why-item h4 { font-weight: 700; color: var(--primary); }
        .vet-card { text-align: center; padding: 30px; background: white; border-radius: 20px; box-shadow: 0 5px 20px rgba(0,0,0,0.08); }
        .vet-avatar { width: 120px; height: 120px; background: linear-gradient(135deg, var(--primary), var(--primary-light)); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; }
        .vet-avatar i { font-size: 48px; color: white; }
        .vet-card h5 { font-weight: 700; color: var(--primary); }
        .vet-card p { color: #666; font-size: 0.9rem; }
        .hours-section { background: var(--primary); color: white; padding: 60px 0; }
        .hours-section h2 { font-weight: 800; margin-bottom: 30px; }
        .hours-item { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.2); }
        .hours-item:last-child { border-bottom: none; }
        .location-section { padding: 80px 0; }
        .location-card { background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 30px rgba(0,0,0,0.1); }
        .contact-item { display: flex; align-items: center; margin-bottom: 20px; }
        .contact-item i { width: 50px; height: 50px; background: var(--primary); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 20px; margin-right: 15px; }
        .map-container { border-radius: 20px; overflow: hidden; height: 100%; min-height: 400px; }
        .testimonial-section { background: #f8f9fa; padding: 80px 0; }
        .testimonial-card { background: white; border-radius: 20px; padding: 30px; box-shadow: 0 5px 20px rgba(0,0,0,0.08); margin-bottom: 20px; }
        .testimonial-card p { font-style: italic; color: #555; }
        .stars { color: var(--accent); margin-bottom: 15px; }
        .cta-section { background: linear-gradient(135deg, var(--primary), var(--primary-light)); padding: 80px 0; color: white; }
        .cta-section h2 { font-weight: 800; }
        .footer { background: var(--dark); color: white; padding: 60px 0 30px; }
        .footer h5 { color: var(--accent); font-weight: 700; margin-bottom: 20px; }
        .footer a { color: rgba(255,255,255,0.8); text-decoration: none; transition: color 0.3s; display: block; margin-bottom: 10px; }
        .footer a:hover { color: var(--accent); }
        .social-links a { display: inline-flex; width: 45px; height: 45px; background: rgba(255,255,255,0.1); border-radius: 50%; align-items: center; justify-content: center; margin-right: 10px; transition: all 0.3s; }
        .social-links a:hover { background: var(--accent); color: var(--dark); }
        .whatsapp-float { position: fixed; bottom: 30px; right: 30px; background: #25D366; color: white; width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 30px; z-index: 1000; transition: all 0.3s; text-decoration: none; }
        .whatsapp-float:hover { transform: scale(1.1); }
        .blog-card { background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 5px 20px rgba(0,0,0,0.08); transition: all 0.3s; height: 100%; }
        .blog-card:hover { transform: translateY(-10px); box-shadow: 0 15px 40px rgba(0,0,0,0.15); }
        .blog-card-img { width: 100%; height: 200px; object-fit: cover; }
        .blog-card-body { padding: 24px; }
        .blog-date { font-size: 0.85rem; color: #999; margin-bottom: 10px; }
        .blog-card-body h4 { font-weight: 700; margin-bottom: 10px; color: var(--primary); font-size: 1.2rem; }
        .blog-card-body p { color: #666; font-size: 0.9rem; }
    </style>
</head>
<body>
    <div class="top-bar">
        <div class="container">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <a href="tel:${s.phone || '+62 812 3456 789'}"><i class="bi bi-telephone me-2"></i>${s.phone || '+62 812 3456 789'}</a>
                    <a href="mailto:${s.email || 'info@velvetcare.web.id'}"><i class="bi bi-envelope me-2"></i>${s.email || 'info@velvetcare.web.id'}</a>
                    <a href="#"><i class="bi bi-geo-alt me-2"></i>${(s.address || 'Jl. Cibubur Raya, Jakarta Timur').split(',')[0]}</a>
                </div>
                <div class="social-links mb-0">
                    <a href="${s.instagram || '#'}" class="text-white"><i class="bi bi-instagram"></i></a>
                    <a href="${s.facebook || '#'}" class="text-white"><i class="bi bi-facebook"></i></a>
                    <a href="${s.tiktok || '#'}" class="text-white"><i class="bi bi-tiktok"></i></a>
                    <a href="${waLink}" class="text-white"><i class="bi bi-whatsapp"></i></a>
                </div>
            </div>
        </div>
    </div>

    <nav class="navbar navbar-expand-lg navbar-light bg-white sticky-top">
        <div class="container">
            <a class="navbar-brand" href="#"><i class="bi bi-heart-pulse"></i> ${s.clinic_name || 'Velvet Care'}</a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="navbarNav">
                <ul class="navbar-nav ms-auto">
                    <li class="nav-item"><a class="nav-link" href="#beranda">Beranda</a></li>
                    <li class="nav-item"><a class="nav-link" href="#tentang">Tentang</a></li>
                    <li class="nav-item"><a class="nav-link" href="#layanan">Layanan</a></li>
                    <li class="nav-item"><a class="nav-link" href="/blog">Blog</a></li>
                    <li class="nav-item"><a class="nav-link" href="#dokter">Tim Dokter</a></li>
                    <li class="nav-item"><a class="nav-link" href="#lokasi">Lokasi</a></li>
                    <li class="nav-item"><a class="nav-link" href="#kontak">Kontak</a></li>
                </ul>
                <a href="${waLink}" class="btn btn-appointment ms-3"><i class="bi bi-calendar-check me-2"></i>Booking</a>
            </div>
        </div>
    </nav>

    <section id="beranda" class="hero">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-lg-8">
                    <h1 class="mb-4">${s.hero_title || 'Tempat yang Tepat untuk Hewan Kesayangan Anda'}</h1>
                    <h2 class="mb-4">${s.hero_subtitle || 'Velvet Care hadir sebagai rumah hangat dan ramah dengan pintu terbuka untuk hewan peliharaan Anda.'}</h2>
                    <div class="d-flex gap-3">
                        <a href="${waLink}" class="btn btn-hero"><i class="bi bi-whatsapp me-2"></i>Buat Janji</a>
                        <a href="#layanan" class="btn btn-outline-hero">Lihat Layanan</a>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <section id="layanan" class="py-5">
        <div class="container">
            <div class="text-center mb-5">
                <h2 class="section-title">Layanan Kami</h2>
                <p class="section-subtitle">Layanan kesehatan hewan lengkap dengan fasilitas modern</p>
            </div>
            <div class="row g-4">
                ${serviceCards}
            </div>
        </div>
    </section>

    <section id="tentang" class="about-section">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-lg-6">
                    <div class="about-image">
                        <img src="https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=600" alt="Klinik Hewan" class="img-fluid">
                    </div>
                </div>
                <div class="col-lg-6">
                    <div class="about-content">
                        <h2>${s.about_title || 'Tentang Velvet Care'}</h2>
                        <p>${s.about_text || ''}</p>
                        <p>${s.about_text2 || ''}</p>
                        <a href="#layanan" class="btn btn-appointment"><i class="bi bi-arrow-right me-2"></i>Lihat Semua Layanan</a>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <section class="py-5">
        <div class="container">
            <div class="text-center mb-5"><h2 class="section-title">Mengapa Velvet Care?</h2></div>
            <div class="row">
                <div class="col-md-4"><div class="why-item"><div class="why-icon"><i class="bi bi-award"></i></div><h4>Berpengalaman</h4><p>Lebih dari 5 tahun pengalaman dalam perawatan hewan peliharaan</p></div></div>
                <div class="col-md-4"><div class="why-item"><div class="why-icon"><i class="bi bi-shield-check"></i></div><h4>Terpercaya</h4><p>Dipercaya oleh ribuan pelanggan dari berbagai wilayah</p></div></div>
                <div class="col-md-4"><div class="why-item"><div class="why-icon"><i class="bi bi-building"></i></div><h4>Fasilitas Lengkap</h4><p>Modern dan peralatan medis yang lengkap untuk perawatan optimal</p></div></div>
            </div>
        </div>
    </section>

    <section id="dokter" class="py-5 bg-light">
        <div class="container">
            <div class="text-center mb-5">
                <h2 class="section-title">Tim Dokter Kami</h2>
                <p class="section-subtitle">Profesional dan Berdedikasi</p>
            </div>
            <div class="row g-4 justify-content-center">
                ${doctorCards}
            </div>
        </div>
    </section>

    <section class="testimonial-section">
        <div class="container">
            <div class="text-center mb-5"><h2 class="section-title">Apa Kata Klien</h2></div>
            <div class="row g-4">${testimonialCards}</div>
        </div>
    </section>

    ${blogCards ? `
    <section class="py-5">
        <div class="container">
            <div class="text-center mb-5">
                <h2 class="section-title">Blog & Artikel</h2>
                <p class="section-subtitle">Tips dan informasi seputar kesehatan hewan peliharaan</p>
            </div>
            <div class="row g-4">${blogCards}</div>
            <div class="text-center mt-4">
                <a href="/blog" class="btn btn-outline-primary" style="border-color:#6B21A8;color:#6B21A8;border-radius:50px;padding:12px 35px;font-weight:700">
                    <i class="bi bi-eye"></i> Lihat Semua Artikel
                </a>
            </div>
        </div>
    </section>
    ` : ''}

    <section class="hours-section">
        <div class="container">
            <div class="row">
                <div class="col-lg-6">
                    <h2>Jam Buka Klinik</h2>
                    ${hoursRows}
                    <div class="hours-item">
                        <span>Layanan Darurat</span>
                        <span>${s.emergency_open || '24 Jam'}</span>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <section id="lokasi" class="location-section">
        <div class="container">
            <div class="row g-4">
                <div class="col-lg-5">
                    <div class="location-card">
                        <h2 class="section-title mb-4">Lokasi Kami</h2>
                        <div class="contact-item"><i class="bi bi-geo-alt"></i><div><strong>Alamat</strong><p class="mb-0">${s.address || 'Jl. Cibubur Raya, Jakarta Timur'}</p></div></div>
                        <div class="contact-item"><i class="bi bi-telephone"></i><div><strong>Telepon</strong><p class="mb-0">${s.phone || '+62 812 3456 789'}</p></div></div>
                        <div class="contact-item"><i class="bi bi-whatsapp"></i><div><strong>WhatsApp</strong><p class="mb-0">${s.phone || '+62 812 3456 789'}</p></div></div>
                        <div class="contact-item"><i class="bi bi-envelope"></i><div><strong>Email</strong><p class="mb-0">${s.email || 'info@velvetcare.web.id'}</p></div></div>
                        <a href="${waLink}" class="btn btn-appointment w-100 mt-3"><i class="bi bi-calendar-check me-2"></i>Buat Janji Sekarang</a>
                    </div>
                </div>
                <div class="col-lg-7">
                    <div class="map-container">
                        <iframe src="${s.map_src || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3965.2!2d106.9!3d-6.4'}" width="100%" height="100%" style="border:0;" allowfullscreen="" loading="lazy"></iframe>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <section class="cta-section text-center">
        <div class="container">
            <h2 class="mb-3">Siap Membawa Hewan Peliharaan Anda?</h2>
            <p class="mb-4">Hubungi kami sekarang untuk konsultasi atau membuat janji temu</p>
            <a href="${waLink}" class="btn btn-hero"><i class="bi bi-whatsapp me-2"></i>Hubungi Kami</a>
        </div>
    </section>

    <footer id="kontak" class="footer">
        <div class="container">
            <div class="row g-4">
                <div class="col-lg-4">
                    <h5><i class="bi bi-heart-pulse me-2"></i>${s.clinic_name || 'Velvet Care'}</h5>
                    <p class="mb-0">Klinik hewan terpercaya di Cibubur Raya dengan pelayanan profesional dan fasilitas lengkap.</p>
                </div>
                <div class="col-lg-2">
                    <h5>Tentang</h5>
                    <a href="#tentang">Tentang Kami</a>
                    <a href="#dokter">Tim Dokter</a>
                    <a href="#">Karir</a>
                </div>
                <div class="col-lg-2">
                    <h5>Layanan</h5>
                    <a href="#layanan">Konsultasi</a>
                    <a href="#layanan">Rawat Inap</a>
                    <a href="#layanan">Grooming</a>
                    <a href="#layanan">Vaksinasi</a>
                </div>
                <div class="col-lg-2">
                    <h5>Blog</h5>
                    <a href="/blog">Artikel Terbaru</a>
                    <a href="/blog/tips-merawat-kucing-pemula">Tips Kucing</a>
                    <a href="/blog/pentingnya-vaksinasi-anjing">Vaksinasi Anjing</a>
                </div>
                <div class="col-lg-4">
                    <h5>Kontak Kami</h5>
                    <p class="mb-2"><i class="bi bi-geo-alt me-2"></i>${s.address || 'Jl. Cibubur Raya, Jakarta Timur'}</p>
                    <p class="mb-2"><i class="bi bi-whatsapp me-2"></i>${s.phone || '+62 812 3456 789'}</p>
                    <p class="mb-2"><i class="bi bi-envelope me-2"></i>${s.email || 'info@velvetcare.web.id'}</p>
                </div>
            </div>
            <hr class="my-4">
            <p class="text-center mb-0">&copy; ${new Date().getFullYear()} ${s.clinic_name || 'Velvet Care'}. All rights reserved.</p>
        </div>
    </footer>

    <a href="${waLink}" class="whatsapp-float" target="_blank"><i class="bi bi-whatsapp"></i></a>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.register('/sw.js').catch(() => {});
        }
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                document.querySelector(this.getAttribute('href')).scrollIntoView({ behavior: 'smooth' });
            });
        });
    </script>
</body>
</html>`)
})

app.get('/blog', (req, res) => {
  const db = require('./db')
  const data = db.load()
  const s = data.settings || {}
  const blogs = (data.blogs || []).filter(b => b.published).sort((a, b) => new Date(b.date) - new Date(a.date))
  const waLink = `https://wa.me/${s.wa_number || '628123456789'}`

  const blogCards = blogs.map(b => `
    <div class="col-md-4">
      <div class="blog-card">
        <img src="${b.image || 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600'}" alt="${b.title}" class="blog-card-img">
        <div class="blog-card-body">
          <div class="blog-date"><i class="bi bi-calendar3"></i> ${b.date}</div>
          <h4>${b.title}</h4>
          <p>${b.excerpt || ''}</p>
          <div class="blog-tags">
            ${(b.tags || []).map(t => `<span class="blog-tag">${t}</span>`).join('')}
          </div>
          <a href="/blog/${b.slug}" class="btn btn-sm btn-outline-primary mt-2" style="border-color:#6B21A8;color:#6B21A8;border-radius:50px">Baca Selengkapnya <i class="bi bi-arrow-right"></i></a>
        </div>
      </div>
    </div>
  `).join('')

  res.send(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Blog - ${s.clinic_name || 'Velvet Care'}</title>
  <meta name="description" content="Blog dan artikel seputar kesehatan hewan peliharaan dari ${s.clinic_name || 'Velvet Care'}">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css">
  <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root { --primary: #6B21A8; --primary-light: #9333EA; --primary-dark: #4C1D95; --accent: #F59E0B; --dark: #1a1a1a; }
    body { font-family: 'Nunito', sans-serif; background: #f8f9fa; }
    .top-bar { background: var(--primary-dark); color: white; padding: 8px 0; font-size: 0.9rem; }
    .top-bar a { color: white; text-decoration: none; margin-right: 20px; }
    .top-bar a:hover { color: var(--accent); }
    .navbar { background: white !important; box-shadow: 0 2px 20px rgba(0,0,0,0.08); padding: 15px 0; }
    .navbar-brand { font-weight: 800; font-size: 1.8rem; color: var(--primary) !important; }
    .nav-link { font-weight: 600; color: var(--dark) !important; padding: 8px 16px !important; }
    .nav-link:hover, .nav-link.active { color: var(--primary) !important; }
    .btn-appointment { background: var(--primary); color: white; font-weight: 700; padding: 10px 25px; border-radius: 50px; border: none; }
    .btn-appointment:hover { background: var(--primary-dark); color: white; }
    .page-header { background: linear-gradient(135deg, rgba(107,33,168,0.9), rgba(147,51,234,0.8)), url('https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=1920') center/cover; color: white; padding: 80px 0; text-align: center; }
    .page-header h1 { font-weight: 800; font-size: 2.5rem; }
    .blog-card { background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 5px 20px rgba(0,0,0,0.08); transition: all 0.3s; height: 100%; }
    .blog-card:hover { transform: translateY(-5px); box-shadow: 0 15px 40px rgba(0,0,0,0.15); }
    .blog-card-img { width: 100%; height: 200px; object-fit: cover; }
    .blog-card-body { padding: 24px; }
    .blog-date { font-size: 0.85rem; color: #999; margin-bottom: 10px; }
    .blog-card-body h4 { font-weight: 700; margin-bottom: 10px; color: var(--primary); }
    .blog-card-body p { color: #666; font-size: 0.95rem; }
    .blog-tag { display: inline-block; background: #f0e6ff; color: var(--primary); padding: 2px 10px; border-radius: 20px; font-size: 0.8rem; margin-right: 5px; }
    .footer { background: var(--dark); color: white; padding: 60px 0 30px; }
    .footer h5 { color: var(--accent); font-weight: 700; margin-bottom: 20px; }
    .footer a { color: rgba(255,255,255,0.8); text-decoration: none; display: block; margin-bottom: 10px; }
    .footer a:hover { color: var(--accent); }
    .whatsapp-float { position: fixed; bottom: 30px; right: 30px; background: #25D366; color: white; width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 30px; z-index: 1000; text-decoration: none; }
    .whatsapp-float:hover { transform: scale(1.1); }
  </style>
</head>
<body>
  <div class="top-bar"><div class="container"><div class="d-flex justify-content-between align-items-center">
    <div><a href="tel:${s.phone}"><i class="bi bi-telephone me-2"></i>${s.phone}</a></div>
    <div class="social-links"><a href="${s.instagram || '#'}" class="text-white me-2"><i class="bi bi-instagram"></i></a><a href="${s.facebook || '#'}" class="text-white me-2"><i class="bi bi-facebook"></i></a><a href="${s.tiktok || '#'}" class="text-white me-2"><i class="bi bi-tiktok"></i></a><a href="${waLink}" class="text-white"><i class="bi bi-whatsapp"></i></a></div>
  </div></div></div>
  <nav class="navbar navbar-expand-lg navbar-light bg-white sticky-top"><div class="container">
    <a class="navbar-brand" href="/"><i class="bi bi-heart-pulse"></i> ${s.clinic_name || 'Velvet Care'}</a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav"><span class="navbar-toggler-icon"></span></button>
    <div class="collapse navbar-collapse" id="navbarNav">
      <ul class="navbar-nav ms-auto">
        <li class="nav-item"><a class="nav-link" href="/">Beranda</a></li>
        <li class="nav-item"><a class="nav-link active" href="/blog">Blog</a></li>
        <li class="nav-item"><a class="nav-link" href="/#tentang">Tentang</a></li>
        <li class="nav-item"><a class="nav-link" href="/#layanan">Layanan</a></li>
        <li class="nav-item"><a class="nav-link" href="/#lokasi">Lokasi</a></li>
        <li class="nav-item"><a class="nav-link" href="/#kontak">Kontak</a></li>
      </ul>
      <a href="${waLink}" class="btn btn-appointment ms-3"><i class="bi bi-calendar-check me-2"></i>Booking</a>
    </div>
  </div></nav>
  <section class="page-header"><div class="container"><h1><i class="bi bi-pencil-square"></i> Blog Velvet Care</h1><p class="mb-0">Tips, panduan, dan informasi seputar kesehatan hewan peliharaan</p></div></section>
  <section class="py-5"><div class="container">
    ${blogs.length ? `<div class="row g-4">${blogCards}</div>` : '<div class="text-center py-5"><i class="bi bi-journal-text" style="font-size:3rem;color:#ccc"></i><p class="mt-3 text-muted">Belum ada artikel blog.</p></div>'}
  </div></section>
  <footer class="footer"><div class="container">
    <div class="row g-4">
      <div class="col-lg-4"><h5><i class="bi bi-heart-pulse me-2"></i>${s.clinic_name || 'Velvet Care'}</h5><p class="mb-0">Klinik hewan terpercaya di Cibubur Raya.</p></div>
      <div class="col-lg-2"><h5>Tentang</h5><a href="/#tentang">Tentang Kami</a><a href="/#dokter">Tim Dokter</a></div>
      <div class="col-lg-2"><h5>Layanan</h5><a href="/#layanan">Konsultasi</a><a href="/#layanan">Grooming</a><a href="/#layanan">Vaksinasi</a></div>
      <div class="col-lg-2"><h5>Blog</h5><a href="/blog">Artikel Terbaru</a></div>
      <div class="col-lg-2"><h5>Kontak</h5><p class="mb-2"><i class="bi bi-whatsapp me-2"></i>${s.phone}</p><p class="mb-0"><i class="bi bi-envelope me-2"></i>${s.email}</p></div>
    </div>
    <hr class="my-4"><p class="text-center mb-0">&copy; ${new Date().getFullYear()} ${s.clinic_name || 'Velvet Care'}</p>
  </div></footer>
  <a href="${waLink}" class="whatsapp-float" target="_blank"><i class="bi bi-whatsapp"></i></a>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>`)
})

app.get('/blog/:slug', (req, res) => {
  const db = require('./db')
  const data = db.load()
  const s = data.settings || {}
  const blog = (data.blogs || []).find(b => b.slug === req.params.slug && b.published)
  const waLink = `https://wa.me/${s.wa_number || '628123456789'}`

  if (!blog) {
    return res.status(404).send(`<html><body style="font-family:sans-serif;text-align:center;padding:100px"><h1>404</h1><p>Artikel tidak ditemukan</p><a href="/blog" style="color:#6B21A8">Kembali ke Blog</a></body></html>`)
  }

  const recent = (data.blogs || []).filter(b => b.published && b.id !== blog.id).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3)

  res.send(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${blog.title} - ${s.clinic_name || 'Velvet Care'}</title>
  <meta name="description" content="${blog.excerpt || ''}">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css">
  <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root { --primary: #6B21A8; --primary-light: #9333EA; --primary-dark: #4C1D95; --accent: #F59E0B; --dark: #1a1a1a; }
    body { font-family: 'Nunito', sans-serif; background: #f8f9fa; }
    .top-bar { background: var(--primary-dark); color: white; padding: 8px 0; font-size: 0.9rem; }
    .top-bar a { color: white; text-decoration: none; margin-right: 20px; }
    .top-bar a:hover { color: var(--accent); }
    .navbar { background: white !important; box-shadow: 0 2px 20px rgba(0,0,0,0.08); padding: 15px 0; }
    .navbar-brand { font-weight: 800; font-size: 1.8rem; color: var(--primary) !important; }
    .nav-link { font-weight: 600; color: var(--dark) !important; padding: 8px 16px !important; }
    .nav-link:hover, .nav-link.active { color: var(--primary) !important; }
    .btn-appointment { background: var(--primary); color: white; font-weight: 700; padding: 10px 25px; border-radius: 50px; border: none; }
    .btn-appointment:hover { background: var(--primary-dark); color: white; }
    .article-header { background: linear-gradient(135deg, rgba(107,33,168,0.85), rgba(147,51,234,0.75)), url('${blog.image || 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=1920'}') center/cover; color: white; padding: 100px 0; }
    .article-header h1 { font-weight: 800; font-size: 2.2rem; }
    .article-content { background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.08); margin-top: -60px; }
    .article-content h5 { color: var(--primary); font-weight: 700; margin-top: 20px; }
    .article-content p { line-height: 1.8; color: #444; }
    .article-content ul { color: #444; }
    .blog-tag { display: inline-block; background: #f0e6ff; color: var(--primary); padding: 4px 14px; border-radius: 20px; font-size: 0.85rem; margin-right: 5px; }
    .recent-card { background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 3px 12px rgba(0,0,0,0.06); transition: all 0.3s; height: 100%; }
    .recent-card:hover { transform: translateY(-3px); box-shadow: 0 8px 25px rgba(0,0,0,0.12); }
    .recent-card img { width: 100%; height: 150px; object-fit: cover; }
    .recent-card-body { padding: 16px; }
    .recent-card-body h6 { font-weight: 700; }
    .recent-card-body p { color: #666; font-size: 0.85rem; }
    .footer { background: var(--dark); color: white; padding: 60px 0 30px; }
    .footer h5 { color: var(--accent); font-weight: 700; }
    .footer a { color: rgba(255,255,255,0.8); text-decoration: none; display: block; margin-bottom: 10px; }
    .footer a:hover { color: var(--accent); }
    .whatsapp-float { position: fixed; bottom: 30px; right: 30px; background: #25D366; color: white; width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 30px; z-index: 1000; text-decoration: none; }
    .whatsapp-float:hover { transform: scale(1.1); }
  </style>
</head>
<body>
  <div class="top-bar"><div class="container"><div class="d-flex justify-content-between align-items-center">
    <div><a href="tel:${s.phone}"><i class="bi bi-telephone me-2"></i>${s.phone}</a></div>
    <div class="social-links"><a href="${s.instagram || '#'}" class="text-white me-2"><i class="bi bi-instagram"></i></a><a href="${s.facebook || '#'}" class="text-white me-2"><i class="bi bi-facebook"></i></a><a href="${s.tiktok || '#'}" class="text-white me-2"><i class="bi bi-tiktok"></i></a><a href="${waLink}" class="text-white"><i class="bi bi-whatsapp"></i></a></div>
  </div></div></div>
  <nav class="navbar navbar-expand-lg navbar-light bg-white sticky-top"><div class="container">
    <a class="navbar-brand" href="/"><i class="bi bi-heart-pulse"></i> ${s.clinic_name || 'Velvet Care'}</a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav"><span class="navbar-toggler-icon"></span></button>
    <div class="collapse navbar-collapse" id="navbarNav">
      <ul class="navbar-nav ms-auto">
        <li class="nav-item"><a class="nav-link" href="/">Beranda</a></li>
        <li class="nav-item"><a class="nav-link active" href="/blog">Blog</a></li>
        <li class="nav-item"><a class="nav-link" href="/#tentang">Tentang</a></li>
        <li class="nav-item"><a class="nav-link" href="/#layanan">Layanan</a></li>
        <li class="nav-item"><a class="nav-link" href="/#lokasi">Lokasi</a></li>
        <li class="nav-item"><a class="nav-link" href="/#kontak">Kontak</a></li>
      </ul>
      <a href="${waLink}" class="btn btn-appointment ms-3"><i class="bi bi-calendar-check me-2"></i>Booking</a>
    </div>
  </div></nav>
  <section class="article-header"><div class="container"><div class="row justify-content-center"><div class="col-lg-8">
    <div class="mb-2">${(blog.tags || []).map(t => `<span class="blog-tag" style="background:rgba(255,255,255,0.2);color:white">${t}</span>`).join(' ')}</div>
    <h1>${blog.title}</h1>
    <p class="mb-0"><i class="bi bi-person"></i> ${blog.author || 'Admin'} &nbsp; <i class="bi bi-calendar3"></i> ${blog.date}</p>
  </div></div></div></section>
  <section class="py-5"><div class="container"><div class="row justify-content-center"><div class="col-lg-8">
    <div class="article-content">${blog.content || ''}</div>
    <div class="mt-4 text-center"><a href="/blog" class="btn btn-outline-primary" style="border-color:#6B21A8;color:#6B21A8;border-radius:50px;padding:10px 30px"><i class="bi bi-arrow-left"></i> Kembali ke Blog</a></div>
  </div></div></div></section>
  ${recent.length ? `<section class="pb-5"><div class="container"><h3 class="section-title text-center mb-4" style="color:var(--primary);font-weight:800">Artikel Lainnya</h3><div class="row g-3">${recent.map(b => `
    <div class="col-md-4"><a href="/blog/${b.slug}" style="text-decoration:none;color:inherit"><div class="recent-card"><img src="${b.image || 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600'}" alt="${b.title}"><div class="recent-card-body"><h6>${b.title}</h6><p>${(b.excerpt || '').substring(0, 80)}...</p></div></div></a></div>
  `).join('')}</div></div></section>` : ''}
  <footer class="footer"><div class="container">
    <div class="row g-4">
      <div class="col-lg-4"><h5><i class="bi bi-heart-pulse me-2"></i>${s.clinic_name || 'Velvet Care'}</h5><p class="mb-0">Klinik hewan terpercaya di Cibubur Raya.</p></div>
      <div class="col-lg-2"><h5>Tentang</h5><a href="/#tentang">Tentang Kami</a><a href="/#dokter">Tim Dokter</a></div>
      <div class="col-lg-2"><h5>Layanan</h5><a href="/#layanan">Konsultasi</a><a href="/#layanan">Grooming</a><a href="/#layanan">Vaksinasi</a></div>
      <div class="col-lg-2"><h5>Blog</h5><a href="/blog">Artikel Terbaru</a></div>
      <div class="col-lg-2"><h5>Kontak</h5><p class="mb-2"><i class="bi bi-whatsapp me-2"></i>${s.phone}</p><p class="mb-0"><i class="bi bi-envelope me-2"></i>${s.email}</p></div>
    </div>
    <hr class="my-4"><p class="text-center mb-0">&copy; ${new Date().getFullYear()} ${s.clinic_name || 'Velvet Care'}</p>
  </div></footer>
  <a href="${waLink}" class="whatsapp-float" target="_blank"><i class="bi bi-whatsapp"></i></a>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>`)
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🌐 Velvet Care website running at http://localhost:${PORT}`)
  console.log(`🔐 Admin dashboard: http://localhost:${PORT}/admin/`)
})
