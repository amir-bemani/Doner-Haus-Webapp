import { supabase } from '@/lib/supabase'

const AVG_DONER_PRICE = 7;

export async function getCustomerAnalytics(membershipCode: string) {
    // First fetch the customer baseline data
    const { data: customer } = await supabase
        .from('Customer')
        .select('*')
        .eq('membershipCode', membershipCode)
        .single();

    // Fetch all audit logs for this customer
    const { data: logs } = await supabase
        .from('AuditLog')
        .select('*')
        .eq('membershipCode', membershipCode)
        .order('createdAt', { ascending: false });

    const safeCustomer = customer || {};
    const safeLogs = logs || [];

    // Filter purchases from audit log
    const purchases = safeLogs.filter((log: any) => log.action === 'add_purchase');

    // Use totalStamps from DB if audit log is insufficient
    const totalPurchases = purchases.length > 0
        ? purchases.length
        : (safeCustomer.totalStamps || safeCustomer.coupons || 0);

    const totalRevenue = totalPurchases * AVG_DONER_PRICE;

    let averageDaysBetweenVisits = 0;
    let churnRisk: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
    let daysSinceLastVisit = 0;

    if (purchases.length >= 2) {
        let totalDiffDays = 0;
        for (let i = 0; i < purchases.length - 1; i++) {
            const newer = new Date(purchases[i].createdAt).getTime();
            const older = new Date(purchases[i + 1].createdAt).getTime();
            totalDiffDays += (newer - older) / (1000 * 3600 * 24);
        }
        averageDaysBetweenVisits = totalDiffDays / (purchases.length - 1);

        const lastVisitTimestamp = new Date(purchases[0].createdAt).getTime();
        daysSinceLastVisit = (Date.now() - lastVisitTimestamp) / (1000 * 3600 * 24);

        if (daysSinceLastVisit > Math.max(averageDaysBetweenVisits * 1.5, 30)) {
            churnRisk = 'HIGH';
        } else if (daysSinceLastVisit > averageDaysBetweenVisits * 1.2) {
            churnRisk = 'MEDIUM';
        } else {
            churnRisk = 'LOW';
        }
    } else if (purchases.length === 1) {
        const lastVisitTimestamp = new Date(purchases[0].createdAt).getTime();
        daysSinceLastVisit = (Date.now() - lastVisitTimestamp) / (1000 * 3600 * 24);
        churnRisk = daysSinceLastVisit > 30 ? 'HIGH' : 'LOW';
    } else if (safeCustomer.createdAt) {
        // No audit log - use registration date as a proxy
        const regDate = new Date(safeCustomer.createdAt).getTime();
        daysSinceLastVisit = (Date.now() - regDate) / (1000 * 3600 * 24);
        churnRisk = daysSinceLastVisit > 30 ? 'MEDIUM' : 'LOW';
    }

    const dayCounts: Record<number, number> = {};
    const hourCounts: Record<number, number> = {};

    purchases.forEach((p: any) => {
        const date = new Date(p.createdAt);
        const day = date.getDay();
        const hour = date.getHours();
        dayCounts[day] = (dayCounts[day] || 0) + 1;
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });

    const daysOfWeek = ['Sonn', 'Mon', 'Diens', 'Mitt', 'Donners', 'Frei', 'Sams'];

    const bestDayIndex = Object.keys(dayCounts).length > 0
        ? parseInt(Object.keys(dayCounts).reduce((a, b) => dayCounts[parseInt(a)] > dayCounts[parseInt(b)] ? a : b))
        : new Date().getDay();

    const bestHour = Object.keys(hourCounts).length > 0
        ? parseInt(Object.keys(hourCounts).reduce((a, b) => hourCounts[parseInt(a)] > hourCounts[parseInt(b)] ? a : b))
        : 12;

    const giftsClaimed = {
        mug: safeLogs.filter((l: any) => l.action === 'redeem_mug').length,
        fries: safeLogs.filter((l: any) => l.action === 'redeem_fries_full').length,
        doner: safeLogs.filter((l: any) => l.action === 'redeem_doner').length,
        teller: safeLogs.filter((l: any) => l.action === 'redeem_teller').length,
    };

    return {
        totalPurchases,
        totalRevenue,
        currentStamps: safeCustomer.coupons || 0,
        lifetimeStamps: safeCustomer.totalStamps || totalPurchases,
        averageDaysBetweenVisits: Math.round(averageDaysBetweenVisits),
        daysSinceLastVisit: Math.round(daysSinceLastVisit),
        churnRisk,
        preferredDay: daysOfWeek[bestDayIndex] + 'tag',
        preferredTime: `${bestHour}:00 - ${bestHour + 1}:00`,
        giftsClaimed,
        logs: safeLogs.slice(0, 10)
    };
}

export async function getGlobalGiftAnalytics() {
    const { data: logs } = await supabase.from('AuditLog').select('action');
    const safeLogs = logs || [];

    return {
        mug: safeLogs.filter((l: any) => l.action === 'redeem_mug').length,
        fries: safeLogs.filter((l: any) => l.action === 'redeem_fries_full').length,
        doner: safeLogs.filter((l: any) => l.action === 'redeem_doner').length,
        teller: safeLogs.filter((l: any) => l.action === 'redeem_teller').length,
    };
}
