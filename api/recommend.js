// Disabled integration boundary. Never include secrets or catalogue data in this repo.
export default function recommend(req,res) {
  res.writeHead(503, {'Cache-Control':'no-store', 'Content-Type':'application/json'})
  res.end(JSON.stringify({items:[]}))
}
