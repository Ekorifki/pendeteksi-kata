import {
  TAXONOMY_11,
  computeKeywordFrequencies,
  getIntensityLevel,
} from '../../data/samples.js'

export default function PrintableReport({ projectName, results, chiSquare }) {
  const total = results.length
  const politeCount = results.filter((r) => r.category_code <= 2).length
  const impoliteCount = total - politeCount
  const datasetCount = results.filter((r) => r.detection_source === 'dataset').length
  const aiCount = total - datasetCount

  const distribution = TAXONOMY_11.map((cat) => {
    const count = results.filter((r) => r.category_code === cat.code).length
    const percent = total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0
    return {
      ...cat,
      count,
      percent,
      intensity: getIntensityLevel(percent).label,
    }
  })

  const keywords = computeKeywordFrequencies(results).slice(0, 15)

  return (
    <div className="hidden bg-white p-8 text-[#1A2347] print:block">
      {/* Report Header */}
      <div className="border-b-2 border-[#1A2347] pb-4">
        <div className="text-xs font-semibold text-[#4B587C]">
          ASIK! (Arena Simulasi Interaksi &amp; Komunikasi) — Ruang Santun • Telkom University
        </div>
        <h1 className="mt-1 text-2xl font-bold text-[#1A2347]">
          Laporan Riset: {projectName}
        </h1>
        <p className="allo-tnum mt-1 text-xs text-[#4B587C]">
          Dicetak pada: {new Date().toLocaleString('id-ID')} • Total Korpus: {total} data
        </p>
      </div>

      {/* 4 KPI Summary */}
      <div className="mt-6 grid grid-cols-4 gap-3">
        <div className="rounded-lg border border-[#D6E5F2] p-3">
          <div className="text-xs font-semibold text-[#4B587C]">Total Data</div>
          <div className="allo-tnum mt-1 text-2xl font-bold">{total}</div>
        </div>
        <div className="rounded-lg border border-[#D6E5F2] p-3">
          <div className="text-xs font-semibold text-[#4B587C]">Kesopanan (1–2)</div>
          <div className="allo-tnum mt-1 text-2xl font-bold">
            {total ? Math.round((politeCount / total) * 100) : 0}% ({politeCount})
          </div>
        </div>
        <div className="rounded-lg border border-[#D6E5F2] p-3">
          <div className="text-xs font-semibold text-[#4B587C]">Ketidaksopanan (3–11)</div>
          <div className="allo-tnum mt-1 text-2xl font-bold">
            {total ? Math.round((impoliteCount / total) * 100) : 0}% ({impoliteCount})
          </div>
        </div>
        <div className="rounded-lg border border-[#D6E5F2] p-3">
          <div className="text-xs font-semibold text-[#4B587C]">Dataset / AI</div>
          <div className="allo-tnum mt-1 text-2xl font-bold">
            {datasetCount} / {aiCount}
          </div>
        </div>
      </div>

      {/* Distribusi 11 Kategori */}
      <div className="mt-6">
        <h2 className="text-base font-bold text-[#1A2347]">
          1. Distribusi 11 Kategori Resmi
        </h2>
        <table className="mt-2 w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#1A2347]/30 bg-[#EEF6FB] text-left font-bold">
              <th className="p-2">Kode</th>
              <th className="p-2">Kategori Utama</th>
              <th className="p-2">Nama Kategori</th>
              <th className="p-2 text-right">N</th>
              <th className="p-2 text-right">Persentase</th>
              <th className="p-2 text-right">Intensitas</th>
            </tr>
          </thead>
          <tbody>
            {distribution.map((row) => (
              <tr key={row.code} className="border-b border-[#D6E5F2]">
                <td className="allo-tnum p-2 font-bold">{row.code}</td>
                <td className="p-2">{row.main_category}</td>
                <td className="p-2 font-medium">{row.category_name}</td>
                <td className="allo-tnum p-2 text-right">{row.count}</td>
                <td className="allo-tnum p-2 text-right">{row.percent}%</td>
                <td className="p-2 text-right">{row.intensity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Chi-Square SPSS Table */}
      {chiSquare && (
        <div className="mt-6">
          <h2 className="text-base font-bold text-[#1A2347]">
            2. Uji Chi-Square (SPSS)
          </h2>
          <p className="allo-tnum mt-1 text-xs text-[#4B587C]">
            Chi-Square (χ²) = {chiSquare.chi_square} | df = {chiSquare.df} | Asymp. Sig (p) ={' '}
            {chiSquare.p_value} | Status:{' '}
            <strong>{chiSquare.is_significant ? 'Signifikan (p < 0.05)' : 'Tidak Signifikan'}</strong>
          </p>
          <table className="mt-2 w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#1A2347]/30 bg-[#EEF6FB] text-left font-bold">
                <th className="p-2">Kategori</th>
                <th className="p-2 text-right">Observed N</th>
                <th className="p-2 text-right">Expected N</th>
                <th className="p-2 text-right">Residual</th>
              </tr>
            </thead>
            <tbody>
              {chiSquare.categories.map((row) => (
                <tr key={row.category_code} className="border-b border-[#D6E5F2]">
                  <td className="p-2">
                    [{row.category_code}] {row.category_name}
                  </td>
                  <td className="allo-tnum p-2 text-right">{row.observed_n}</td>
                  <td className="allo-tnum p-2 text-right">{row.expected_n}</td>
                  <td className="allo-tnum p-2 text-right">
                    {row.residual > 0 ? `+${row.residual}` : row.residual}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs italic text-[#4B587C]">{chiSquare.interpretation}</p>
        </div>
      )}

      {/* Top Keyword Frequencies */}
      <div className="mt-6">
        <h2 className="text-base font-bold text-[#1A2347]">
          3. Frekuensi Keyword Terbanyak
        </h2>
        <table className="mt-2 w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#1A2347]/30 bg-[#EEF6FB] text-left font-bold">
              <th className="p-2">Keyword</th>
              <th className="p-2 text-right">N</th>
              <th className="p-2 text-right">f (%)</th>
            </tr>
          </thead>
          <tbody>
            {keywords.map((kw) => (
              <tr key={kw.keyword} className="border-b border-[#D6E5F2]">
                <td className="p-2 font-medium">{kw.keyword}</td>
                <td className="allo-tnum p-2 text-right">{kw.n}</td>
                <td className="allo-tnum p-2 text-right">{kw.f}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
