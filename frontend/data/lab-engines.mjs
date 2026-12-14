// Browser teaching models. No external orders, inference, network calls or services.
export function initialBook() {
  return { nextId: 7, orders: [
    { id:1, side:'buy', price:9990, quantity:10 },
    { id:2, side:'buy', price:9980, quantity:15 },
    { id:3, side:'buy', price:9980, quantity:4 },
    { id:4, side:'sell', price:10010, quantity:8 },
    { id:5, side:'sell', price:10010, quantity:7 },
    { id:6, side:'sell', price:10030, quantity:12 },
  ], trades: [], message:'Book seeded. Place a crossing or resting limit order.' }
}

// Implements the portfolio C++ project's price-time priority and resting-price fills.
// Prices are integer cents to avoid floating point comparisons.
export function addLimitOrder(state, side, price, quantity) {
  if (!['buy','sell'].includes(side) || !Number.isSafeInteger(price) || price < 1 || price > 100000000 || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 10000) {
    return { ...state, message:'Enter a positive price and a whole quantity from 1 to 10,000.' }
  }
  let remaining = quantity
  const orders = state.orders.map((order) => ({ ...order }))
  const trades = state.trades.slice()
  const incomingId = state.nextId
  const matches = orders.filter((order) => order.side !== side && (side === 'buy' ? order.price <= price : order.price >= price))
    .sort((a,b) => (side === 'buy' ? a.price - b.price : b.price - a.price) || a.id - b.id)
  for (const resting of matches) {
    if (!remaining) break
    const fill = Math.min(remaining, resting.quantity)
    remaining -= fill
    resting.quantity -= fill
    trades.push({ id:trades.length + 1, incomingId, restingId:resting.id, price:resting.price, quantity:fill })
  }
  if (remaining) orders.push({ id:incomingId, side, price, quantity:remaining })
  return { nextId:incomingId + 1, orders:orders.filter((order) => order.quantity > 0), trades,
    message:'Order #' + incomingId + ': ' + (quantity-remaining) + ' filled, ' + remaining + ' resting.' }
}

export function bookLevels(orders, side) {
  const levels = new Map()
  for (const order of orders) if (order.side === side) levels.set(order.price, (levels.get(order.price) || 0) + order.quantity)
  return Array.from(levels, ([price,quantity]) => ({ price,quantity })).sort((a,b) => side === 'buy' ? b.price-a.price : a.price-b.price)
}

// A scripted sequence of equally spaced illustrative observations, not actual model output.
export const matchFrames = [
  { team:'A', ball:[20,46], state:'Observed', note:'Team A controls the ball.' },
  { team:'A', ball:[38,31], state:'Observed', note:'Team A moves possession forward.' },
  { team:null, ball:null, state:'Lost', note:'Ball is occluded. No possession is attributed.' },
  { team:'B', ball:[59,54], state:'Observed', note:'Team B wins the ball.' },
  { team:'B', ball:[73,38], state:'Observed', note:'Team B progresses up the pitch.' },
  { team:null, ball:[80,51], state:'Interpolated', note:'Short interpolation is shown, but ownership remains unknown.' },
  { team:'A', ball:[44,60], state:'Observed', note:'Team A regains possession.' },
]
export function matchSummary(index) {
  const frames = matchFrames.slice(0,index+1)
  const a = frames.filter((frame) => frame.team === 'A').length
  const b = frames.filter((frame) => frame.team === 'B').length
  const known = a+b
  return { a:known ? Math.round(100*a/known) : null, b:known ? 100-Math.round(100*a/known) : null, coverage:Math.round(100*known/frames.length), unknown:frames.length-known }
}

export const sampleVideos = [
  { category:'Music', period:'Morning', likes:6200, comments:230 },
  { category:'Music', period:'Evening', likes:12500, comments:410 },
  { category:'Music', period:'Evening', likes:5300, comments:160 },
  { category:'Sports', period:'Morning', likes:2100, comments:90 },
  { category:'Sports', period:'Afternoon', likes:8600, comments:320 },
  { category:'Sports', period:'Evening', likes:9400, comments:470 },
  { category:'Education', period:'Morning', likes:3100, comments:210 },
  { category:'Education', period:'Afternoon', likes:2800, comments:150 },
  { category:'Technology', period:'Afternoon', likes:7400, comments:380 },
  { category:'Technology', period:'Evening', likes:8900, comments:640 },
  { category:'Entertainment', period:'Afternoon', likes:15500, comments:780 },
  { category:'Entertainment', period:'Evening', likes:18600, comments:1100 },
]
export function summarizeVideos(period, metric) {
  const rows = period === 'All day' ? sampleVideos : sampleVideos.filter((row) => row.period === period)
  const totals = new Map()
  for (const row of rows) totals.set(row.category, (totals.get(row.category)||0)+(metric === 'videos' ? 1 : row[metric]))
  return { rows:rows.length, groups:Array.from(totals,([category,value]) => ({category,value})).sort((a,b)=>b.value-a.value) }
}

export const videoStages = ['Queued','Ingest','Process','Publish','Complete']
export function initialJobs() { return [1,2,3].map((id)=>({id,stage:0})) }
// Each stage can advance one existing job per tick. No real file is uploaded.
export function advanceJobs(jobs) {
  const moving = new Set()
  for (let stage=0; stage<videoStages.length-1; stage++) {
    const job = jobs.find((item)=>item.stage===stage)
    if (job) moving.add(job.id)
  }
  return jobs.map((job)=>moving.has(job.id) ? {...job,stage:job.stage+1} : job)
}
