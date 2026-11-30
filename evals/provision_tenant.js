const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:5000/api/v1';

async function main() {
    console.log('[*] Step 2: Registering a brand new user (Zero seeded data)...');
    const userPayload = {
        name: 'FlowOps Eval Admin',
        email: `eval_admin_${Date.now()}@flowops.internal`,
        password: process.env.EVAL_PASSWORD || 'dummy_eval_password_1234!'
    };

    const regRes = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userPayload)
    });
    const regData = await regRes.json();
    if (!regData.success) {
        throw new Error('Registration failed: ' + JSON.stringify(regData));
    }
    console.log('    [✓] Registered user:', regData.data.user.email);

    console.log('[*] Signing in as fresh user...');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: userPayload.email,
            password: userPayload.password
        })
    });
    const loginData = await loginRes.json();
    if (!loginData.success) {
        throw new Error('Login failed: ' + JSON.stringify(loginData));
    }
    const token = loginData.data.token;
    const user = loginData.data.user;
    console.log('    [✓] JWT Access Token acquired successfully');

    const authHeaders = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'x-workspace-slug': 'workspace-1'
    };

    console.log('[*] Creating fresh AI Gateway Route (gemini-gateway)...');
    const apiPayload = {
        name: 'FlowOps Gemini Gateway',
        slug: 'gemini-gateway',
        baseUrl: 'https://generativelanguage.googleapis.com',
        fallbackProviders: 'gemini,openai-compatible',
        retryCount: 2,
        smartRoutingEnabled: true,
        routingStrategy: 'cost-optimized'
    };

    const apiRes = await fetch(`${BASE_URL}/apis`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(apiPayload)
    });
    const apiData = await apiRes.json();
    if (!apiData.success) {
        throw new Error('API Route creation failed: ' + JSON.stringify(apiData));
    }
    const api = apiData.data.api;
    console.log(`    [✓] API Route created: ${api.name} (id: ${api.id}, slug: ${api.slug})`);

    console.log('[*] Generating fresh Master API Key...');
    const keyRes = await fetch(`${BASE_URL}/keys`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
            apiId: api.id,
            name: 'Master Eval Key'
        })
    });
    const keyRespData = await keyRes.json();
    if (!keyRespData.success) {
        throw new Error('Key generation failed: ' + JSON.stringify(keyRespData));
    }
    const keyData = keyRespData.data.key;
    const rawApiKey = keyRespData.data.rawKey;
    console.log(`    [✓] Master API Key generated: ${rawApiKey} (id: ${keyData.id})`);

    const tenantConfig = {
        user: {
            id: user.id,
            email: user.email,
            name: user.name
        },
        token,
        api: {
            id: api.id,
            name: api.name,
            slug: api.slug,
            baseUrl: api.baseUrl
        },
        apiKey: {
            id: keyData.id,
            rawKey: rawApiKey,
            keyPrefix: keyData.keyPrefix
        },
        endpoints: {
            gatewayUrl: 'http://localhost:5000/v1/chat/completions',
            apiUrl: 'http://localhost:5000/api/v1'
        }
    };

    const outPath = path.resolve(__dirname, 'tenant_config.json');
    fs.writeFileSync(outPath, JSON.stringify(tenantConfig, null, 2), 'utf-8');
    console.log(`\n[✓] Fresh Tenant Provisioning Complete: Saved to ${outPath}`);
}

main().catch(err => {
    console.error('[!] Provisioning failed:', err.message);
    process.exit(1);
});
