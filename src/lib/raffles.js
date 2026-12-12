import { supabase } from './supabase'

function computeStatus(raffle, joined) {
  if (raffle.status === 'live' || raffle.status === 'done') return raffle.status
  return joined >= raffle.capacity ? 'full' : 'open'
}

export async function fetchRafflesWithCounts() {
  const { data: raffles, error: rErr } = await supabase
    .from('raffles')
    .select('*')
    .order('created_at', { ascending: true })
  if (rErr) throw rErr

  const { data: tickets, error: tErr } = await supabase
    .from('tickets')
    .select('raffle_id')
  if (tErr) throw tErr

  const counts = {}
  for (const t of tickets) {
    counts[t.raffle_id] = (counts[t.raffle_id] || 0) + 1
  }

  return raffles.map((r) => {
    const joined = counts[r.id] || 0
    return { ...r, joined, computedStatus: computeStatus(r, joined) }
  })
}

export async function fetchRaffle(id) {
  const { data: raffle, error: rErr } = await supabase
    .from('raffles')
    .select('*')
    .eq('id', id)
    .single()
  if (rErr) throw rErr

  const { count, error: cErr } = await supabase
    .from('tickets')
    .select('*', { count: 'exact', head: true })
    .eq('raffle_id', id)
  if (cErr) throw cErr

  const joined = count || 0
  return { ...raffle, joined, computedStatus: computeStatus(raffle, joined) }
}

export async function buyTickets({ raffleId, quantity, buyerName, buyerPhone }) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw authError
  if (!user) throw new Error('برای خرید باید وارد حساب کاربری شوی.')

  const { count, error: cErr } = await supabase
    .from('tickets')
    .select('*', { count: 'exact', head: true })
    .eq('raffle_id', raffleId)
  if (cErr) throw cErr

  const start = (count || 0) + 1
  const rows = Array.from({ length: quantity }, (_, i) => ({
    raffle_id: raffleId,
    ticket_number: start + i,
    buyer_name: buyerName,
    buyer_phone: buyerPhone,
  }))

  const { error: iErr } = await supabase.from('tickets').insert(rows)
  if (iErr) throw iErr

  return rows
}
