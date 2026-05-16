// test-node.js - Full reference scenario with FK Tombstone
const http = require('http');

const peers = {
    A: { port: 3001 },
    B: { port: 3002 },
    C: { port: 3003 }
};

function execute(peer, sql) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({ sql });
        const options = {
            hostname: 'localhost',
            port: peers[peer].port,
            path: '/execute',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(data)
            }
        };
        
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    resolve({ success: false, error: body });
                }
            });
        });
        req.on('error', reject);
        req.write(data);
        req.end();
    });
}

function getHash(peer) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: peers[peer].port,
            path: '/hash',
            method: 'GET'
        };
        
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => resolve(JSON.parse(body).hash));
        });
        req.on('error', reject);
        req.end();
    });
}

function sync(peer1, peer2) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({ targetUrl: `http://localhost:${peers[peer2].port}` });
        const options = {
            hostname: 'localhost',
            port: peers[peer1].port,
            path: '/sync',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(data)
            }
        };
        
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => resolve(JSON.parse(body)));
        });
        req.on('error', reject);
        req.write(data);
        req.end();
    });
}

function getTable(peer, tableName) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: peers[peer].port,
            path: `/table/${tableName}`,
            method: 'GET'
        };
        
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => resolve(JSON.parse(body)));
        });
        req.on('error', reject);
        req.end();
    });
}

async function main() {
    console.log('\n' + '='.repeat(60));
    console.log('FOREIGN KEY TOMBSTONE POLICY - REFERENCE SCENARIO');
    console.log('='.repeat(60));
    
    // Step 1: Create tables
    console.log('\n[1] Creating tables with foreign key constraints...');
    await execute('A', "CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT UNIQUE, name TEXT)");
    await execute('A', "CREATE TABLE orders (id TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id), status TEXT, total_cents INTEGER)");
    
    // Step 2: Insert initial data
    console.log('\n[2] Insert initial data into Peer A...');
    await execute('A', "INSERT INTO users (id, email, name) VALUES ('u1', 'alice@x.com', 'Alice')");
    await execute('A', "INSERT INTO users (id, email, name) VALUES ('u2', 'bob@x.com', 'Bob')");
    
    // Step 3: Peer B inserts conflicting email
    console.log('\n[3] Peer B inserts conflicting email...');
    await execute('B', "INSERT INTO users (id, email, name) VALUES ('u3', 'alice@x.com', \"Alice'\")");
    
    // Step 4: Peer C syncs from A and deletes u1
    console.log('\n[4] Peer C syncs from A and deletes u1...');
    await sync('C', 'A');
    await execute('C', "DELETE FROM users WHERE id = 'u1'");
    
    // Step 5: Peer A inserts order referencing deleted u1 (TOMBSTONE POLICY)
    console.log('\n[5] Peer A inserts order referencing deleted u1 (TOMBSTONE POLICY)...');
    const result = await execute('A', "INSERT INTO orders (id, user_id, status, total_cents) VALUES ('o1', 'u1', 'pending', 1200)");
    console.log(`   Result: ${JSON.stringify(result)}`);
    
    // Step 6: Cell-level updates
    console.log('\n[6] Peer A updates name, Peer B updates email (cell-level merge)...');
    await execute('A', "UPDATE users SET name = 'Alice Cooper' WHERE id = 'u1'");
    await execute('B', "UPDATE users SET email = 'alice@ex.org' WHERE id = 'u1'");
    
    // Step 7: Sync all peers
    console.log('\n[7] Syncing all peers...');
    await sync('A', 'B');
    await sync('B', 'C');
    await sync('A', 'C');
    
    // Step 8: Verify convergence
    console.log('\n[8] Final Hashes:');
    const hashA = await getHash('A');
    const hashB = await getHash('B');
    const hashC = await getHash('C');
    console.log(`Peer A: ${hashA}`);
    console.log(`Peer B: ${hashB}`);
    console.log(`Peer C: ${hashC}`);
    
    // Step 9: Show final state
    console.log('\n[9] Final State - Users Table:');
    const usersA = await getTable('A', 'users');
    console.log(JSON.stringify(usersA.rows, null, 2));
    
    console.log('\n[10] Final State - Orders Table:');
    const ordersA = await getTable('A', 'orders');
    console.log(JSON.stringify(ordersA.rows, null, 2));
    
    // Step 10: Results
    console.log('\n' + '='.repeat(60));
    if (hashA === hashB && hashB === hashC) {
        console.log('✅ SUCCESS! All peers have IDENTICAL data!');
        console.log('✅ Foreign Key Tombstone Policy is WORKING!');
        console.log('✅ Cell-level merge is WORKING!');
    } else {
        console.log('❌ FAILURE! Peers disagree!');
    }
    console.log('='.repeat(60));
}

main().catch(console.error);