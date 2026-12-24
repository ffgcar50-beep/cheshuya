(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const biomeLabels = { тропики:'Тропики', засушливые:'Засушливые земли', побережье:'Побережья' };
  const filterValues = new Set(['all', ...Object.keys(biomeLabels)]);
  const text = (value) => typeof value === 'string' ? value.trim() : '';
  const fallback = (value) => text(value) || 'Нет данных';
  const sourceData = Array.isArray(window.SPECIES) ? window.SPECIES : [];
  const species = sourceData.filter(s => s && /^[a-z0-9_-]+$/i.test(s.id) && text(s.name) && text(s.latin));
  const lookup = new Map(species.map(item => [item.id, item]));
  const grid = $('species-grid');
  const search = $('species-search');
  const dialog = $('species-profile');
  const filterButtons = [...document.querySelectorAll('.filter-button')];
  const groupButtons = [...document.querySelectorAll('.group-button')];
  const groupValues = new Set(['all','gecko','other']);
  let selectedGroup = 'all';
  let selectedFilter = 'all';
  let opener = null;
  let cards = [];
  let activeProfileId = '';
  let profileItems = [];
  const aliases = {
    leopard: 'эублефар эублефары эублефаров леопардовый геккон гекконы эублефра эублефарр эублефарда',
    crested: 'бананоед бананоеды бананоедов бананоедам бананоеду геккон гекконы геконов гекон реснитчатый хохлатый бананоет',
    agama: 'агамы агам бородатые агама бородатая аггамы',
    tokay: 'токи токай геккон гекконы гекконов геконов гекон',
    day: 'фельзума фельзумы дневной геккон гекконы гекконов геконов гекон мадагаскарская мадагаскар',
    chameleon: 'хамелеон хамелеоны хамелеонов хамелион пантеровый пантерные пантерный',
    iguana: 'игуана игуаны игуан морские галапагосы галапагос',
    skink: 'сцинк сцинки сцинков скинк скинки синяязык синеязыкий',
    gargoyle: 'гаргулья гаргульи геккон гаргойл ушастый новокаледонский',
    leaf: 'листохвостый листохвостые уроплатус уроплатусы сатанинский фантастический',
    mourning: 'траурный траурные чешуепалый чешуепалые лепидодактилус',
    house: 'домовый домовые полупалый полупалые гемидактилус домовой домашний'
  };

  function element(tag, className = '', value = '') {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  }
  function validUrl(raw) {
    try {
      const url = new URL(raw);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
    } catch { return ''; }
  }
  function sourceLink(title, rawUrl) {
    const url = validUrl(rawUrl);
    const label = text(title) || 'Первоисточник';
    if (!url) return element('span', '', label);
    const a = element('a', '', label);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }
  function photoFile(item) {
    const file = item?.photo?.file;
    return typeof file === 'string' && /^images-[a-z0-9_-]+\.(jpg|jpeg|png|webp|avif)$/i.test(file) ? file : '';
  }
  function setImage(img, placeholder, item) {
    let path = photoFile(item);
    img.hidden = true;
    placeholder.hidden = false;
    img.removeAttribute('src');
    img.alt = text(item?.photo?.caption) || text(item?.name);
    if (!path) return;
    img.onload = () => {
      if (img.getAttribute('src') !== path) return;
      img.hidden = false;
      placeholder.hidden = true;
    };
    img.onerror = () => {
      if (img.getAttribute('src') !== path) return;
      img.hidden = true;
      placeholder.hidden = false;
    };
    img.src = path;
    if (img.complete && img.naturalWidth > 0) img.onload();
    // Lazy images need a visible box to be eligible for loading.
    img.hidden = false;
    placeholder.hidden = true;
  }
  function photoStatus(item) {
    const status = item?.photo?.wildStatus;
    if (!item?.photo) return '';
    if (status === 'wild') return '';
    if (status === 'captive') return 'Фото в неволе';
    return 'Условия съёмки неизвестны';
  }
  function addPhotoCredit(parent, item, detailed = false) {
    parent.replaceChildren();
    const photo = item?.photo;
    if (!photo || !photoFile(item)) {
      parent.textContent = 'Фотография недоступна.';
      return;
    }
    const parts = [text(photo.caption).replace(/\.$/, ''), text(photo.location)].filter(Boolean);
    if (detailed && parts.length) parent.append(element('span', 'photo-caption-text', parts.join(' · ')), document.createElement('br'));
    parent.append(document.createTextNode('Фото: ' + fallback(photo.author) + ' · '));
    parent.append(sourceLink(text(photo.license) || 'Лицензия не указана', photo.licenseUrl));
    if (validUrl(photo.sourceUrl)) parent.append(document.createTextNode(' · '), sourceLink('Оригинал', photo.sourceUrl));
    if (photoStatus(item)) parent.append(document.createElement('br'),element('span','photo-exception',photoStatus(item)));
    if (detailed && text(photo.wildEvidence)) parent.append(document.createElement('br'), element('span','photo-observation',photo.wildEvidence));
  }
  function makeCard(item, linked = false) {
    const article = element('article', 'species-card');
    article.dataset.speciesId = item.id;
    article.dataset.habitat = item.habitat || '';
    article.dataset.group = item.group || '';
    const photo = element('div','species-photo');
    const img = element('img');
    img.width = 520;
    img.height = 380;
    img.loading = 'lazy';
    img.decoding = 'async';
    const empty = element('p','photo-fallback','Фотография недоступна.');
    photo.append(img,empty);
    setImage(img,empty,item);
    const info = element('div','species-meta');
    const habitat = element('p','species-habitat',biomeLabels[item.habitat] || 'Среда обитания');
    const heading = element('h3','species-name',item.name);
    const latin = element('p','species-latin',item.latin);
    latin.lang = 'la';
    const description = element('p','species-description',fallback(item.region));
    const actions = element('div','species-actions');
    const button = element(linked?'a':'button','species-button','Профиль вида');
    if (linked) button.href='catalog.html?species='+encodeURIComponent(item.id);
    else button.type = 'button';
    button.dataset.speciesId = item.id;
    if (!linked) {
      button.setAttribute('aria-haspopup','dialog');
      button.setAttribute('aria-controls','species-profile');
    }
    button.setAttribute('aria-label','Профиль вида: ' + item.name);
    actions.append(button);
    info.append(habitat,heading,latin,description);
    if (text(item.fact)) info.append(element('p','species-teaser',item.fact));
    if (photoStatus(item)) info.append(element('p','photo-exception',photoStatus(item)));
    info.append(actions);
    article.append(photo,info);
    return { article, item };
  }
  function normalize(value) {
    return text(value).toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  }
  function searchMatches(word, haystack) {
    if (haystack.includes(word)) return true;
    // A conservative one-edit tolerance on complete words, not substrings.
    if (word.length < 5) return false;
    return haystack.split(' ').some(token => {
      if (Math.abs(token.length-word.length)>1 || token[0]!==word[0]) return false;
      if (token.length===word.length) {
        const differences = [...word].map((c,i)=>c!==token[i]?i:-1).filter(i=>i>=0);
        return differences.length===1 || (differences.length===2 && differences[1]===differences[0]+1 && word[differences[0]]===token[differences[1]] && word[differences[1]]===token[differences[0]]);
      }
      const [short,long] = token.length<word.length?[token,word]:[word,token];
      return [...long].some((_,i)=>long.slice(0,i)+long.slice(i+1)===short);
    });
  }
  function countLabel(count) {
    const tail = count % 100;
    return count + ' ' + ((tail >= 11 && tail <= 14) ? 'видов' : count % 10 === 1 ? 'вид' : count % 10 >= 2 && count % 10 <= 4 ? 'вида' : 'видов');
  }
  function renderFilter() {
    const words = normalize(search.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const {article,item} of cards) {
      const haystack = normalize([item.name,item.latin,item.region,item.habitat,aliases[item.id],item.group==='gecko'?'геккон гекконы гекконов геконов gecko geckos':'','ящерица ящерицы ящериц рептилия рептилии'].map(text).join(' '));
      const matches = (selectedFilter === 'all' || item.habitat === selectedFilter) && (selectedGroup === 'all' || item.group === selectedGroup) && words.every(word => searchMatches(word,haystack));
      article.hidden = !matches;
      if (matches) shown++;
    }
    for (const button of filterButtons) button.setAttribute('aria-pressed',String(button.dataset.filter === selectedFilter));
    for (const button of groupButtons) button.setAttribute('aria-pressed',String(button.dataset.group === selectedGroup));
    $('result-count').textContent = 'Найдено: ' + countLabel(shown) + ' из ' + species.length;
    $('clear-search').hidden = !search.value && selectedFilter === 'all' && selectedGroup==='all';
    $('empty-state').hidden = shown > 0;
    if (!species.length) {
      $('empty-title').textContent = 'Данные атласа недоступны';
      $('empty-copy').textContent = 'Попробуйте обновить страницу.';
      $('reset-search').hidden = true;
    }
  }
  function setFilter(value, fromBiome = false) {
    if (!filterValues.has(value)) return;
    selectedFilter = value;
    if (fromBiome) search.value = '';
    renderFilter();
    if (fromBiome) {
      $('catalog-title').focus({preventScroll:true});
      $('catalog').scrollIntoView({block:'start'});
    }
  }
  function appendSources(list,item) {
    list.replaceChildren();
    for (const source of Array.isArray(item.sources) ? item.sources : []) {
      if (!source || !validUrl(source.url)) continue;
      const li = element('li');
      li.append(sourceLink(source.title,source.url));
      list.append(li);
    }
    if (!list.childElementCount) list.append(element('li','','Источники не указаны.'));
  }
  function renderProfile(item) {
    $('profile-name').textContent = item.name;
    $('profile-latin').textContent = item.latin;
    if($('profile-play-link')) $('profile-play-link').href='game.html?species='+encodeURIComponent(item.id);
    $('profile-habitat').textContent = biomeLabels[item.habitat] || 'Среда обитания';
    $('profile-description').textContent = fallback(item.description);
    $('profile-fact').textContent = fallback(item.fact);
    const facts = $('profile-facts');
    facts.replaceChildren();
    for (const [label,value] of [['Ареал',item.region],['Активность',item.activity],['Питание',item.diet]]) {
      const wrap = element('div','profile-fact');
      wrap.append(element('dt','',label),element('dd','',fallback(value)));
      facts.append(wrap);
    }
    setImage($('profile-photo'),$('profile-fallback'),item);
    addPhotoCredit($('profile-credit'),item,true);
    appendSources($('profile-sources'),item);
  }
  function updateProfileNavigation(item) {
    const index = profileItems.findIndex(s=>s.id===item.id);
    $('profile-prev').disabled = index <= 0;
    $('profile-next').disabled = index < 0 || index >= profileItems.length-1;
    $('profile-position').textContent = (index+1) + ' из ' + profileItems.length;
  }
  function focusProfile() {
    dialog.scrollTop = 0;
    $('profile-name').focus({preventScroll:true});
  }
  function showProfile(item) {
    activeProfileId = item.id;
    dialog.dataset.activeSpecies = item.id;
    renderProfile(item);
    updateProfileNavigation(item);
  }
  function stepProfile(direction) {
    const index = profileItems.findIndex(item=>item.id===activeProfileId);
    const next = profileItems[index+direction];
    if (!next || index<0) return;
    showProfile(next);
    focusProfile();
    window.LizardMotion?.start(next.id);
  }
  $('profile-prev')?.addEventListener('click',()=>stepProfile(-1));
  $('profile-next')?.addEventListener('click',()=>stepProfile(1));
  function openProfile(item, button) {
    if (dialog.open) return;
    profileItems = cards.filter(card=>!card.article.hidden).map(card=>card.item);
    showProfile(item);
    opener = button;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open','');
    focusProfile();
    window.LizardMotion?.start(item.id);
  }
  dialog?.addEventListener('close', () => {
    window.LizardMotion?.stop();
    delete dialog.dataset.activeSpecies;
    if (opener?.isConnected && !opener.closest('[hidden]')) opener.focus();
    else $('catalog-title').focus({preventScroll:true});
    opener = null;
    activeProfileId='';
    profileItems=[];
  });
  // Escape uses the native dialog cancel behavior; clicking its backdrop also closes.
  dialog?.addEventListener('cancel',()=>window.LizardMotion?.stop());
  dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog?.querySelector('form')?.addEventListener('submit', event => {
    if (typeof dialog.close !== 'function') {
      event.preventDefault(); window.LizardMotion?.stop();dialog.removeAttribute('open'); opener?.focus();
    }
  });
  grid?.addEventListener('click', event => {
    const card = event.target.closest('.species-card');
    const button = card?.querySelector('.species-button');
    if (!button || !grid.contains(button) || card.hidden) return;
    const item = lookup.get(button.dataset.speciesId);
    if (item) openProfile(item,button);
  });
  filterButtons.forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
  document.querySelectorAll('.biome-card').forEach(button => button.addEventListener('click',() => setFilter(button.dataset.filter,true)));
  search?.addEventListener('input',renderFilter);
  function resetSearch(){ search.value='';selectedGroup='all';setFilter('all');search.focus(); }
  groupButtons.forEach(button=>button.addEventListener('click',()=>{if(groupValues.has(button.dataset.group)){selectedGroup=button.dataset.group;renderFilter();}}));
  $('reset-search')?.addEventListener('click',resetSearch);
  $('clear-search')?.addEventListener('click',resetSearch);
  function openSources(){ if(location.hash==='#sources' && $('sources-details')) $('sources-details').open=true; }
  window.addEventListener('hashchange',openSources);
  document.querySelectorAll('a[href="#sources"]').forEach(link=>link.addEventListener('click',()=>{if($('sources-details')) $('sources-details').open=true;}));
  openSources();
  function initCatalog() {
    if(!grid || !search || !dialog) return;
    cards = species.map(item=>makeCard(item));
    grid.append(...cards.map(card=>card.article));
    const params=new URLSearchParams(location.search);
    const habitat=params.get('habitat'),group=params.get('group'),requested=lookup.get(params.get('species'));
    if(filterValues.has(habitat)) selectedFilter=habitat;
    if(groupValues.has(group)) selectedGroup=group;
    if(requested && ((selectedFilter!=='all' && requested.habitat!==selectedFilter) || (selectedGroup!=='all' && requested.group!==selectedGroup))) {
      selectedGroup='all';selectedFilter='all';
    }
    if(!species.length) {
      search.disabled=true;
      document.querySelectorAll('.filter-button,.biome-card,.group-button').forEach(button=>{if(button.tagName==='BUTTON') button.disabled=true;});
    }
    renderFilter();
    if(requested) {
      const match=cards.find(card=>card.item.id===requested.id);
      if(match && !match.article.hidden) openProfile(requested,match.article.querySelector('.species-button'));
    }
  }
  function initHome() {
    if($('home-index-count')) $('home-index-count').textContent=countLabel(species.length)+', из них '+species.filter(s=>s.group==='gecko').length+' гекконов.';
    const hero=lookup.get('chameleon') && photoFile(lookup.get('chameleon'))?lookup.get('chameleon'):lookup.get('day');
    if(hero && $('hero-image')) {
      const latin = element('em','cover-latin',hero.latin); latin.lang = 'la';
      $('hero-species').replaceChildren(document.createTextNode(hero.name + ' · '),latin);
      setImage($('hero-image'),$('hero-fallback'),hero);
      addPhotoCredit($('hero-credit'),hero);
    }
    for(const node of document.querySelectorAll('[data-preview-photo]')) {
      const item=lookup.get(node.dataset.previewPhoto);
      const img=element('img');img.width=520;img.height=320;img.loading='lazy';img.decoding='async';
      const placeholder=element('p','photo-fallback','Фото недоступно.');
      node.append(img,placeholder);
      setImage(img,placeholder,item);
      if(item) {
        const credit=element('p','photo-credit');
        addPhotoCredit(credit,item);
        node.after(credit);
      }
    }
    for(const span of document.querySelectorAll('[data-biome-count]')) {
      span.textContent = countLabel(species.filter(s=>s.habitat===span.dataset.biomeCount).length);
    }
    const legacy={ '#catalog':'catalog.html','#quiz':'explore.html#quiz','#sources':'sources.html' };
    if($('hero-image') && legacy[location.hash]) location.replace(legacy[location.hash]);
  }
  function articleData() {
    const data=window.GECKO_ARTICLE;
    return Array.isArray(data)?{sections:data}:data&&typeof data==='object'?data:{sections:[]};
  }
  function sectionSources(section,list) {
    for(const src of Array.isArray(section.sources)?section.sources:[]) {
      if(!src || !validUrl(src.url)) continue;
      const li=element('li');li.append(sourceLink(src.title,src.url));list.append(li);
    }
  }
  function initArticle() {
    const dest=$('article-sections');
    if(!dest) return;
    const hero=lookup.get('leaf');
    if(hero && $('article-hero-image')) {setImage($('article-hero-image'),$('article-hero-fallback'),hero);addPhotoCredit($('article-hero-credit'),hero,true);}
    const data=articleData();
    if(text(data.summary)) $('article-summary').textContent=data.summary;
    const toc=$('article-toc-list');
    const sections=Array.isArray(data.sections)?data.sections:[];
    for(const [index,entry] of sections.entries()) {
      if(!entry || !text(entry.title)) continue;
      const id=/^[a-z0-9_-]+$/i.test(entry.id)?'article-'+entry.id:'article-part-'+(index+1);
      const section=element('section','article-section');section.id=id;
      const heading=element('h2','',entry.title);section.append(heading);
      const tocItem=element('li');const tocLink=element('a','',entry.title);tocLink.href='#'+id;tocItem.append(tocLink);toc.append(tocItem);
      for(const paragraph of Array.isArray(entry.paragraphs)?entry.paragraphs:[]) if(text(paragraph)) section.append(element('p','',paragraph));
      if(text(entry.fact)) {const aside=element('aside','article-fact');aside.append(element('p','',entry.fact));section.append(aside);}
      const related=element('div','related-links');
      for(const id of Array.isArray(entry.relatedIds)?entry.relatedIds:[]) {
        const item=lookup.get(id);if(!item) continue;
        const link=element('a','',item.name);link.href='catalog.html?species='+encodeURIComponent(id);related.append(link);
      }
      if(related.childElementCount) section.append(related);
      const refs=element('ul','article-source-links');sectionSources(entry,refs);
      if(refs.childElementCount) {const disclosure=element('details','article-references');disclosure.append(element('summary','','Источники раздела'),refs);section.append(disclosure);}
      dest.append(section);
    }
    if(!dest.childElementCount) dest.append(element('p','','Статья пока недоступна.'));
    $('gecko-grid').append(...species.filter(s=>s.group==='gecko').map(item=>makeCard(item,true).article));
    $('gecko-grid').addEventListener('click',event=>{const card=event.target.closest('.species-card');const link=card?.querySelector('a.species-button');if(link && !event.target.closest('a')) link.click();});
  }
  function initSources() {
    const sourceList=$('source-list');
    if(!sourceList) return;
    for(const item of species) {
      const row = element('article','source-item');
      const list = element('ul');appendSources(list,item);
      const credit=element('p','photo-credit');addPhotoCredit(credit,item,true);
      row.append(element('h3','',item.name),list,credit);sourceList.append(row);
    }
    if(!species.length) sourceList.append(element('p','','Источники пока недоступны.'));
    const articleList=$('article-source-list');
    const sections=articleData().sections;
    for(const entry of Array.isArray(sections)?sections:[]) {
      if(!entry || !text(entry.title)) continue;
      const row=element('article','source-item');const ul=element('ul');
      sectionSources(entry,ul);
      if(ul.childElementCount) {row.append(element('h3','',entry.title),ul);articleList?.append(row);}
    }
  }
  initCatalog();initHome();initArticle();initSources();
})();
