import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {VitePWA} from 'vite-plugin-pwa';

const VERSION='0.9.0-test';
const SHORT_SHA=(process.env.GITHUB_SHA||process.env.CF_PAGES_COMMIT_SHA||'local').slice(0,8);
const BUILT_AT=new Date().toISOString();

export default defineConfig(({mode})=>{
 if(mode!=='staging')throw new Error('Daymark TEST repository refuses non-staging builds. Use npm run build:staging.');
 const isTest=true;
 return {
  base:'./',
  define:{__DAYMARK_VERSION__:JSON.stringify(VERSION),__DAYMARK_BUILD_SHA__:JSON.stringify(SHORT_SHA)},
  plugins:[react(), {
    name:'daymark-staging-build-fingerprint',
    generateBundle(){
      this.emitFile({type:'asset',fileName:'daymark-build.json',source:JSON.stringify({
        app:'daymark',environment:isTest?'staging':'production',version:VERSION,
        sourceBaseline:'0.8.6',commit:SHORT_SHA,builtAt:BUILT_AT,
        includes:['sleep','nutrition','workout','skincare','home-redesign']
      },null,2)+'\n'});
    }
   }, VitePWA({
   registerType:'prompt',
   includeAssets:['icon.svg'],
   manifest:{
    name:isTest?'Daymark TEST — Isolated Environment':'Daymark',
    short_name:isTest?'Daymark TEST':'Daymark',
    description:'Private, offline-first sleep, workouts, skincare, nutrition and lifestyle tracking.',
    theme_color:'#5f4bc0',
    background_color:'#f7f8fc',
    display:'standalone',
    start_url:'./',
    scope:'./',
    icons:[
     {src:'icon-192.png',sizes:'192x192',type:'image/png',purpose:'any maskable'},
     {src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}
    ]
   },
   workbox:{navigateFallback:'index.html',globPatterns:['**/*.{js,css,html,svg,png,webp,woff2}']}
  })]
 };
});
