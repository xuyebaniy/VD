/* Install workflow for browsers that support beforeinstallprompt and iOS manual setup. */
(function () {
  'use strict';
  var deferredPrompt = null;
  var hideForSession = false;
  var installed = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  if (installed) document.documentElement.classList.add('pwa-standalone');
  function isIOS(){ return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function esc(s){return String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));}
  function setBanner(){
    var b=document.getElementById('pwaInstallBanner');
    if (b) b.hidden=Boolean(installed||hideForSession);
  }
  function dialog(){
    var prev=document.getElementById('pwaInstallDialogRoot'); if(prev)prev.remove();
    var ios=isIOS(), online=location.protocol==='https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    var steps=online ?
      (ios?['Откройте эту страницу в Safari.','Нажмите кнопку «Поделиться» (квадрат со стрелкой).','Выберите «На экран Домой» и подтвердите добавление.']:
       ['Откройте страницу в Chrome или Edge.','Откройте меню браузера (⋮ или …).','Выберите «Установить приложение» или «Добавить на главный экран».']) :
      ['Откройте общедоступную ссылку приложения, которая начинается с https://.','В браузере выберите «Установить» или «Добавить на главный экран».'];
    var wrap=document.createElement('div');wrap.id='pwaInstallDialogRoot';wrap.className='pwa-install-overlay';
    wrap.innerHTML='<div class="pwa-install-dialog" role="dialog" aria-modal="true" aria-labelledby="pwaDialogTitle"><h2 id="pwaDialogTitle">Как установить лекарственный кабинет</h2><p>После установки приложение появится на главном экране телефона и сможет открываться без интернета после первого посещения.</p><ol>'+steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><button type="button" class="pwa-install-btn" id="pwaDialogClose">Понятно</button></div>';
    wrap.addEventListener('click',e=>{if(e.target===wrap)wrap.remove()});document.body.append(wrap);
    wrap.querySelector('#pwaDialogClose').addEventListener('click',()=>wrap.remove());
    wrap.querySelector('#pwaDialogClose').focus();
  }
  async function install(){
    if (installed) return;
    if (!deferredPrompt){ dialog(); return; }
    var ev=deferredPrompt;deferredPrompt=null;
    try{
      await ev.prompt();
      var choice=await ev.userChoice;
      if (choice && choice.outcome==='accepted') {hideForSession=true;setBanner();}
    }catch(e){console.info('Установка: браузер предлагает ручной способ',e);dialog();}
  }
  function showInstallUi(){
    if(document.getElementById('pwaInstallBanner')) return;
    var side=document.querySelector('.side-foot');
    if(side){var d=document.createElement('button');d.type='button';d.className='pwa-install-btn pwa-install-desktop';d.textContent='↓ Установить приложение';d.setAttribute('data-pwa-install','');side.appendChild(d);}
    var b=document.createElement('div');b.id='pwaInstallBanner';b.className='pwa-install-banner';
    b.innerHTML='<div class="pwa-install-info"><span class="pwa-install-label"><strong>Лекарственный кабинет</strong><small>Добавьте значок на главный экран</small></span><button type="button" class="pwa-install-btn" data-pwa-install>Установить</button></div><button type="button" class="pwa-install-close" aria-label="Скрыть приглашение установить" data-pwa-hide>×</button>';
    document.body.appendChild(b);setBanner();
    document.addEventListener('click', e=>{if(e.target.closest('[data-pwa-install]'))install(); if(e.target.closest('[data-pwa-hide]')){hideForSession=true;setBanner();}});
  }
  window.addEventListener('beforeinstallprompt',function(ev){ev.preventDefault();deferredPrompt=ev;setBanner();});
  window.addEventListener('appinstalled',function(){installed=true;hideForSession=true;document.documentElement.classList.add('pwa-standalone');setBanner();});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',showInstallUi);else showInstallUi();
  if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost' || location.hostname==='127.0.0.1')){
    window.addEventListener('load',function(){navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(function(reg){console.info('[Medication PWA] service worker ready',reg.scope);}).catch(function(err){console.warn('[Medication PWA] offline cache unavailable',err);});});
  }
})();
