// Client-side auth using browser cookies (compatible with static export)
import { SignJWT, jwtVerify } from 'jose'

const secretKey = "donerhaus-secret-key-2026-super-secure"
const key = new TextEncoder().encode(secretKey)

function setCookie(name: string, value: string, days: number) {
    const expires = new Date(Date.now() + days * 864e5).toUTCString()
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`
}

function getCookie(name: string): string | null {
    return document.cookie
        .split('; ')
        .find(row => row.startsWith(name + '='))
        ?.split('=')[1]
        ? decodeURIComponent(document.cookie.split('; ').find(row => row.startsWith(name + '='))!.split('=').slice(1).join('='))
        : null
}

function deleteCookie(name: string) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
}

export async function loginAction(password: string, role: 'admin' | 'seller') {
    const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'NF5gDEzZFep834#'
    const sellerPassword = process.env.NEXT_PUBLIC_SELLER_PASSWORD || 'seller2026'

    if (role === 'admin' && password !== adminPassword) {
        return { success: false, error: 'ACCESS DENIED: ADMIN' }
    }
    if (role === 'seller' && password !== sellerPassword) {
        return { success: false, error: 'ACCESS DENIED: SELLER' }
    }

    const jwt = await new SignJWT({ role })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('30d')
        .sign(key)

    setCookie('session', jwt, 30)
    return { success: true }
}

export async function logoutAction() {
    deleteCookie('session')
    return { success: true }
}

export async function getSession(): Promise<{ role: string } | null> {
    try {
        const token = getCookie('session')
        if (!token) return null
        const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] })
        return payload as { role: string }
    } catch {
        return null
    }
}

export async function isAuthenticated(requiredRole?: 'admin' | 'seller'): Promise<boolean> {
    const session = await getSession()
    if (!session) return false
    if (requiredRole && session.role !== requiredRole) return false
    return true
}
