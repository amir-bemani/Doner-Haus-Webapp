import { supabase } from '@/lib/supabase'
import { z } from 'zod'

export async function getCustomers() {
    const { data, error } = await supabase
        .from('Customer')
        .select('*')
        .order('createdAt', { ascending: false })

    if (error) throw new Error(error.message)
    return data
}

export async function getPendingReviews() {
    const { data, error } = await supabase
        .from('Customer')
        .select('*')
        .eq('googleReviewStatus', 'PENDING')

    if (error) throw new Error(error.message)
    return data
}

const broadcastSchema = z.object({
    title: z.string().min(1, "Title is required"),
    content: z.string().min(1, "Content is required"),
    target: z.enum(['ALL', 'PHONE', 'CODE']).default('ALL'),
    targetValue: z.string().optional().nullable(),
})

export async function createBroadcast(data: { title: string, content: string, target?: any, targetValue?: string }) {
    const result = broadcastSchema.safeParse(data)
    if (!result.success) throw new Error(result.error.issues[0]?.message || 'Invalid input')

    const { error } = await supabase
        .from('Broadcast')
        .insert([{
            title: result.data.title,
            content: result.data.content,
            target: result.data.target || 'ALL',
            targetValue: result.data.targetValue
        }])

    if (error) throw new Error(error.message)
    return true
}

export async function clearBroadcasts() {
    const { error } = await supabase
        .from('Broadcast')
        .delete()
        .neq('id', '0') // Supabase requires a filter to delete all

    if (error) throw new Error(error.message)
}

const reviewSchema = z.object({
    customerId: z.string().min(1, "Customer ID required"),
    action: z.enum(['approve', 'reject'])
})

export async function verifyReview(customerId: string, actionName: string) {
    const result = reviewSchema.safeParse({ customerId, action: actionName })
    if (!result.success) throw new Error(result.error.issues[0]?.message || 'Invalid input')
    const { action } = result.data

    if (action === 'approve') {
        const { data: customer } = await supabase
            .from('Customer')
            .select('coupons')
            .eq('id', customerId)
            .single()

        if (!customer) throw new Error('Not found')

        const { error } = await supabase
            .from('Customer')
            .update({
                googleReviewStatus: 'APPROVED',
                coupons: customer.coupons + 1
            })
            .eq('id', customerId)

        if (error) throw new Error(error.message)
    } else {
        const { error } = await supabase
            .from('Customer')
            .update({ googleReviewStatus: 'NONE' })
            .eq('id', customerId)

        if (error) throw new Error(error.message)
    }
}
