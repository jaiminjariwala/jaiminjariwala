const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
// GitHub selects the variant using its page theme. SVG media queries can follow
// Safari's system preference instead, making a light GitHub page unreadable.
const style=(theme='light')=>`<style>text{font-family:Arial,sans-serif;fill:${theme==='dark'?'#e6edf3':'#24292f'}}.title{fill:#3182ed;font-weight:700}.muted{fill:${theme==='dark'?'#9198a1':'#656d76'}}.border{stroke:${theme==='dark'?'#3d444d':'#d0d7de'};fill:none}</style>`;
const wrap=(w,h,body,theme)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${style(theme)}${body}</svg>`;
// GitHub Linguist colors for the source types counted by language-lines.py.
// https://github.com/github-linguist/linguist/blob/main/lib/linguist/languages.yml
const colors = {
  TypeScript: '#3178c6', CSS: '#663399', Swift: '#F05138', Go: '#00ADD8',
  JavaScript: '#f1e05a', Python: '#3572A5', HTML: '#e34c26', SQL: '#e38c00',
  'C++': '#f34b7d', C: '#555555', 'C#': '#7355dd', 'C/C++ Header': '#555555',
  SCSS: '#c6538c', Sass: '#a53b70', Less: '#1d365d', Vue: '#41b883', Svelte: '#ff3e00',
  Java: '#b07219', Kotlin: '#A97BFF', Rust: '#dea584', Ruby: '#701516', PHP: '#4F5D95',
  Shell: '#89e051', 'Bourne Shell': '#89e051', 'Bourne Again Shell': '#89e051', zsh: '#89e051',
  R: '#198CE7', Lua: '#000080', Elixir: '#8847B9', Erlang: '#B83998', Scala: '#c22d40',
  Dart: '#00B4AB', Perl: '#0298c3', SAS: '#B34936', Julia: '#a270ba', 'Jupyter Notebook': '#DA5B0B',
};
const otherColor = '#ededed'; // GitHub's neutral segment for grouped languages.
function languages(totals,theme='light'){
 let entries=Object.entries(totals).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]);
 const total=entries.reduce((s,[,n])=>s+n,0);
 if(entries.length>10) entries=[...entries.slice(0,9),['Other',entries.slice(9).reduce((s,[,n])=>s+n,0)]];
 const height=170+Math.ceil(entries.length/2)*36;
 let x=30;
 let body='<rect class="border" x="1" y="1" width="648" height="'+(height-2)+'" rx="9"/><text class="title" x="30" y="48" font-size="26">Languages by lines of code</text><defs><clipPath id="bar"><rect x="30" y="78" width="590" height="15" rx="7"/></clipPath></defs>';
 entries.forEach(([name,n],i)=>{
  const color = Object.hasOwn(colors, name) ? colors[name] : otherColor;
  const w = 590*n/total;
  body+=`<rect clip-path="url(#bar)" x="${x}" y="78" width="${w}" height="15" fill="${color}" stroke="#000000" stroke-width="0.5"/>`;x+=w;
  const lx=30+(i%2)*305,ly=132+Math.floor(i/2)*36;
  body+=`<circle cx="${lx+8}" cy="${ly-6}" r="7" fill="${color}" stroke="#000000" stroke-width="0.5"/><text x="${lx+24}" y="${ly}" font-size="17">${esc(name)} ${(100*n/total).toFixed(2)}%</text>`;
 });
 if(!total)body+='<text x="30" y="130" font-size="18">No public language data yet.</text>';
 body+=`<text class="muted" x="30" y="${height-24}" font-size="13">Public source code · dependencies, comments and blank lines excluded</text>`;
 return wrap(650,height,body,theme);
}
module.exports={languages,style};
