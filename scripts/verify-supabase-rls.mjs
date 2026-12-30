#!/usr/bin/env node
/**
 * LANDX Phase 3 Live Supabase & RLS Security Verification Script
 *
 * Run once .env.local is configured and migrations 0001..0009 are applied:
 *   node scripts/verify-supabase-rls.mjs
 *
 * Optionally pass test credentials via env vars (never hardcoded):
 *   TEST_USER_A_EMAIL, TEST_USER_A_PASSWORD, TEST_USER_B_EMAIL, TEST_USER_B_PASSWORD
 */

import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  const map = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    map[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim();
  }
  return map;
}

const envLocal = loadEnvFile(path.resolve(process.cwd(), '.env.local'));
const url = process.env.VITE_SUPABASE_URL || envLocal.VITE_SUPABASE_URL;
const anonKey =
  process.env.VITE_SUPABASE_ANON_KEY ||
  envLocal.VITE_SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  envLocal.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!url || !anonKey) {
  console.error('❌ Missing VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or VITE_SUPABASE_PUBLISHABLE_KEY).');
  console.error('   Create .env.local from .env.example and re-run this script.');
  process.exit(1);
}

const anonClient = createClient(url, anonKey, { auth: { persistSession: false } });

async function run() {
  console.log(`Testing live Supabase project: ${new URL(url).host}`);

  // 1. Public geographical read check
  const geoRes = await anonClient.from('geo_nodes').select('slug', { count: 'exact' });
  if (geoRes.error) throw new Error(`geo_nodes query failed: ${geoRes.error.message}`);
  console.log(`✅ Public geo_nodes readable (${geoRes.count} rows)`);

  // 2. Unauthenticated access must return 0 rows or fail on private tables
  const privateChecks = [
    'property_private_details',
    'property_documents',
    'enquiries',
    'watchlists',
    'audit_logs',
    'data_import_jobs',
  ];

  for (const table of privateChecks) {
    const res = await anonClient.from(table).select('*').limit(5);
    const leaked = (res.data ?? []).length;
    if (leaked > 0) {
      throw new Error(`SECURITY FAILURE: anon user read ${leaked} row(s) from ${table}`);
    }
    console.log(`✅ Anon isolation verified on ${table} (0 rows exposed)`);
  }

  // 3. Verify unauthenticated user cannot inject admin role or approve observations
  const rpcRoleErr = await anonClient.rpc('fn_request_seller_role', {
    p_requested_role: 'admin',
  });
  if (!rpcRoleErr.error) {
    throw new Error('SECURITY FAILURE: anon caller was allowed to request admin role');
  }
  console.log('✅ Unauthenticated / admin role escalation RPC blocked');

  const userAEmail = process.env.TEST_USER_A_EMAIL;
  const userAPass = process.env.TEST_USER_A_PASSWORD;
  if (userAEmail && userAPass) {
    const userClient = createClient(url, anonKey, { auth: { persistSession: false } });
    const loginRes = await userClient.auth.signInWithPassword({
      email: userAEmail,
      password: userAPass,
    });
    if (loginRes.error || !loginRes.data.user) {
      throw new Error(`User A login failed: ${loginRes.error?.message}`);
    }
    console.log(`✅ User A authenticated (${loginRes.data.user.email})`);

    // Attempt self-escalation to admin directly on user_roles
    const selfAdmin = await userClient.from('user_roles').insert({
      user_id: loginRes.data.user.id,
      role: 'admin',
    });
    if (!selfAdmin.error) {
      throw new Error('SECURITY FAILURE: User A self-inserted admin into user_roles!');
    }
    console.log('✅ Direct user_roles admin self-escalation rejected by RLS');
  } else {
    console.log('ℹ️  Set TEST_USER_A_EMAIL & TEST_USER_A_PASSWORD to run authenticated RLS escalation checks.');
  }

  console.log('\nAll executed live Supabase & RLS checks passed.');
}

run().catch((err) => {
  console.error('❌ Verification failed:', err.message);
  process.exit(1);
});
