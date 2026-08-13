/* Script for Netflix-inspired UI clone
   - Populate rows
   - Handle search, modals, my list
*/
(function(){
  // Demo movie data (public image URLs)
  const movies = [
    {id:'m1',title:'Crimson Tide',year:2021,rating:'PG-13',genre:['Action'],duration:'1h 48m',img:'https://images.unsplash.com/photo-1505685296765-3a2736de412f?auto=format&fit=crop&w=500&q=60',desc:'A thrilling seafaring drama.'},
    {id:'m2',title:'Midnight Chase',year:2023,rating:'R',genre:['Action','Thriller'],duration:'2h 1m',img:'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=500&q=60',desc:'Non-stop urban pursuit.'},
    {id:'m3',title:'Laugh Riot',year:2020,rating:'PG-13',genre:['Comedy'],duration:'1h 39m',img:'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=500&q=60',desc:'A light-hearted comedy.'},
    {id:'m4',title:'Space Between',year:2022,rating:'PG',genre:['Sci-Fi'],duration:'2h 20m',img:'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=500&q=60',desc:'An emotional space odyssey.'},
    {id:'m5',title:'The Long Road',year:2019,rating:'PG-13',genre:['Drama'],duration:'1h 55m',img:'https://images.unsplash.com/photo-1443926818681-717d074a57af?auto=format&fit=crop&w=500&q=60',desc:'An intimate road movie.'},
    {id:'m6',title:'Heist Night',year:2024,rating:'R',genre:['Action','Crime'],duration:'2h 7m',img:'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=500&q=60',desc:'A daring city heist.'},
    {id:'m7',title:'Oceanic',year:2021,rating:'PG',genre:['Documentary'],duration:'1h 22m',img:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=500&q=60',desc:'A serene ocean documentary.'},
    {id:'m8',title:'Echoes',year:2020,rating:'PG-13',genre:['Drama','Mystery'],duration:'1h 50m',img:'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=500&q=60',desc:'Mysteries of a small town.'},
    {id:'m9',title:'Fast Lane',year:2018,rating:'PG-13',genre:['Action'],duration:'1h 45m',img:'https://images.unsplash.com/photo-1470115636492-6d2b56f914a8?auto=format&fit=crop&w=500&q=60',desc:'High-octane racing film.'},
    {id:'m10',title:'Comic Relief',year:2022,rating:'PG',genre:['Comedy'],duration:'1h 33m',img:'https://images.unsplash.com/photo-1542204165-6a4b3b11a94f?auto=format&fit=crop&w=500&q=60',desc:'Stand-up and sketches.'}
  ];

  const sections = [
    {key:'trending',title:'Trending Now',items:movies.slice(0,7)},
    {key:'popular',title:'Popular on FlixBox',items:movies.slice(2,9)},
    {key:'top',title:'Top Rated',items:movies.slice(0,5)},
    {key:'action',title:'Action Movies',items:movies.filter(m=>m.genre.includes('Action'))},
    {key:'comedy',title:'Comedy Movies',items:movies.filter(m=>m.genre.includes('Comedy'))}
  ];

  // DOM refs
  const rowsEl = document.getElementById('rows');
  const playModal = document.getElementById('playModal');
  const infoModal = document.getElementById('infoModal');
  const myListModal = document.getElementById('myListModal');
  const searchInput = document.getElementById('searchInput');
  const noResults = document.getElementById('noResults');

  // My List localStorage
  const STORAGE_KEY = 'flixbox_mylist_v1';
  function loadMyList(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||[];}catch(e){return []}}
  function saveMyList(list){localStorage.setItem(STORAGE_KEY,JSON.stringify(list))}

  // Create card element
  function createCard(movie){
    const el = document.createElement('div');el.className='card';el.dataset.id=movie.id;
    el.innerHTML = `
      <img alt="${movie.title}" src="${movie.img}" loading="lazy" />
      <div class="card-body">
        <div class="card-title">${movie.title}</div>
        <div class="card-meta">${movie.year} • ${movie.rating}</div>
        <div style="margin-top:8px;display:flex;gap:8px;">
          <button class="btn btn-play small" data-play>Play</button>
          <button class="btn btn-info small" data-info>More</button>
          <button class="btn small" data-list>+ My List</button>
        </div>
      </div>
    `;
    // Attach listeners
    el.querySelector('[data-play]').addEventListener('click', (e)=>{e.stopPropagation();openPlay(movie)})
    el.querySelector('[data-info]').addEventListener('click', (e)=>{e.stopPropagation();openInfo(movie)})
    el.querySelector('[data-list]').addEventListener('click',(e)=>{e.stopPropagation();toggleList(movie)})
    return el;
  }

  // Render rows
  function renderRows(list=sections){
    rowsEl.innerHTML='';
    list.forEach(sec=>{
      const secEl = document.createElement('div');secEl.className='row';
      secEl.innerHTML = `<div class="row-header"><h3>${sec.title}</h3></div>`;
      const cards = document.createElement('div');cards.className='row-cards';
      sec.items.forEach(m=>cards.appendChild(createCard(m)));
      secEl.appendChild(cards);rowsEl.appendChild(secEl);
    });
  }

  // Modal helpers
  function openPlay(movie){
    playModal.setAttribute('aria-hidden','false');
  }
  function openInfo(movie){
    document.getElementById('infoTitle').textContent = movie.title;
    document.getElementById('infoDesc').textContent = movie.desc;
    document.getElementById('infoMeta').innerHTML = `<span class="chip">${movie.year}</span> <span class="chip">${movie.rating}</span> <span class="chip">${movie.duration}</span>`;
    infoModal.setAttribute('aria-hidden','false');
  }
  function closeModal(modal){modal.setAttribute('aria-hidden','true')}
  document.querySelectorAll('.modal-close').forEach(btn=>btn.addEventListener('click',()=>closeModal(btn.closest('.modal'))));
  document.querySelectorAll('.modal').forEach(m=>m.addEventListener('click',(e)=>{if(e.target===m)closeModal(m)}));

  // My List functions
  function toggleList(movie){
    const list = loadMyList();
    const idx = list.findIndex(i=>i.id===movie.id);
    if(idx>-1){list.splice(idx,1)}else{list.push(movie)}
    saveMyList(list);renderMyList();
  }
  function renderMyList(){
    const container = document.getElementById('myListContainer');container.innerHTML='';
    const list = loadMyList();
    if(list.length===0){document.getElementById('emptyList').style.display='block';}else{document.getElementById('emptyList').style.display='none'}
    list.forEach(m=>{
      const c = document.createElement('div');c.className='card';c.innerHTML=`<img src="${m.img}" alt="${m.title}"><div class="card-body"><div class="card-title">${m.title}</div><div class="card-meta">${m.year}</div><div style="margin-top:8px"><button class="btn" data-remove>Remove</button></div></div>`;
      c.querySelector('[data-remove]').addEventListener('click',()=>{const arr=loadMyList();const ix=arr.findIndex(x=>x.id===m.id);if(ix>-1){arr.splice(ix,1);saveMyList(arr);renderMyList()}})
      container.appendChild(c);
    })
  }

  // Search/filter
  function searchMovies(term){
    const t = term.trim().toLowerCase();
    if(!t){renderRows();noResults.hidden=true;return}
    const filteredSections = sections.map(s=>({title:s.title,key:s.key,items:s.items.filter(m=>m.title.toLowerCase().includes(t))})).filter(s=>s.items.length>0);
    if(filteredSections.length===0){rowsEl.innerHTML='';noResults.hidden=false}else{noResults.hidden=true;renderRows(filteredSections)}
  }

  // Hamburger menu
  const hamburger = document.getElementById('hamburger');
  hamburger.addEventListener('click',()=>{
    const nav = document.getElementById('mainNav');
    if(nav.style.display==='flex'){nav.style.display='none'}else{nav.style.display='flex';nav.style.flexDirection='column';nav.style.gap='12px';nav.style.position='absolute';nav.style.top='64px';nav.style.left='16px';nav.style.background='rgba(15,15,15,0.95)';nav.style.padding='12px';nav.style.borderRadius='8px'}
  })

  // Wire up search
  document.getElementById('searchBtn').addEventListener('click',()=>searchMovies(searchInput.value));
  searchInput.addEventListener('input',()=>searchMovies(searchInput.value));

  // My List open
  document.getElementById('openMyList').addEventListener('click',(e)=>{e.preventDefault();renderMyList();myListModal.setAttribute('aria-hidden','false')});

  // Play & Info buttons in hero
  document.getElementById('playBtn').addEventListener('click',openPlay);
  document.getElementById('moreInfoBtn').addEventListener('click',()=>openInfo({title:document.getElementById('heroTitle').textContent,desc:document.getElementById('heroDesc').textContent,year:document.getElementById('heroYear').textContent,rating:document.getElementById('heroRating').textContent,duration:document.getElementById('heroDuration').textContent}));

  // Init
  renderRows();renderMyList();

})();
