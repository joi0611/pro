(function(){
 'use strict';
 const specialty='national_junior_word_choice',endpoint='/three-api/'+specialty+'/rpc';
 let phone='',busy=false,booted=false,checking=false;
 const $=id=>document.getElementById(id);
 async function request(action,payload={}){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{const response=await fetch(endpoint,{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,payload:{...payload,specialty}}),signal:controller.signal});let data;
   try{data=await response.json()}catch{throw Error('登录服务尚未接通，请联系老师。')}
   if(!response.ok||!data.ok){const e=Error(data.msg||data.message||'验证未通过，请重试。');e.status=response.status;throw e}return data;
  }catch(e){if(e.name==='AbortError')throw Error('连接超时，请重试。');if(e instanceof TypeError)throw Error('无法连接登录服务，请检查网络后重试。');throw e}finally{clearTimeout(timer)}
 }
 function message(text){$('phoneLoginMessage').textContent=text||''}
 function setBusy(value){busy=value;$('loginPhone').disabled=value;$('phoneLoginSubmit').disabled=value;$('phoneLoginSubmit').textContent=value?'正在验证…':'登录并开始训练'}
 async function loadScript(src){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=()=>reject(Error('训练页面加载失败，请刷新重试。'));document.body.append(script)})}
 async function unlock(value){
  if(!/^1[3-9]\d{9}$/.test(String(value||'')))throw Error('登录服务返回账号无效，请重试。');
  if(booted){location.reload();return}
  phone=String(value);
  try{await loadScript('training-app.js?v=20261208-phone1');await loadScript('mobile-training.js?v=20261208-phone1');booted=true}
  catch(e){phone='';message(e.message);$('phoneLoginSubmit').textContent='刷新后重试';$('phoneLoginSubmit').disabled=true;throw e}
  $('accountPhone').textContent=phone.slice(0,3)+'****'+phone.slice(-4);$('phoneLogin').hidden=true;document.body.classList.remove('access-locked');
 }
 function lock(text){phone='';$('phoneLogin').hidden=false;document.body.classList.add('access-locked');message(text);setBusy(false);try{closeInlinePosPanel();closePopovers();document.getElementById('transformModal').classList.remove('show')}catch(_){} }
 window.WordChoiceAccess={get authenticated(){return !!phone},get phone(){return phone},storageKey(key){if(!phone)throw Error('请先登录');return key+':phone:'+phone}};
 async function checkSession(){if(!phone||checking||busy)return;checking=true;try{const data=await request('student_session');if(data.phone!==phone)lock('登录账号已改变，请重新登录。')}catch(e){if(e.status===401)lock('登录已过期或授权已停用，请重新登录。');else $('accountMessage').textContent='暂时无法检查登录状态'}finally{checking=false}}
 async function init(){
  $('phoneLoginForm').addEventListener('submit',async e=>{e.preventDefault();if(busy)return;const value=$('loginPhone').value.trim();if(!/^1[3-9]\d{9}$/.test(value)){message('请输入有效的11位手机号。');return}message('');setBusy(true);try{await unlock((await request('student_login',{phone:value})).phone)}catch(e){message(e.message)}finally{setBusy(false)}});
  $('logoutAccount').addEventListener('click',async()=>{if(busy)return;busy=true;$('logoutAccount').disabled=true;try{await request('student_logout');location.reload()}catch(e){$('accountMessage').textContent=e.message;busy=false;$('logoutAccount').disabled=false}});
  setBusy(true);message('正在检查登录状态…');try{await unlock((await request('student_session')).phone);message('')}catch(e){message(e.status===401?'':e.message)}finally{setBusy(false)}
  window.addEventListener('focus',checkSession);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkSession()});setInterval(checkSession,60000);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
