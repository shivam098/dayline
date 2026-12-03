(() => {
  const status=document.getElementById('status'), retry=document.getElementById('retry'), open=document.getElementById('open');
  let busy=false;
  function target(value) {
    if(typeof value!=='string')return null;
    try {
      const u=new URL(value);
      return u.protocol==='https:' && /^[a-z0-9-]+\.trycloudflare\.com$/.test(u.hostname) && u.hostname!=='api.trycloudflare.com' && u.origin===value && !u.port ? u.origin : null;
    } catch {return null;}
  }
  async function json(url) {
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8000);
    try {
      const r=await fetch(url,{signal:ctrl.signal,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
      if(!r.ok)throw Error('Desk did not answer');
      return await r.json();
    } finally {clearTimeout(timer);}
  }
  async function check() {
    if(busy)return;
    busy=true;retry.disabled=true;open.hidden=true;open.removeAttribute('href');
    status.textContent='Checking the current Dayline desk…';
    try {
      const pointer=await json('link.json?t='+Date.now());
      const host=target(pointer.url);
      if(pointer.app!=='dayline' || !host)throw Error('No current desk');
      const health=await json(host+'/api/link-status?t='+Date.now());
      if(health.app!=='dayline'||health.ok!==true)throw Error('Not the Dayline desk');
      open.href=host+'/';open.hidden=false;
      status.textContent='Dayline is online. Opening your briefing…';
      window.location.replace(open.href);
    } catch {
      status.textContent='The live desk could not be reached. The host may be asleep or its connection may be restarting. Check again in a moment.';
    } finally {retry.disabled=false;busy=false;}
  }
  retry.addEventListener('click',check);
  window.addEventListener('online',check);
  check();
})();
