import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line
} from 'recharts'

const positiveNews = [
  {
    id: 1,
    title: 'Dana BOS Bantu 53 Juta Siswa di Seluruh Indonesia',
    source: 'Kemenkeu RI',
    date: '15 Apr 2025',
    tag: 'Pendidikan',
    tagColor: '#2563eb',
    excerpt: 'Pemerintah menyalurkan Rp 60 triliun dana BOS dari penerimaan pajak untuk mendukung biaya operasional sekolah negeri di seluruh Indonesia, memastikan pendidikan gratis bagi jutaan anak bangsa.',
  },
  {
    id: 2,
    title: 'Tol Trans-Jawa Selesai: Waktu Tempuh Jakarta–Surabaya Memendek',
    source: 'Kementerian PUPR',
    date: '2 Apr 2025',
    tag: 'Infrastruktur',
    tagColor: '#059669',
    excerpt: 'Proyek infrastruktur strategis yang dibiayai APBN berhasil diselesaikan. Waktu tempuh Jakarta–Surabaya kini berkurang signifikan, mendorong pertumbuhan ekonomi regional.',
  },
  {
    id: 3,
    title: 'Program JKN Capai 270 Juta Peserta, Terbesar di Dunia',
    source: 'BPJS Kesehatan',
    date: '20 Mar 2025',
    tag: 'Kesehatan',
    tagColor: '#dc2626',
    excerpt: 'Didukung subsidi APBN dari penerimaan pajak, cakupan JKN Indonesia kini menjadi sistem jaminan kesehatan nasional terbesar di dunia, menjamin akses layanan medis seluruh warga.',
  },
  {
    id: 4,
    title: 'Subsidi Pupuk Pacu Produktivitas Padi Nasional Naik 7%',
    source: 'Kementerian Pertanian',
    date: '8 Mar 2025',
    tag: 'Pertanian',
    tagColor: '#d97706',
    excerpt: 'Alokasi subsidi pupuk dari APBN sebesar Rp 25 triliun terbukti meningkatkan produktivitas padi nasional hingga 7%, memperkuat ketahanan pangan dan pendapatan petani lokal.',
  },
]

// Data dummy
const budgetAllocation = [
  { name: 'Education', value: 20 },
  { name: 'Health', value: 10 },
  { name: 'Infrastructure', value: 25 },
  { name: 'Defense', value: 15 },
  { name: 'Social', value: 30 },
]

const realisasiAPBN = [
  { tahun: '2019', target: 1786, realisasi: 1332 },
  { tahun: '2020', target: 1865, realisasi: 1070 },
  { tahun: '2021', target: 1444, realisasi: 1278 },
  { tahun: '2022', target: 1485, realisasi: 1717 },
  { tahun: '2023', target: 1718, realisasi: 1869 },
  { tahun: '2024', target: 1988, realisasi: 1932 },
]

const taxRatioData = [
  { negara: 'Denmark', ratio: 47 },
  { negara: 'Thailand', ratio: 17 },
  { negara: 'Malaysia', ratio: 12 },
  { negara: 'Indonesia', ratio: 10 },
  { negara: 'Vietnam', ratio: 18 },
]

const COLORS = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626']

export default function ImpactPage() {
  return (
    <div className="impact-page">
      {/* Header */}
      <div className="impact-header">
        <h1>Transparency Dashboard</h1>
        <p>Visualizing Indonesia's tax data and public finance</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <StatCard label="State Budget 2024" value="IDR 3,325 T" color="#2563eb" icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 22V9l9-7 9 7v13" /><path d="M9 22V12h6v10" />
          </svg>
        } />
        <StatCard label="Tax Revenue 2024" value="IDR 1,932 T" color="#059669" icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><path d="M12 6v2m0 8v2M8 10c0-1.1.9-2 2-2h4a2 2 0 0 1 0 4h-4a2 2 0 0 0 0 4h4a2 2 0 0 0 2-2" />
          </svg>
        } />
        <StatCard label="Indonesia Tax Ratio" value="~10%" color="#7c3aed" icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
          </svg>
        } />
        <StatCard label="Registered Taxpayers" value="69 Million" color="#d97706" icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        } />
      </div>

      {/* Positive News */}
      <div className="positive-news-section">
        <header className="positive-news-header">
          <h2 className="positive-news-title">Pajak Untuk Kita</h2>
          <p className="positive-news-sub">Dampak nyata penerimaan pajak bagi masyarakat Indonesia</p>
        </header>
        <div className="news-list">
          {positiveNews.map((news, i) => (
            <article key={news.id} className="news-row">
              <span className="news-num">0{i + 1}</span>
              <div className="news-content">
                <div className="news-meta-top">
                  <span className="news-tag" style={{ color: news.tagColor }}>{news.tag}</span>
                  <span className="news-date">{news.date}</span>
                </div>
                <h3 className="news-title">{news.title}</h3>
                <p className="news-excerpt">{news.excerpt}</p>
                <span className="news-source">{news.source}</span>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">

        {/* Pie Chart */}
        <div className="chart-card">
          <h2>State Budget Allocation 2024</h2>
          <p>Government spending breakdown by sector (dummy data)</p>
          <figure aria-label="Pie chart: alokasi anggaran negara 2024 per sektor">
            <figcaption className="sr-only">Pie chart menampilkan distribusi persentase anggaran negara Indonesia 2024 berdasarkan sektor pengeluaran pemerintah.</figcaption>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={budgetAllocation}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, value }) => `${name} ${value}%`}
                >
                  {budgetAllocation.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
              </PieChart>
            </ResponsiveContainer>
          </figure>
        </div>

        {/* Bar Chart */}
        <div className="chart-card">
          <h2>Tax Ratio by Country</h2>
          <p>Tax as a percentage of GDP (2025)</p>
          <figure aria-label="Bar chart: rasio pajak terhadap PDB per negara">
            <figcaption className="sr-only">Bar chart membandingkan rasio pajak terhadap PDB di berbagai negara. Indonesia ditandai dengan warna merah sebagai pembanding.</figcaption>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={taxRatioData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="negara" tick={{ fontSize: 12 }} />
                <YAxis unit="%" tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Bar dataKey="ratio" radius={[6, 6, 0, 0]}>
                  {taxRatioData.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={entry.negara === 'Indonesia' ? '#dc2626' : 'var(--color-primary-interactive)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </figure>
        </div>

        {/* Line Chart */}
        <div className="chart-card chart-card--full">
          <h2>Tax Revenue: Target vs Realization</h2>
          <p>In trillion IDR (2019–2024)</p>
          <figure aria-label="Line chart: target vs realisasi penerimaan pajak 2019–2024">
            <figcaption className="sr-only">Line chart menampilkan perbandingan target dan realisasi penerimaan pajak Indonesia dalam triliun rupiah dari 2019 hingga 2024.</figcaption>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={realisasiAPBN} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="tahun" tick={{ fontSize: 12 }} />
                <YAxis unit="T" tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => `Rp ${value} T`} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="target"
                  stroke="#94a3b8"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ r: 4 }}
                  name="Target"
                />
                <Line
                  type="monotone"
                  dataKey="realisasi"
                  stroke="var(--color-primary-interactive)"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  name="Realization"
                />
              </LineChart>
            </ResponsiveContainer>
          </figure>
        </div>

      </div>
    </div>
  )
}

function StatCard({ label, value, icon, color }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ color }}>{icon}</div>
      <div className="stat-info">
        <p className="stat-value" style={{ color }}>{value}</p>
        <p className="stat-label">{label}</p>
      </div>
    </div>
  )
}

