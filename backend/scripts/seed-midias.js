const API = process.env.API_URL || 'http://localhost:3000'
const TOKEN = process.env.TOKEN

const lista = [
  { tipo: 'FILME', query: 'Dune: Part Two' },
  { tipo: 'FILME', query: 'The Lord of the Rings: The Fellowship of the Ring' },
  { tipo: 'FILME', query: 'Blade Runner' },
  { tipo: 'FILME', query: 'Blade Runner 2049' },
  { tipo: 'FILME', query: 'Interstellar' },
  { tipo: 'SERIE', idExterno: 'tt5180504' },
  { tipo: 'SERIE', idExterno: 'tt11126994' },
  { tipo: 'SERIE', idExterno: 'tt12590266' },
  { tipo: 'SERIE', idExterno: 'tt2395695' },
]

async function main() {
  if (!TOKEN) throw new Error('defina $env:TOKEN antes de rodar')
  for (const item of lista) {
    const res = await fetch(`${API}/api/midia/external/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify(item)
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) { console.log('ERRO', item.query, res.status, body.message || body); continue }
    console.log(body.existente ? 'ja existia' : 'inserido  ', body.idMidia, '-', body.normalized?.titulo, '|', body.normalized?.capaUrl)
  }
}
main().catch(e => { console.error(e.message); process.exit(1) })
