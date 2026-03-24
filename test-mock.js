const stores = { Customer: [] };

const saveToLocal = () => {
    // console.log("saved", stores)
};
const genId = (p) => p + Math.random();

const makeChain = (table) => {
    const tableStore = stores[table];
    const q = { where: null, updateData: null, insertData: null, orderBy: null };
    const chain = {};

    chain.select = () => chain;
    chain.eq = (field, val) => {
        q.where = { field, val };
        return chain;
    };
    chain.insert = (data) => {
        q.insertData = Array.isArray(data) ? data[0] : data;
        return chain;
    };
    chain.single = async () => {
        if (q.updateData) {
            const idx = tableStore.findIndex(r => q.where && r[q.where.field] === q.where.val);
            if (idx !== -1) {
                tableStore[idx] = { ...tableStore[idx], ...q.updateData };
                saveToLocal();
                return { data: tableStore[idx], error: null };
            }
            return { data: null, error: { message: 'not found' } };
        }
        if (q.insertData) {
            const newItem = { id: genId(table), ...q.insertData };
            tableStore.push(newItem);
            saveToLocal();
            return { data: newItem, error: null };
        }
        if (q.where) {
            const item = tableStore.find((r) => r[q.where.field] === q.where.val) || null;
            return { data: item, error: null };
        }
        return { data: null, error: null };
    };
    return chain;
};

const supabase = {
    from: (t) => makeChain(t)
};

async function test() {
    console.log("Insert 1");
    const t1 = await supabase.from("Customer").insert([{ name: "A", phone: "1" }]).select().single();
    console.log("Result 1:", t1);

    console.log("Check 2");
    const ex = await supabase.from("Customer").select().eq("phone", "2").single();
    console.log("Existing 2:", ex);

    console.log("Insert 2");
    const t2 = await supabase.from("Customer").insert([{ name: "B", phone: "2" }]).select().single();
    console.log("Result 2:", t2);

    console.log("Final DB:", stores.Customer);
}
test();
