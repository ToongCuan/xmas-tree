/* 改树小面板：树形 / 树色 / 闪烁 / 彩球 / 树顶 / 天空 / 地面 / 雪
   用法：TreeEdit.open(meta, onPick)  meta 来自宿主页面的 __xmasMeta()；onPick(path, value) */
(function () {
  var GROUPS = [
    { t: '树形', p: 'tree.style', k: 'tree' },
    { t: '树色', p: 'tree.color', k: 'color' },
    { t: '光效', p: 'tree.fx', k: 'lights' },
    { t: '彩球', p: 'deco.balls', k: 'balls' },
    { t: '树顶', p: 'topper.type', k: 'topper' },
    { t: '光带', p: 'ribbon.type', k: 'ribbon' },
    { t: '天空', p: 'sky.type', k: 'sky' },
    { t: '代码背景', p: 'code.type', k: 'code' },
    { t: '地面', p: 'ground.type', k: 'ground' },
    { t: '雪', p: 'air.snow', k: 'snow' },
    { t: '留言', p: 'title.text', txt: 1 },
    { t: '月亮', p: 'sky.moon', sw: 1 },
    { t: '彗星', p: 'sky.comet', sw: 1 },
    { t: '开场动画', p: 'open.type', k: 'open' },
    { t: '镜头', p: 'cam.type', k: 'cam' },
    { t: '音乐', p: 'music.type', k: 'music' }
  ];

  var css = ''
    + '#teScrim{position:fixed;inset:0;z-index:640;background:rgba(4,2,10,.52);opacity:0;pointer-events:none;transition:opacity .2s}'
    + '#teScrim.on{opacity:1;pointer-events:auto}'
    + '#teSheet{position:fixed;left:50%;right:auto;bottom:0;z-index:641;max-height:88vh;width:100%;max-width:760px;display:flex;flex-direction:column;'
    + 'border-radius:22px 22px 0 0;background:linear-gradient(180deg,#1a1226,#0d0818 65%);'
    + 'box-shadow:0 -18px 46px rgba(0,0,0,.55);border-top:1px solid rgba(255,255,255,.12);'
    + 'transform:translateX(-50%) translateY(103%);transition:transform .28s cubic-bezier(.22,.8,.3,1);padding-bottom:env(safe-area-inset-bottom)}'
    + '#teSheet.on{transform:translateX(-50%) translateY(0)}'
    + '@media (min-width:820px){#teSheet{bottom:18px;border-radius:22px;border:1px solid rgba(255,255,255,.14);max-height:84vh}}'
    + '#teSheet .grab{width:42px;height:4px;border-radius:2px;background:rgba(255,255,255,.28);margin:9px auto 4px;flex:0 0 auto}'
    + '#teSheet .hd{display:flex;align-items:center;justify-content:space-between;padding:4px 18px 10px;flex:0 0 auto}'
    + '#teSheet h2{font:600 18px/1.2 inherit;color:#fff5fb;margin:0;letter-spacing:.4px}'
    + '#teSheet .x{width:30px;height:30px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);'
    + 'color:#fff;font:400 16px/1 inherit;cursor:pointer}'
    + '#teBody{overflow:auto;-webkit-overflow-scrolling:touch;padding:0 18px 20px;flex:1 1 auto}'
    + '#teBody .lb{font:500 12.5px/1 inherit;color:rgba(255,255,255,.5);letter-spacing:1px;margin:14px 0 8px}'
    + '#teBody .row{display:flex;flex-wrap:wrap;gap:7px}'
    + '#teBody .c{padding:11px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.055);'
    + 'color:#f3e9ff;font:500 14px/1 inherit;cursor:pointer;transition:background .15s,border-color .15s,transform .1s}'
    + '#teBody .c:active{transform:scale(.94)}'
    + '#teBody .c.on{background:linear-gradient(135deg,#ff8fc0,#a98bff);border-color:transparent;color:#2a0f28;font-weight:600;'
    + 'box-shadow:0 6px 16px rgba(255,143,192,.3);animation:tePop .18s ease}'
    + '@keyframes tePop{from{transform:scale(.92)}to{transform:scale(1)}}'
    + '#teBody .ti{box-sizing:border-box;width:100%;padding:13px 15px;border-radius:13px;border:1px solid rgba(255,255,255,.16);'
    + 'background:rgba(255,255,255,.06);color:#fff5fb;font:500 13px/1.3 inherit;outline:none}'
    + '#teBody .ti::placeholder{color:rgba(255,255,255,.34)}'
    + '#teToast{position:absolute;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%) translateY(8px);'
    + 'max-width:82%;padding:9px 15px;border-radius:999px;background:rgba(26,14,38,.96);border:1px solid rgba(255,143,192,.28);'
    + 'color:#ffd9ec;font:500 12px/1.45 inherit;text-align:center;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;z-index:9}'
    + '#teToast.on{opacity:1;transform:translateX(-50%) translateY(0)}'
    + '#teBody .hint{font:400 12.5px/1.7 inherit;color:rgba(255,255,255,.42);margin:14px 0 0}';

  var scrim, sheet, body, cur = {}, cb = null, meta = null, built = false, tT = 0;

  function tip(msg) {
    var el = sheet && sheet.querySelector('#teToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(tT);
    tT = setTimeout(function () { el.classList.remove('on'); }, 2600);
  }
  function toastApi(msg) { mount(); tip(msg); }

  function mount() {
    if (built) return;
    built = true;
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    scrim = document.createElement('div'); scrim.id = 'teScrim';
    scrim.addEventListener('click', close);
    sheet = document.createElement('div'); sheet.id = 'teSheet';
    sheet.innerHTML = '<div class="grab"></div><div class="hd"><h2>改树</h2><button class="x" aria-label="关闭">×</button></div><div id="teBody"></div><div id="teToast"></div>';
    sheet.querySelector('.x').addEventListener('click', close);
    body = sheet.querySelector('#teBody');
    document.body.appendChild(scrim);
    document.body.appendChild(sheet);
    body.addEventListener('click', function (ev) {
      var b = ev.target.closest('.c');
      if (!b) return;
      var row = b.parentNode, p = row.getAttribute('data-p'), v = b.getAttribute('data-v');
      if (b.getAttribute('data-txt')) {
        var inp = body.querySelector('#teTxt'), tv = (inp && inp.value || '').trim();
        cur[p] = tv;
        b.textContent = '已应用';
        setTimeout(function () { b.textContent = '应用这句话'; }, 1200);
        try { cb && cb(p, tv); } catch(e) {}
        return;
      }
      if (row.getAttribute('data-sw')) {
        var nv = !(cur[p] === true || cur[p] === 'true');
        cur[p] = nv;
        b.classList.toggle('on', nv);
        b.textContent = nv ? '已开启' : '已关闭';
        try { cb && cb(p, nv); } catch(e) {}
        return;
      }
      row.querySelectorAll('.c').forEach(function (n) { n.classList.remove('on'); });
      b.classList.add('on');
      cur[p] = v;
      try { cb && cb(p, v); } catch(e) {}
      if (p === 'music.type') {
        tip(v === 'off' ? '已关掉音乐' : '「' + b.textContent + '」会随下载的网页一起播放，这里的预览不出声');
      }
    });
  }

  function build() {
    if (!meta) return;
    var html = '';
    GROUPS.forEach(function (g) {
      if (g.txt) {
        var tv = String(cur[g.p] == null ? '' : cur[g.p]).replace(/"/g, '&quot;');
        html += '<div class="lb">' + g.t + '</div><input class="ti" id="teTxt" maxlength="40" placeholder="写一句话挂在树上，留空则不显示" value="' + tv + '">'
          + '<div class="row" style="margin-top:8px" data-p="' + g.p + '"><button class="c" data-txt="1">应用这句话</button></div>';
        return;
      }
      if (g.sw) {
        var on = cur[g.p] === true || cur[g.p] === 'true';
        html += '<div class="lb">' + g.t + '</div><div class="row" data-p="' + g.p + '" data-sw="1">'
          + '<button class="c' + (on ? ' on' : '') + '" data-v="1">' + (on ? '已开启' : '已关闭') + '</button></div>';
        return;
      }
      var list = (meta.lists && g.k && meta.lists[g.k]) || [];
      if (!list.length) return;
      html += '<div class="lb">' + g.t + '</div><div class="row" data-p="' + g.p + '">';
      list.forEach(function (it) {
        var key = it[0], name = it[1] || key;
        var on = String(cur[g.p]) === String(key) ? ' on' : '';
        html += '<button class="c' + on + '" data-v="' + key + '">' + name + '</button>';
      });
      html += '</div>';
    });
    html += '<p class="hint">树形、颜色、光带、挂饰、天空、地面、雪这些改完立刻作用在这棵树上；开场动画、镜头、音乐下载成网页后才播（这里的预览是静止的）。树上的留言就在上面写，留空就不显示。月亮、彗星开着会慢慢移动。</p>';
    body.innerHTML = html;
    var ti = body.querySelector('#teTxt');
    if (ti) ti.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault(); ti.blur();
      var tv = ti.value.trim(); cur['title.text'] = tv;
      try { cb && cb('title.text', tv); } catch(e) {}
    });
  }

  function open(m, onPick) {
    mount();
    meta = m || {};
    cur = (m && m.cur) || {};
    cb = onPick || null;
    build();
    scrim.classList.add('on');
    sheet.classList.add('on');
  }

  function close() {
    if (!built) return;
    scrim.classList.remove('on');
    sheet.classList.remove('on');
  }

  function setCur(p, v) { cur[p] = v; }

  window.TreeEdit = { open: open, close: close, setCur: setCur, tip: toastApi };
})();
