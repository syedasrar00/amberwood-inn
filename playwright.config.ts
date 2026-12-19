import {defineConfig} from '@playwright/test';
const live=process.env.E2E_SUPABASE==='1';
const port=Number(process.env.E2E_PORT||3100);
const origin='http://localhost:'+port;
export default defineConfig({
 testDir:'./tests/e2e',
 use:{baseURL:origin,browserName:'chromium'},
 webServer:process.env.E2E_USE_RUNNING_SERVER==='1'?undefined:{command:'npm run dev -- --port '+port,url:origin,timeout:120000,reuseExistingServer:false,env:live?{}:{NEXT_PUBLIC_SUPABASE_URL:'',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'',SUPABASE_SECRET_KEY:''}},
});

