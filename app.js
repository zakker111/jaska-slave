// Render the command tables from the compressed data, and close the mobile menu on tap.
(function(){
  document.querySelectorAll('#nav a').forEach(function(a){a.addEventListener('click',function(){document.body.classList.remove('nav-open');});});
  var root=document.getElementById('cmd-root'); if(!root||!window.SLAVE_CMDS_GZ) return;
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
  if(window.DecompressionStream){
    var bin=atob(window.SLAVE_CMDS_GZ),u=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text().then(function(t){render(JSON.parse(t));}).catch(function(){root.innerHTML='<p class="muted">Could not load the command list.</p>';});
  } else {
    root.innerHTML='<p class="muted">This browser cannot show the compressed command list.</p>';
  }
})();
