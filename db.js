const fs = require('fs')
const path = require('path')

const DB_PATH = path.join(__dirname, 'data', 'database.json')

const DEFAULT_DATA = {
  admin: [{ username: 'admin', password: '', name: 'Admin' }],
  services: [
    { id: 1, icon: 'heart-pulse', title: 'Konsultasi Kesehatan', description: 'Membantu menjaga dan memelihara kesehatan serta nutrisi hewan peliharaan Anda.' },
    { id: 2, icon: 'hospital', title: 'Rawat Inap', description: 'Layanan perawatan berkualitas tinggi untuk memastikan keamanan hewan kesayangan Anda.' },
    { id: 3, icon: 'clipboard2-pulse', title: 'Layanan Laboratorium', description: 'Diagnosa dalam ruangan dengan berbagai perangkat pendukung yang modern.' },
    { id: 4, icon: 'shield-check', title: 'Vaksinasi', description: 'Vaksinasi lengkap untuk anjing dan kucing dengan vaksin berkualitas.' },
    { id: 5, icon: 'scissors', title: 'Grooming', description: 'Mandi, potong bulu, potong kuku, dan perawatan estetika lainnya.' },
    { id: 6, icon: 'activity', title: 'Bedah', description: 'Bedah minor dan major dengan tim medis berpengalaman.' }
  ],
  doctors: [
    { id: 1, name: 'Drh. Nama Dokter', title: 'Dokter Hewan Utama' },
    { id: 2, name: 'Drh. Nama Dokter', title: 'Spesialis Bedah' },
    { id: 3, name: 'Drh. Nama Dokter', title: 'Spesialis Grooming' }
  ],
  testimonials: [
    { id: 1, name: 'Budi Santoso', text: 'Dokter-nya sangat ramah dan profesional. Anjing saya sudah sembuh setelah perawatan di Velvet Care!', rating: 5 },
    { id: 2, name: 'Siti Rahayu', text: 'Tempat bersih, fasilitas lengkap. Kucing saya suka sekali saat grooming di sini!', rating: 5 },
    { id: 3, name: 'Ahmad Wijaya', text: 'Recommended! Harga terjangkau dengan kualitas pelayanan yang bagus.', rating: 5 }
  ],
  blogs: [
    { id: 1, title: 'Tips Merawat Kucing untuk Pemula', slug: 'tips-merawat-kucing-pemula', excerpt: 'Panduan lengkap merawat kucing bagi pemula, mulai dari makanan hingga kebersihan.', content: '<p>Merawat kucing untuk pertama kali bisa menjadi pengalaman yang menyenangkan namun juga menantang. Berikut adalah beberapa tips dasar yang perlu Anda ketahui:</p><h5>1. Pilih Makanan Berkualitas</h5><p>Pastikan Anda memberikan makanan kucing yang mengandung nutrisi lengkap. Pilih makanan yang sesuai dengan usia dan kondisi kesehatan kucing Anda.</p><h5>2. Sediakan Air Bersih</h5><p>Kucing membutuhkan akses ke air bersih setiap saat. Ganti air minum kucing Anda setidaknya sekali sehari.</p><h5>3. Jaga Kebersihan Litter Box</h5><p>Bersihkan litter box setiap hari dan ganti pasir secara rutin. Kucing tidak suka menggunakan litter box yang kotor.</p><h5>4. Kunjungi Dokter Hewan Secara Rutin</h5><p>Bawa kucing Anda ke dokter hewan untuk vaksinasi dan pemeriksaan rutin setidaknya 6 bulan sekali.</p><h5>5. Berikan Kasih Sayang</h5><p>Luangkan waktu untuk bermain dan berinteraksi dengan kucing Anda setiap hari. Kucing yang bahagia adalah kucing yang sehat!</p>', image: 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=600', author: 'Drh. Velvet Care', date: '2026-05-10', tags: ['kucing', 'tips', 'pemula'], published: true },
    { id: 2, title: 'Pentingnya Vaksinasi untuk Anjing Kesayangan', slug: 'pentingnya-vaksinasi-anjing', excerpt: 'Vaksinasi adalah langkah penting untuk melindungi anjing dari berbagai penyakit berbahaya.', content: '<p>Vaksinasi merupakan salah satu cara paling efektif untuk melindungi anjing kesayangan Anda dari berbagai penyakit berbahaya.</p><h5>Mengapa Vaksinasi Penting?</h5><p>Vaksin membantu sistem kekebalan tubuh anjing untuk mengenali dan melawan virus serta bakteri penyebab penyakit. Tanpa vaksinasi, anjing Anda berisiko tinggi terkena penyakit seperti distemper, parvovirus, dan rabies.</p><h5>Jadwal Vaksinasi yang Dianjurkan</h5><ul><li>Anak anjing (6-8 minggu): Vaksin pertama</li><li>10-12 minggu: Vaksin booster</li><li>14-16 minggu: Vaksin rabies</li><li>Setiap tahun: Vaksin ulangan (booster)</li></ul><h5>Efek Samping yang Mungkin Terjadi</h5><p>Efek samping biasanya ringan seperti demam ringan atau lesu selama 1-2 hari. Segera hubungi dokter jika efek samping berlangsung lebih dari 2 hari.</p>', image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=600', author: 'Drh. Velvet Care', date: '2026-04-28', tags: ['anjing', 'vaksinasi', 'kesehatan'], published: true },
    { id: 3, title: 'Mengenal Gejala Umum Hewan Peliharaan Sakit', slug: 'gejala-hewan-peliharaan-sakit', excerpt: 'Kenali tanda-tanda awal ketika hewan kesayangan Anda sedang tidak sehat.', content: '<p>Hewan peliharaan tidak bisa berbicara ketika mereka merasa sakit. Sebagai pemilik, Anda perlu mengenali tanda-tanda awal penyakit pada hewan kesayangan Anda.</p><h5>Tanda-tanda Umum Hewan Sakit</h5><ul><li>Kehilangan nafsu makan</li><li>Lesu dan tidak bersemangat</li><li>Muntah atau diare</li><li>Batuk atau bersin berlebihan</li><li>Perubahan pola minum</li><li>Bulu kusam atau rontok berlebihan</li><li>Berat badan turun drastis</li></ul><p>Jika Anda melihat salah satu dari gejala di atas, jangan ragu untuk segera membawa hewan peliharaan Anda ke klinik Velvet Care terdekat.</p>', image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=600', author: 'Drh. Velvet Care', date: '2026-04-15', tags: ['kesehatan', 'gejala', 'tips'], published: true }
  ],
  hours: [
    { day: 'Senin', open: '08:00', close: '21:00' },
    { day: 'Selasa', open: '08:00', close: '21:00' },
    { day: 'Rabu', open: '08:00', close: '21:00' },
    { day: 'Kamis', open: '08:00', close: '21:00' },
    { day: 'Jumat', open: '08:00', close: '21:00' },
    { day: 'Sabtu', open: '08:00', close: '21:00' },
    { day: 'Minggu', open: '09:00', close: '18:00' }
  ],
  settings: {
    clinic_name: 'Velvet Care',
    tagline: 'Klinik Hewan Terpercaya di Cibubur Raya',
    hero_title: 'Tempat yang Tepat untuk Hewan Kesayangan Anda',
    hero_subtitle: 'Velvet Care hadir sebagai rumah hangat dan ramah dengan pintu terbuka untuk hewan peliharaan Anda.',
    about_title: 'Tentang Velvet Care',
    about_text: 'Di Velvet Care, kami memahami bahwa setiap hewan peliharaan memiliki kebutuhan yang unik. Menjadi tanggung jawab kami untuk membantu setiap pemilik hewan menjaga hewan kesayangan mereka tetap sehat dan bahagia selamanya.',
    about_text2: 'Dengan komitmen "one stop service", Velvet Care memberikan pengalaman layanan lengkap dan menyeluruh. Dengan dukungan profesional medis yang andal dan berpengalaman, Velvet Care adalah rumah kedua yang nyaman untuk hewan peliharaan Anda.',
    phone: '+62 812 3456 789',
    email: 'info@velvetcare.web.id',
    address: 'Jl. Cibubur Raya No. XX, Jakarta Timur, DKI Jakarta',
    wa_number: '628123456789',
    instagram: '#',
    facebook: '#',
    tiktok: '#',
    emergency_open: '24 Jam',
    map_src: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3965.2!2d106.9!3d-6.4!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNsKwMjQnMDAuMCJTIDEwNsKwNTQnMDAuMCJF!5e0!3m2!1sid!2sid!4v1'
  }
}

function load() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DATA, null, 2), 'utf-8')
      return JSON.parse(JSON.stringify(DEFAULT_DATA))
    }
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_DATA))
  }
}

function save(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8')
}

function getTable(name) {
  const data = load()
  return data[name] ?? []
}

function getById(table, id) {
  const items = getTable(table)
  return items.find(i => i.id === id) ?? null
}

function insert(table, item) {
  const data = load()
  if (!data[table]) data[table] = []
  const maxId = data[table].reduce((max, i) => Math.max(max, i.id || 0), 0)
  item.id = maxId + 1
  data[table].push(item)
  save(data)
  return item
}

function update(table, id, updates) {
  const data = load()
  if (!data[table]) return null
  const idx = data[table].findIndex(i => i.id === id)
  if (idx === -1) return null
  data[table][idx] = { ...data[table][idx], ...updates, id }
  save(data)
  return data[table][idx]
}

function remove(table, id) {
  const data = load()
  if (!data[table]) return false
  const idx = data[table].findIndex(i => i.id === id)
  if (idx === -1) return false
  data[table].splice(idx, 1)
  save(data)
  return true
}

function getSettings() {
  const data = load()
  return data.settings || DEFAULT_DATA.settings
}

function updateSettings(updates) {
  const data = load()
  data.settings = { ...data.settings, ...updates }
  save(data)
  return data.settings
}

function getAdmin(username) {
  const data = load()
  return (data.admin || []).find(a => a.username === username) || null
}

function updateAdmin(username, updates) {
  const data = load()
  const idx = (data.admin || []).findIndex(a => a.username === username)
  if (idx === -1) return null
  data.admin[idx] = { ...data.admin[idx], ...updates }
  save(data)
  return data.admin[idx]
}

module.exports = { getTable, getById, insert, update, remove, getSettings, updateSettings, getAdmin, updateAdmin, load, save }
