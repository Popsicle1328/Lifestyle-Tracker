import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(({mode})=>{
 const isTest=mode==='staging';
 return {
  base:'./',
  plugins:[react(), VitePWA({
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
