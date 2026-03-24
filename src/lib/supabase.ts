import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

let supabaseInstance: any;

// If env vars are present, use real Supabase client
if (supabaseUrl && supabaseAnonKey) {
	supabaseInstance = createClient(supabaseUrl, supabaseAnonKey)
} else {
	// Demo/mock client for static hosting or local demo without Supabase
	console.warn('⚠️ NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY not set — using in-memory demo Supabase client')

	type TableName = 'Customer' | 'Broadcast' | 'AuditLog'

	const stores: Record<string, any[]> = {
		Customer: [],
		Broadcast: [],
		AuditLog: [],
	}

	// Try loading from Hetzner PHP backend, or falback to localstorage
	const loadFromLocal = async () => {
		if (typeof window !== 'undefined') {
			try {
				const res = await fetch('/db.php?action=read', { cache: 'no-store' });

				// Verify if the server actually executed PHP. If it's a dev server, it might just return raw code.
				const isJson = res.headers.get('content-type')?.includes('application/json');
				if (res.ok && isJson) {
					const parsed = await res.json();
					if (parsed && parsed.success && parsed.data) {
						if (parsed.data.Customer) {
							stores.Customer.length = 0;
							stores.Customer.push(...parsed.data.Customer);
						}
						if (parsed.data.Broadcast) {
							stores.Broadcast.length = 0;
							stores.Broadcast.push(...parsed.data.Broadcast);
						}
						if (parsed.data.AuditLog) {
							stores.AuditLog.length = 0;
							stores.AuditLog.push(...parsed.data.AuditLog);
						}
						return; // Fully loaded from PHP
					}
				}
			} catch (e) {
				console.warn("Could not read remote PHP DB - Falling back to LocalStorage", e);
			}

			// Fallback: Use LocalStorage if the PHP endpoint failed or isn't running
			try {
				const saved = localStorage.getItem('donerhaus_mock_db');
				if (saved) {
					const parsed = JSON.parse(saved);
					if (parsed.Customer) {
						stores.Customer.length = 0;
						stores.Customer.push(...parsed.Customer);
					}
					if (parsed.Broadcast) {
						stores.Broadcast.length = 0;
						stores.Broadcast.push(...parsed.Broadcast);
					}
					if (parsed.AuditLog) {
						stores.AuditLog.length = 0;
						stores.AuditLog.push(...parsed.AuditLog);
					}
				}
			} catch (e) { }
		}
	}

	// We start an initial load to populate memory, 
	// but production queries will await `loadFromLocal` to guarantee freshness.
	if (typeof window !== 'undefined') {
		loadFromLocal();
	}

	const saveToLocal = async () => {
		if (typeof window !== 'undefined') {
			let savedToPHP = false;
			try {
				const res = await fetch('/db.php?action=write', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(stores)
				});
				if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
					savedToPHP = true;
				}
			} catch (e) {
				console.warn("Could not write to remote PHP DB");
			}

			// Always backup to LocalStorage just in case, or if PHP failed
			localStorage.setItem('donerhaus_mock_db', JSON.stringify(stores));
		}
	};

	const genId = (prefix = 'demo') => `${prefix}-${Math.random().toString(36).slice(2, 9)}`

	const makeChain = (table: TableName) => {
		// Do not cache `tableStore` synchronously as `loadFromLocal()` is async and could mutate it!
		const q: any = { where: null, updateData: null, insertData: null, orderBy: null }

		const chain: any = {}

		chain.select = (_cols?: any) => chain

		chain.eq = (field: string, val: any) => {
			q.where = { field, val }
			return chain
		}

		chain.order = (column: string, opts?: any) => {
			q.orderBy = { column, ascending: opts?.ascending ?? true }
			return chain;
		}

		chain.single = async () => {
			await loadFromLocal(); // Force sync from Hetzner before reading/writing
			const currentStore = stores[table]; // ALWAYS grab fresh reference AFTER loadFromLocal!

			// Execute pending mutations if any
			if (q.updateData) {
				const idx = currentStore.findIndex((r: any) => {
					if (!q.where) return false
					return r[q.where.field] === q.where.val
				})
				if (idx !== -1) {
					currentStore[idx] = { ...currentStore[idx], ...q.updateData, updatedAt: new Date() }
					await saveToLocal()
					q.updateData = null; // clear
					return { data: currentStore[idx], error: null }
				}
				q.updateData = null;
				return { data: null, error: { message: `${table} not found` } }
			}

			if (q.insertData) {
				const newItem: any = { id: genId(table.toLowerCase()), ...q.insertData, createdAt: new Date(), updatedAt: new Date() }
				if (table === 'Customer') {
					newItem.coupons = newItem.coupons || 0
					newItem.totalStamps = newItem.totalStamps || 0
					newItem.receivedFirstGift = newItem.receivedFirstGift || false
					newItem.googleReviewStatus = newItem.googleReviewStatus || 'NONE'
					if (!newItem.membershipCode) newItem.membershipCode = Math.floor(100000 + Math.random() * 900000).toString()
				}
				currentStore.push(newItem)
				await saveToLocal()
				q.insertData = null; // clear
				return { data: newItem, error: null }
			}

			// read single
			if (q.where) {
				const item = currentStore.find((r: any) => r[q.where.field] === q.where.val) || null
				return { data: item, error: null }
			}

			// fallback: return null
			return { data: null, error: null }
		}

		chain.select = (_cols?: any) => { return chain; }

		chain.insert = (data: any) => {
			q.insertData = Array.isArray(data) ? data[0] : data

			// Auto execute insert if select() is chained usually, but in this mock, we often do:
			// .insert().select().single()
			return chain
		}

		chain.update = (data: any) => {
			q.updateData = data
			return chain
		}

		chain.delete = () => {
			q.isDelete = true;
			return chain;
		}

		chain.selectAll = async () => {
			await loadFromLocal();
			return { data: [...stores[table]], error: null }
		}

		chain.then = async (cb: any) => {
			await loadFromLocal(); // Force sync from Hetzner before returning lists
			const currentStore = stores[table]; // Use fresh reference!

			// Process any pending mutations if .single() wasn't explicitly called!
			if (q.isDelete) {
				if (table === 'Broadcast') {
					stores.Broadcast.length = 0;
				} else if (q.where) {
					const idx = currentStore.findIndex((r: any) => r[q.where.field] === q.where.val);
					if (idx !== -1) currentStore.splice(idx, 1);
				}
				await saveToLocal();
				q.isDelete = false;
				return cb({ data: null, error: null });
			}

			if (q.insertData) {
				const newItem: any = { id: genId(table.toLowerCase()), ...q.insertData, createdAt: new Date(), updatedAt: new Date() }
				if (table === 'Customer') {
					newItem.coupons = newItem.coupons || 0
					newItem.totalStamps = newItem.totalStamps || 0
					newItem.receivedFirstGift = newItem.receivedFirstGift || false
					newItem.googleReviewStatus = newItem.googleReviewStatus || 'NONE'
					if (!newItem.membershipCode) newItem.membershipCode = Math.floor(100000 + Math.random() * 900000).toString()
				}
				currentStore.push(newItem)
				await saveToLocal()
				q.insertData = null;
				return cb({ data: [newItem], error: null });
			}

			if (q.updateData) {
				const idx = currentStore.findIndex((r: any) => {
					if (!q.where) return false
					return r[q.where.field] === q.where.val
				})
				if (idx !== -1) {
					currentStore[idx] = { ...currentStore[idx], ...q.updateData, updatedAt: new Date() }
					await saveToLocal()
					q.updateData = null;
					return cb({ data: [currentStore[idx]], error: null });
				}
				q.updateData = null;
				return cb({ data: null, error: null });
			}

			// read multi
			if (q.where) {
				const items = currentStore.filter((r: any) => r[q.where.field] === q.where.val);
				return cb({ data: items, error: null })
			}
			let resData = [...currentStore];
			// basic order support for the mock client
			if (q.orderBy) {
				resData.sort((a, b) => {
					const valA = new Date(a[q.orderBy.column]).getTime() || 0;
					const valB = new Date(b[q.orderBy.column]).getTime() || 0;
					return q.orderBy.ascending ? valA - valB : valB - valA;
				});
			}
			const res = { data: resData, error: null }
			return cb(res)
		}

		return chain
	}

	supabaseInstance = {
		from: (tableName: string) => makeChain(tableName as TableName),
		// helper for direct access in tests
		__internal: { stores }
	}

	// Listen for changes from other tabs (local storage syncing)
	if (typeof window !== 'undefined') {
		window.addEventListener('storage', (e) => {
			if (e.key === 'donerhaus_mock_db') {
				loadFromLocal();
			}
		});
	}
}

export const supabase = supabaseInstance;
