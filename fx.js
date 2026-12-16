document.documentElement.classList.add("js");
function toast(txt,href){let t=document.getElementById('toast');if(!t){t=document.createElement('a');t.id='toast';t.className='toast';document.body.append(t)}
  t.textContent=txt;t.href=href||'#';t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('on')},4200)}
document.addEventListener("DOMContentLoaded",function(){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("vu");io.unobserve(e.target)}})},{threshold:.08});
  document.querySelectorAll("section:not(.hero3) .w>*, .rv").forEach(function(x){if(x.getBoundingClientRect().top>innerHeight){x.classList.add("rv");io.observe(x)}});
  document.addEventListener("pointermove",function(e){var c=e.target.closest&&e.target.closest(".card");if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px")});
  var p=document.createElement("div");p.id="prog";document.body.append(p);
  addEventListener("scroll",function(){var h=document.documentElement;p.style.width=(100*h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight))+"%"},{passive:true});
  var ph=document.getElementById("ph");if(ph)ph.onchange=function(){var f=ph.files[0];if(f)document.getElementById("bg").style.backgroundImage="url("+URL.createObjectURL(f)+")"};
  var h=document.getElementById("heure");if(h)h.oninput=function(){if(window.ST&&ST.setTime)ST.setTime(h.value/100)};
});
