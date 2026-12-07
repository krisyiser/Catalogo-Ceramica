'use strict';

const traitNames = {
  form: ['Forma y perfil', 'Shape and profile'],
  paste: ['Pasta e inclusiones', 'Clay body and inclusions'],
  thickness: ['Grosor de la pared', 'Wall thickness'],
  hardness: ['Dureza', 'Hardness'],
  texture: ['Textura y rugosidad', 'Texture and roughness'],
  surface: ['Superficie y acabado', 'Surface and finish'],
  decoration: ['Pintura y decoración', 'Paint and decoration'],
  compare: ['Cómo distinguirla', 'Distinguishing features'],
  date: ['Fecha del ejemplar', 'Date of this example']
};
const traitScopes = {
  type: ['Descripción de la denominación', 'Description of this entry'],
  group: ['Rasgos compartidos por el grupo', 'Traits shared by the group'],
  example: ['Descripción de un ejemplar', 'Description of an example']
};
function traitRows(t) { return db.rasgos_identificacion?.[t.id] || []; }
function traitText(row,tr) { return tr(row.fields,row.fields_en || row.fields); }
function traitMatches(t,query) {
  const rows=traitRows(t);
  const terms=norm(query).trim().split(/\s+/).filter(Boolean);
  const text=norm([t.id,t.denominación,t.grupo,t.rango,t.contexto,t.ámbito,F[t.fuente]?.autor,
    ...rows.flatMap(r=>[F[r.source]?.autor,...Object.values(r.fields),...Object.values(r.fields_en||{})])].join(' '));
  return terms.every(word=>text.includes(word));
}
function traitSource(row,tr) {
  return src(row.source,row.page)+(I[row.image]?' · '+link('imagen/'+row.image,tr('Ver ejemplar','View example')+' '+row.image):'');
}
function firstFeature(t,tr) {
  const rows=traitRows(t);
  const preferred={
    'LAR-3c':'paste','LAR-5a':'compare','LAR-5i':'paste','KRO-TERR':'thickness','KRO-FOG':'texture',
    'KRO-GRU':'thickness','KRO-ELA':'form','KRO-NAR':'decoration','HER-TOT':'form','WIL-TAJ':'compare',
    'PAS-CAN':'form','PAS-SAN':'paste','HER-RIV':'decoration','HER-SJ5':'form'
  };
  const row=rows.find(r=>r.scope==='type' && r.fields[preferred[t.id]])||rows.find(r=>r.scope==='type')||rows[0];
  if(!row)return '';
  const fields=traitText(row,tr);
  const key=[preferred[t.id],'decoration','surface','form','paste','texture','compare','thickness'].find(k=>fields[k]);
  if(!key)return '';
  const label=row.scope==='example'?tr('En el ejemplo publicado','In the published example'):tr('Primera pista','First feature to check');
  return '<div class="id-first"><span>'+label+'</span><p>'+esc(fields[key])+'</p><small>'+traitSource(row,tr)+'</small></div>';
}
function traitProfile(t,tr) {
  const rows=traitRows(t);
  function passage(row) {
    const fields=traitText(row,tr);
    const entries=Object.entries(traitNames).filter(([k])=>fields[k]);
    return '<section class="trait-source"><p class="trait-ref">'+traitSource(row,tr)+'</p><dl class="trait-list">'+
      entries.map(([k,label])=>'<div><dt>'+tr(...label)+'</dt><dd>'+esc(fields[k])+'</dd></div>').join('')+'</dl></section>';
  }
  const scopes=Object.keys(traitScopes).filter(s=>rows.some(r=>r.scope===s));
  const list=scopes.map((scope,i)=>{
    const heading=tr(...traitScopes[scope]), passages=rows.filter(r=>r.scope===scope).map(passage).join('');
    return i===0?'<h4 class="trait-scope">'+heading+'</h4>'+passages:
      '<details class="trait-extra"><summary>'+heading+'</summary>'+passages+'</details>';
  }).join('');
  const absent=Object.keys(traitNames).filter(k=>!['compare','date'].includes(k)&&!rows.some(r=>r.fields[k]));
  return '<section class="trait-profile"><h3>'+tr('Rasgos para identificarla','Identification features')+'</h3>'+list+
    (absent.length?'<p class="trait-missing"><b>'+tr('Sin dato cotejado en esta ficha','Not documented in this record')+'</b> · '+
      absent.map(k=>tr(...traitNames[k])).join(' · ')+'</p>':'')+'</section>';
}
function comparisonPicker(t,tr) {
  const options=types.filter(o=>o.id!==t.id).sort((a,b)=>a.denominación.localeCompare(b.denominación,'es'));
  return '<details class="trait-compare"><summary>'+tr('Comparar dos denominaciones','Compare two entries')+'</summary><label>'+
    tr('Comparar con','Compare with')+'<select data-compare="'+esc(t.id)+'"><option value="">'+tr('Elige una denominación','Choose an entry')+'</option>'+
    options.map(o=>'<option value="'+esc(o.id)+'">'+esc(o.denominación+' · '+o.id)+'</option>').join('')+'</select></label><div class="comparison-result"></div></details>';
}
function showTraitComparison(select,tr) {
  const area=select.closest('details').querySelector('.comparison-result');
  const first=T[select.dataset.compare],second=T[select.value];
  if (!second) {area.replaceChildren();return;}
  const pair=[first,second];
  const rows=Object.entries(traitNames).filter(([k])=>k!=='date'&&pair.some(t=>traitRows(t).some(r=>r.fields[k])));
  area.innerHTML='<div class="compare-names">'+pair.map(t=>'<b>'+esc(t.denominación)+'</b>').join('')+'</div>'+
    rows.map(([key,name])=>'<section><h4>'+tr(...name)+'</h4><div class="compare-values">'+pair.map(t=>{
      const records=traitRows(t).filter(r=>r.fields[key]);
      return '<div>'+(records.map(r=>'<p><small>'+tr(...traitScopes[r.scope])+'</small>'+esc(traitText(r,tr)[key])+'</p><small>'+traitSource(r,tr)+'</small>').join('')||
        '<p>'+tr('Sin dato cotejado','No documented value')+'</p>')+'</div>';
    }).join('')+'</div></section>').join('');
}
function readingKey(tr) {
  return '<details class="trait-key"><summary>'+tr('Cómo comparar un fragmento','How to compare a sherd')+'</summary><p>'+
    tr('Empieza por la forma del borde y la curva de la pared. Observa después la pasta en una rotura que ya exista, el acabado de cada cara y la decoración. Compara varios rasgos en conjunto.','Start with the rim and the curve of the wall. Look at the clay body along an existing break, then check each face and its decoration. Compare several features together.')+'</p><p>'+
    tr('El grosor es la distancia entre las caras de la pared. El diámetro mide el ancho de la abertura. La rugosidad describe la superficie. Para conocer la dureza, consulta una prueba u observación publicada.','Wall thickness is the distance between the two faces of the wall. Rim diameter measures the width of the opening. Roughness describes the surface. For hardness, consult a published test or observation.')+'</p></details>';
}
