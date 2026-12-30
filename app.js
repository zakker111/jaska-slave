// Render the command tables from the compressed data, and close the mobile menu on tap.
(function(){
  document.querySelectorAll('#nav a').forEach(function(a){a.addEventListener('click',function(){document.body.classList.remove('nav-open');});});
  var root=document.getElementById('cmd-root');
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function badge(m){return m?'<span class="badge master">Master only</span>':'<span class="badge guest">Guest allowed</span>';}
  function render(data){
    var h='';
    data.sections.forEach(function(sec){
      h+='<h3>'+esc(sec.t)+'</h3><p class="muted">'+sec.rows.length+' commands.</p><div class="table-wrap"><table class="cmds"><thead><tr><th>Command form</th><th>What it does</th><th>Example you type</th><th>Who</th></tr></thead><tbody>';
      sec.rows.forEach(function(r){h+='<tr><td><code>'+esc(r[0])+'</code></td><td>'+esc(r[1])+'</td><td><code class="ex">'+esc(r[2])+'</code></td><td>'+badge(r[3])+'</td></tr>';});
      h+='</tbody></table></div>';
    });
    var m=data.all.filter(function(r){return r[3];});
    h+='<h3 id="commands-master-only">Master-only commands (all)</h3><p class="muted">'+m.length+' of the '+data.all.length+' commands are Master only. Guests get music and chat only, and no private data. Read commands are often Master only because their answers hold private home data.</p><div class="table-wrap"><table class="cmds compact"><thead><tr><th>Master-only command</th><th>What it does</th><th>Example</th></tr></thead><tbody>';
    m.forEach(function(r){h+='<tr><td><code>'+esc(r[0])+'</code></td><td>'+esc(r[1])+'</td><td><code class="ex">'+esc(r[2])+'</code></td></tr>';});
    h+='</tbody></table></div>';
    root.innerHTML=h;
  }
  function load(names,done){
    if(!names.length){done();return;}
    var s=document.createElement('script'); s.src=names[0];
    s.onload=function(){load(names.slice(1),done);};
    s.onerror=function(){root.innerHTML='<p class="muted">Could not load the command list.</p>';};
    document.head.appendChild(s);
  }
  if(!root) return;
  if(!window.DecompressionStream){root.innerHTML='<p class="muted">This browser cannot show the compressed command list.</p>';return;}
  load(['cmds-1.js','cmds-2.js','cmds-3.js','cmds-4.js'],function(){
    try{
      var b64=(window.SLAVE_PARTS||[]).join('');
      var bin=atob(b64),u=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
      new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text().then(function(t){render(JSON.parse(t));}).catch(function(){root.innerHTML='<p class="muted">Could not load the command list.</p>';});
    }catch(e){root.innerHTML='<p class="muted">Could not load the command list.</p>';}
  });

  // Models section: make Ollama clear (heading, caption, column name, explainer card).
  (function(){
    var heads=document.querySelectorAll('section h2');
    for(var i=0;i<heads.length;i++){
      if(heads[i].textContent.trim()!=='Models') continue;
      var sec=heads[i].closest('section'); if(!sec || sec.dataset.ollamaFixed) return;
      sec.dataset.ollamaFixed='1';
      var cap=document.createElement('p');
      var h3=document.createElement('h3'); h3.textContent='Five local models, run by Ollama';
      cap.textContent='These five models are Ollama models. Ollama runs them on this laptop. The list is small on purpose. Each model has one clear job.';
      var firstP=sec.querySelector('p');
      if(firstP && /Ollama/.test(firstP.textContent)){ firstP.replaceWith(h3,cap); }
      else if(firstP){ firstP.parentNode.insertBefore(h3,firstP); firstP.parentNode.insertBefore(cap,firstP); }
      var th=sec.querySelector('table thead th'); if(th) th.textContent='Ollama model';
      var wrap=sec.querySelector('.table-wrap');
      if(wrap){
        var card=document.createElement('div'); card.className='card wide';
        card.innerHTML='<h3>What Ollama is</h3><p>Ollama is the free program that runs AI models on the laptop. It keeps the model files on disk, loads one into RAM when a question needs it, and frees it later. It listens only inside the laptop, and nothing reaches the cloud.</p><p>To see and manage them: <code>ollama list</code> shows the models on disk. The commands <code>model_usage</code> and <code>model_sizes</code> show real use and size, and <code>model_unload</code> shows the real loaded state and unloads a model. Only the small 0.5b is always loaded, to keep answers fast.</p>';
        wrap.parentNode.insertBefore(card, wrap.nextSibling);
      }
      return;
    }
  })();
})();
