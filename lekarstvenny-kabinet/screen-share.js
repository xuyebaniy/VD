/* Presentation helper. Screensharing to TV is initiated by the phone/OS, not the PWA browser. */
(function(){
 'use strict';
 const EMBED=new URLSearchParams(location.search).has('embed');
 if(EMBED){
   document.documentElement.classList.add('mc-embedded');
   // Two windows on the SAME computer/browser share localStorage. Mirrored projection updates live.
   window.addEventListener('storage',ev=>{
     if(ev.key!=='adherence65_offline_demo_v6'||!ev.newValue)return;
     try {
       const fresh=JSON.parse(ev.newValue);
       if(fresh?.version===6 && Array.isArray(fresh.medications) && typeof state!=='undefined'){
         state=fresh;
         if(typeof ui!=='undefined'){ui.modal=null;ui.showMore=false;}
         if(typeof render==='function')render();
       }
     }catch(err){console.warn('Экран презентации: обновление данных не применено',err)}
   });
   return;
 }
 const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/><path d="m9 10 3-3 3 3m-3-3v7"/></svg>';
 const btn=document.createElement('button');btn.className='mc-screen-trigger';btn.type='button';btn.setAttribute('aria-label','На экран: демонстрация на ПК или ТВ');btn.setAttribute('title','Показать приложение на ПК или ТВ');btn.innerHTML=icon;
 document.body.appendChild(btn);
 let overlay=null;
 const shareUrl=new URL('./present.html',location.href).href;
 function os(){const ua=navigator.userAgent||'';if(/iPad|iPhone|iPod/i.test(ua))return 'ios';if(/Android/i.test(ua))return 'android';if(/Macintosh/i.test(ua))return 'mac';return 'pc';}
 function instructions(){const kind=os();
  if(kind==='ios')return ['Убедитесь, что iPhone и телевизор или Mac поддерживают AirPlay и находятся в одной сети Wi-Fi.','Откройте «Пункт управления» на iPhone.','Нажмите «Повтор экрана» и выберите телевизор или Mac.','Вернитесь в приложение и показывайте его работу на большом экране.'];
  if(kind==='android')return ['Убедитесь, что телевизор или адаптер поддерживает трансляцию экрана (Google Cast / Smart View / Miracast — зависит от телефона).','Откройте панель быстрых настроек телефона.','Выберите «Трансляция экрана», «Smart View» или «Беспроводной дисплей».','Выберите доступный экран и вернитесь в приложение.'];
  if(kind==='mac')return ['Подключите Mac к телевизору по HDMI или через AirPlay.','При необходимости включите «Повтор видеовыхода» в настройках дисплеев.','Нажмите ниже «Открыть экран презентации» и разверните его на телевизоре.'];
  return ['Подключите компьютер к телевизору через HDMI или используйте функцию проецирования Windows (Win + P / Win + K).','Нажмите «Открыть экран презентации» и переместите новое окно на телевизор.','Разверните окно на весь экран и управляйте приложением с компьютера.'];
 }
 function close(){if(!overlay)return;overlay.remove();overlay=null;btn.focus();}
 function open(){if(overlay){close();return;}
  overlay=document.createElement('div');overlay.className='mc-screen-backdrop';
  overlay.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="mcScreenTitle" class="mc-screen-dialog"><div class="mc-screen-tag">ДЕМОНСТРАЦИЯ ПРОЕКТА</div><h2 id="mcScreenTitle">Показать кабинет на большом экране</h2><p>Для конференции, встречи или демонстрации работающего PWA.</p><div class="mc-screen-actions"><button type="button" class="mc-screen-primary" data-screen-action="open">Открыть экран презентации ↗</button><button type="button" class="mc-screen-secondary" data-screen-action="copy">Скопировать ссылку для ПК или ТВ</button>${navigator.share?'<button type="button" class="mc-screen-secondary" data-screen-action="share">Отправить ссылку</button>':''}</div><div class="mc-screen-help"><h3>Как транслировать именно телефон</h3><ol>${instructions().map(x=>'<li>'+x+'</li>').join('')}</ol></div><p class="mc-screen-note">Важно: браузер не может самостоятельно включить системный повтор экрана. При трансляции iPhone/Android все действия на телефоне видны на ТВ. По отдельной ссылке на другом устройстве приложение открывается самостоятельно без синхронизации; на двух окнах одного компьютера демоданные синхронизируются.</p><div class="mc-screen-actions"><button type="button" class="mc-screen-close" data-screen-action="close">Закрыть</button></div></section>`;
  overlay.addEventListener('click',async e=>{
    if(e.target===overlay){close();return;}
    const a=e.target.closest('[data-screen-action]')?.dataset.screenAction;if(!a)return;
    if(a==='close'){close();return;}
    if(a==='open'){
      const w=window.open(shareUrl,'_blank');
      if(w){try{w.opener=null}catch(_){} }
      else{try{location.href=shareUrl}catch(_){} }close();return;
    }
    if(a==='copy'){
      try{await navigator.clipboard.writeText(shareUrl);message('Ссылка на экран презентации скопирована');}
      catch(_){const temp=document.createElement('textarea');temp.value=shareUrl;document.body.append(temp);temp.select();try{document.execCommand('copy');message('Ссылка скопирована');}catch(e){message(shareUrl);}temp.remove();}return;
    }
    if(a==='share'){
      try{await navigator.share({title:'Лекарственный кабинет пациента — презентация',url:shareUrl});}catch(e){}return;
    }
  });
  document.body.appendChild(overlay);
  const closeBtn=overlay.querySelector('[data-screen-action="close"]');closeBtn?.focus();
 }
 function message(text){let old=document.querySelector('.mc-screen-toast');old?.remove();const toast=document.createElement('div');toast.className='mc-screen-toast';toast.setAttribute('role','status');toast.textContent=text;document.body.append(toast);window.setTimeout(()=>toast.remove(),3500);}
 btn.addEventListener('click',open);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay)close()});
})();
