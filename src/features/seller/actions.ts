import { supabase } from '@/lib/supabase'
import { z } from 'zod'

export async function getCustomerByCode(code: string) {
    let { data: customer } = await supabase
        .from('Customer')
        .select('*')
        .eq('membershipCode', code)
        .single()

    if (!customer) {
        const { data: phoneCustomer } = await supabase
            .from('Customer')
            .select('*')
            .eq('phone', code)
            .single()
        customer = phoneCustomer
    }
    if (!customer) throw new Error('Kunde nicht gefunden')
    return customer
}

const patchSchema = z.object({
    action: z.enum(['add_purchase', 'redeem_doner', 'redeem_fries', 'redeem_mug', 'redeem_fries_full', 'redeem_teller'])
})

export async function performSellerAction(code: string, actionName: string) {
    const result = patchSchema.safeParse({ action: actionName })
    if (!result.success) throw new Error(result.error.issues[0]?.message || 'Invalid action')
    const { action } = result.data

    const { data: customer } = await supabase
        .from('Customer')
        .select('*')
        .eq('membershipCode', code)
        .single()

    if (!customer) throw new Error('Kunde nicht gefunden')

    let updateData: any = {}
    if (action === 'add_purchase') {
        updateData.coupons = customer.coupons + 1
        updateData.totalStamps = (customer.totalStamps || 0) + 1
    } else if (action === 'redeem_mug') {
        if (customer.coupons < 5) throw new Error('Mindestens 5 Stempel erforderlich')
        updateData.coupons = customer.coupons - 5
    } else if (action === 'redeem_fries_full') {
        if (customer.coupons < 9) throw new Error('Mindestens 9 Stempel erforderlich')
        updateData.coupons = customer.coupons - 9
    } else if (action === 'redeem_doner') {
        if (customer.coupons < 12) throw new Error('Mindestens 12 Stempel erforderlich')
        updateData.coupons = customer.coupons - 12
    } else if (action === 'redeem_teller') {
        if (customer.coupons < 20) throw new Error('Mindestens 20 Stempel erforderlich')
        updateData.coupons = customer.coupons - 20
    } else if (action === 'redeem_fries') {
        if (customer.receivedFirstGift) throw new Error('Willkommensgeschenk bereits erhalten')
        updateData.receivedFirstGift = true
    }

    const { data: updatedCustomer, error: updateError } = await supabase
        .from('Customer')
        .update(updateData)
        .eq('membershipCode', code)
        .select()
        .single()

    if (updateError) throw new Error(updateError.message)

    // Log action to Supabase
    await supabase.from('AuditLog').insert([{
        sellerId: 'Web_Admin',
        membershipCode: code,
        action
    }])

    return updatedCustomer
}
