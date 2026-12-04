(function () {
  'use strict';
  const specialty = 'national_junior_grammar';
  const endpoint = '/three-api/' + specialty + '/rpc';
  let phone = '', busy = false;
  const $ = id => document.getElementById(id);
  async function request(action, payload = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload: { ...payload, specialty } }),
        signal: controller.signal
      });
      let data;
      try { data = await response.json(); }
      catch (_) { throw new Error('登录服务暂未接通，请联系老师。'); }
      if (!response.ok || !data.ok) {
        const error = new Error(data.msg || data.message || '登录验证失败，请重试。');
        error.status = response.status;
        throw error;
      }
      return data;
    } catch (error) {
      if (error.name === 'AbortError') throw new Error('连接超时，请重试。');
      if (error instanceof TypeError) throw new Error('无法连接登录服务，请检查网络后重试。');
      throw error;
    } finally { clearTimeout(timer); }
  }
  function message(text) { $('phoneLoginMessage').textContent = text; }
  function setBusy(value) {
    busy = value;
    $('phoneLoginSubmit').disabled = value;
    $('loginPhone').disabled = value;
    $('phoneLoginSubmit').textContent = value ? '正在验证…' : '登录并开始训练';
  }
  function unlock(value) {
    if (!/^1[3-9]\d{9}$/.test(String(value || ''))) throw new Error('登录服务返回的账号无效，请重试。');
    phone = String(value);
    window.initApp();
    $('accountPhone').textContent = phone.slice(0, 3) + '****' + phone.slice(-4);
    $('phoneLogin').hidden = true;
    document.body.classList.remove('access-locked');
  }
  async function logout() {
    if (busy) return;
    busy = true;
    $('logoutAccount').disabled = true;
    try { await request('student_logout'); location.reload(); }
    catch (error) { $('accountMessage').textContent = error.message; busy = false; $('logoutAccount').disabled = false; }
  }
  window.GrammarAccess = {
    get authenticated() { return !!phone; },
    get phone() { return phone; },
    storageKey(key) { return key + ':phone:' + phone; }
  };
  async function init() {
    $('phoneLoginForm').addEventListener('submit', async event => {
      event.preventDefault();
      if (busy) return;
      const value = $('loginPhone').value.trim();
      if (!/^1[3-9]\d{9}$/.test(value)) { message('请输入有效的11位手机号。'); return; }
      message(''); setBusy(true);
      try { const data = await request('student_login', { phone: value }); unlock(data.phone); }
      catch (error) { message(error.message); }
      finally { setBusy(false); }
    });
    $('logoutAccount').addEventListener('click', logout);
    setBusy(true); message('正在检查登录状态…');
    try { const data = await request('student_session'); unlock(data.phone); message(''); }
    catch (error) { message(error.status === 401 ? '' : error.message); }
    finally { setBusy(false); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
