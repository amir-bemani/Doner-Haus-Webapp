// Client-side club actions using Supabase (static export compatible)
import { supabase } from '@/lib/supabase'
import { z } from 'zod'

const phoneRegex = /^(\+49|0)[1-9][0-9]{6,14}$/

const registerSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters").max(50, "Name is too long"),
    phone: z.string()
        .min(8, "Unvollständige Telefonnummer")
        .max(20, "Telefonnummer ist zu lang")
        .regex(phoneRegex, "Bitte eine gültige deutsche (+49 oder 0...) Handynummer eingeben"),
})

export async function registerCustomer(data: { name: string, phone: string }) {
    const result = registerSchema.safeParse(data)
    if (!result.success) throw new Error(result.error.issues[0]?.message || 'Invalid input')

    const { name, phone } = result.data

    // Check for existing phone
    const { data: existing } = await supabase
        .from('Customer')
        .select('id')
        .eq('phone', phone)
        .single()

    if (existing) throw new Error('Diese Telefonnummer ist bereits registriert.')

    // Generate unique membership code
    let membershipCode = ''
    for (let i = 0; i < 10; i++) {
        const candidate = Math.floor(100000 + Math.random() * 900000).toString()
        const { data: check } = await supabase
            .from('Customer')
            .select('id')
            .eq('membershipCode', candidate)
            .single()
        if (!check) {
            membershipCode = candidate
            break
        }
    }

    if (!membershipCode) throw new Error('Could not generate unique code.')

    const { data: customer, error } = await supabase
        .from('Customer')
        .insert({ name, phone, membershipCode })
        .select()
        .single()

    if (error) throw new Error(error.message)
    return customer
}

const lookupSchema = z.object({
    name: z.string().min(1, "Name is required"),
    membershipCode: z.string().min(1, "Code is required"),
})

export async function lookupCustomer(data: { name: string, membershipCode: string }) {
    const result = lookupSchema.safeParse(data)
    if (!result.success) throw new Error(result.error.issues[0]?.message || 'Invalid input')

    const { data: customer } = await supabase
        .from('Customer')
        .select('*')
        .eq('membershipCode', result.data.membershipCode)
        .single()

    if (!customer || customer.name.toLowerCase() !== result.data.name.toLowerCase()) {
        throw new Error('Mitglied nicht gefunden oder Name stimmt nicht überein')
    }

    return customer
}

export async function getBroadcasts(phone?: string, code?: string) {
    const { data: broadcasts } = await supabase
        .from('Broadcast')
        .select('*')
        .order('createdAt', { ascending: false })

    if (!broadcasts) return []

    return broadcasts.filter((b: any) => {
        if (b.target === 'ALL') return true
        if (b.target === 'PHONE' && phone === b.targetValue) return true
        if (b.target === 'CODE' && code === b.targetValue) return true
        return false
    })
}

export async function submitReview(membershipCode: string) {
    const { data: customer } = await supabase
        .from('Customer')
        .select('*')
        .eq('membershipCode', membershipCode)
        .single()

    if (!customer) throw new Error('Kunde nicht gefunden')
    if (customer.googleReviewStatus !== 'NONE') throw new Error('Bereits eingereicht')

    const { data, error } = await supabase
        .from('Customer')
        .update({ googleReviewStatus: 'PENDING' })
        .eq('membershipCode', membershipCode)
        .select()
        .single()

    if (error) throw new Error(error.message)
    return data
}
