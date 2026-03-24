'use client'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { getSession } from '@/features/auth/actions'

/**
 * Client-side auth guard.
 * Call in admin/seller pages to redirect to login if not authenticated with correct role.
 */
export function useAuthGuard(requiredRole: 'admin' | 'seller') {
    const router = useRouter()
    const pathname = usePathname()
    const [checked, setChecked] = useState(false)

    useEffect(() => {
        getSession().then(session => {
            if (!session) {
                router.replace(`/login?from=${pathname}`)
            } else if (session.role !== requiredRole) {
                // Wrong role, redirect to login
                router.replace(`/login?from=${pathname}`)
            } else {
                setChecked(true)
            }
        })
    }, [router, pathname, requiredRole])

    return checked
}
