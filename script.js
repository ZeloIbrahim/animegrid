
let lang = 'fr';
const T = {
  fr:{
    nav_play:'🎮 Jouer', nav_archive:'🗂 Archives', difficulty:'Difficulté',
    title_main:'<span class="hl">AnimeGrid</span> — trouve l\'animé qui correspond',
    subtitle:'Chaque cellule doit respecter la contrainte de sa colonne <strong>et</strong> de sa ligne. Nouvelle grille chaque jour à minuit.',
    btn_check:'✓ Vérifier', btn_giveup:'🏳 Abandonner',
    win_title:'🎉 Grille complète !', win_sub:'Tu as trouvé les 9 animés. Tu es un vrai otaku !', win_sub_arc:'Tu as retrouvé les 9 animés de cette archive !',
    leaderboard:'Classement', arc_title:'🗂 Archives',
    arc_sub:'Retrouve les grilles des jours précédents. La grille d\'aujourd\'hui sera disponible demain.',
    arc_back:'Retour',
    giveup_title:'Voir les solutions ?', giveup_desc:'Tu as fait de ton mieux ! Veux-tu voir les réponses pour les cases restantes ?',
    giveup_cancel:'Non, continuer', giveup_confirm:'Oui, montrer',
    auth_title:'Mon compte', auth_login:'Connexion', auth_register:'Créer un compte',
    auth_login_btn:'Se connecter', auth_register_btn:'Créer le compte',
    choose_avatar:'Choisis ton avatar', logout:'Se déconnecter',
    pseudo:'Pseudo', password:'Mot de passe',
    err_guess:'Pas la bonne case, essaie encore !', err_user_exists:'Ce pseudo est déjà pris.', err_wrong_pass:'Pseudo ou mot de passe incorrect.',
    corner_hint:'Colonne + Ligne', hint_label:'Indice',
    lb_empty:'Connecte-toi pour\naparaître ici !',
    lb_cta:'Se connecter / S\'inscrire',
    daily:'Grille du', guesses_left:'essais restants avant indice',
  },
  en:{
    nav_play:'🎮 Play', nav_archive:'🗂 Archives', difficulty:'Difficulty',
    title_main:'<span class="hl">AnimeGrid</span> — find the matching anime',
    subtitle:'Each cell must satisfy both its column constraint <strong>and</strong> its row constraint. A new grid drops at midnight.',
    btn_check:'✓ Check', btn_giveup:'🏳 Give up',
    win_title:'🎉 Grid complete!', win_sub:'You found all 9 anime. True otaku energy!', win_sub_arc:'You found all 9 anime from this archive!',
    leaderboard:'Leaderboard', arc_title:'🗂 Archives',
    arc_sub:'Browse previous grids. Today\'s grid will be available here tomorrow.',
    arc_back:'Back',
    giveup_title:'See solutions?', giveup_desc:'You gave it your best shot! Want to reveal the remaining answers?',
    giveup_cancel:'No, keep going', giveup_confirm:'Yes, reveal',
    auth_title:'My account', auth_login:'Log in', auth_register:'Sign up',
    auth_login_btn:'Log in', auth_register_btn:'Create account',
    choose_avatar:'Choose your avatar', logout:'Log out',
    pseudo:'Username', password:'Password',
    err_guess:'Not the right answer, try again!', err_user_exists:'This username is already taken.', err_wrong_pass:'Incorrect username or password.',
    corner_hint:'Col + Row', hint_label:'Hint',
    lb_empty:'Log in to appear\non the leaderboard!',
    lb_cta:'Log in / Sign up',
    daily:'Grid for', guesses_left:'wrong guesses until hint',
  }
};
function t(k){return T[lang][k]||k;}
function applyLang(){
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const k=el.dataset.i18n; if(T[lang][k]!==undefined) el.innerHTML=T[lang][k];
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el=>{
    const k=el.dataset.i18nPh; if(T[lang][k]!==undefined) el.placeholder=T[lang][k];
  });
  document.getElementById('langBtn').textContent = lang==='fr'?'🌐 EN':'🌐 FR';
  renderLeaderboard();
}
function toggleLang(){lang=lang==='fr'?'en':'fr';applyLang();buildGrid();}

// ─── THEME ────────────────────────────────────────────────────────────────────
let theme = 'dark';
function toggleTheme(){
  theme=theme==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-theme',theme);
  document.getElementById('themeBtn').textContent=theme==='dark'?'🌙':'☀️';
}

// ─── AVATARS ─────────────────────────────────────────────────────────────────
const AVATARS = ['🦊','🐉','🌸','⚔️','🌙','🔮','🦋','🐺','🌊','🔥','🎭','🐱','🌟','🎌','🦅'];
let selectedAvatar = AVATARS[0];

// ─── LOCAL DB (localStorage) ──────────────────────────────────────────────────
function getUsers(){try{return JSON.parse(localStorage.getItem('ag_users')||'{}');}catch{return {};}}
function saveUsers(u){localStorage.setItem('ag_users',JSON.stringify(u));}
function getCurrentUser(){try{return JSON.parse(localStorage.getItem('ag_current')||'null');}catch{return null;}}
function setCurrentUser(u){localStorage.setItem('ag_current',JSON.stringify(u));}

let currentUser = getCurrentUser();

function doRegister(){
  const user=document.getElementById('regUser').value.trim();
  const pass=document.getElementById('regPass').value;
  const err=document.getElementById('regErr');
  if(!user||!pass){err.textContent='Champs requis.';return;}
  const users=getUsers();
  if(users[user]){err.textContent=t('err_user_exists');return;}
  users[user]={pass,avatar:selectedAvatar,score:0,grids:0};
  saveUsers(users);
  currentUser={username:user,avatar:selectedAvatar};
  setCurrentUser(currentUser);
  closeAuth(); renderLeaderboard(); updateAuthBtn();
}
function doLogin(){
  const user=document.getElementById('loginUser').value.trim();
  const pass=document.getElementById('loginPass').value;
  const err=document.getElementById('loginErr');
  const users=getUsers();
  if(!users[user]||users[user].pass!==pass){err.textContent=t('err_wrong_pass');return;}
  currentUser={username:user,avatar:users[user].avatar};
  setCurrentUser(currentUser);
  closeAuth(); renderLeaderboard(); updateAuthBtn();
}
function doLogout(){
  currentUser=null; setCurrentUser(null);
  closeAuth(); renderLeaderboard(); updateAuthBtn();
}
function addScoreToUser(pts){
  if(!currentUser)return;
  const users=getUsers();
  if(users[currentUser.username]){
    users[currentUser.username].score=(users[currentUser.username].score||0)+pts;
    users[currentUser.username].grids=(users[currentUser.username].grids||0)+1;
    saveUsers(users);
  }
}
function updateAuthBtn(){
  const btn=document.getElementById('authBtn');
  if(currentUser){btn.textContent=currentUser.avatar;btn.title=currentUser.username;}
  else{btn.textContent='👤';btn.title='Connexion';}
}

// ─── AUTH MODAL ───────────────────────────────────────────────────────────────
function openAuth(){
  const modal=document.getElementById('authModal');
  modal.classList.add('show');
  const ag=document.getElementById('avatarGrid');
  ag.innerHTML=AVATARS.map((a,i)=>`<div class="av-opt${i===0?' selected':''}" onclick="selectAvatar(this,'${a}')">${a}</div>`).join('');
  if(currentUser){showLoggedInState();}else{showLoginState();}
}
function closeAuth(){document.getElementById('authModal').classList.remove('show');}
function switchAuthTab(t2){
  document.querySelectorAll('.auth-tab').forEach((b,i)=>b.classList.toggle('active',(t2==='login'&&i===0)||(t2==='register'&&i===1)));
  document.getElementById('authLogin').style.display=t2==='login'?'block':'none';
  document.getElementById('authRegister').style.display=t2==='register'?'block':'none';
  document.getElementById('authLoggedIn').style.display='none';
}
function showLoggedInState(){
  document.getElementById('authLogin').style.display='none';
  document.getElementById('authRegister').style.display='none';
  document.getElementById('authTabs').style.display='none';
  document.getElementById('authLoggedIn').style.display='block';
  document.getElementById('myAvatar').textContent=currentUser.avatar;
  document.getElementById('myUsername').textContent=currentUser.username;
  const users=getUsers();
  const u=users[currentUser.username];
  document.getElementById('myScore').textContent=`Score: ${u?u.score:0} pts — ${u?u.grids:0} grilles complétées`;
}
function showLoginState(){
  document.getElementById('authTabs').style.display='flex';
  switchAuthTab('login');
}
function selectAvatar(el,a){
  selectedAvatar=a;
  document.querySelectorAll('.av-opt').forEach(x=>x.classList.remove('selected'));
  el.classList.add('selected');
}

// ─── LEADERBOARD ──────────────────────────────────────────────────────────────
function renderLeaderboard(){
  const el=document.getElementById('leaderboardInner');
  const users=getUsers();
  const entries=Object.entries(users).map(([name,d])=>({name,score:d.score||0,avatar:d.avatar||'🎌',grids:d.grids||0})).sort((a,b)=>b.score-a.score).slice(0,8);
  if(!entries.length){
    el.innerHTML=`<div class="sidebar-login"><p style="white-space:pre-line">${t('lb_empty')}</p><button class="sidebar-cta" onclick="openAuth()">${t('lb_cta')}</button></div>`;
    return;
  }
  const rankClass=['gold','silver','bronze'];
  el.innerHTML=entries.map((e,i)=>{
    const isYou=currentUser&&currentUser.username===e.name;
    return `<div class="lb-entry">
      <span class="lb-rank ${rankClass[i]||''}">${i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1}</span>
      <div class="lb-avatar default">${e.avatar}</div>
      <div class="lb-info"><div class="lb-name">${e.name}${isYou?`<span class="lb-you">toi</span>`:''}</div><div class="lb-score">${e.score} pts</div></div>
    </div>`;
  }).join('');
  if(!currentUser) el.innerHTML+=`<div class="sidebar-login"><button class="sidebar-cta" onclick="openAuth()">${t('lb_cta')}</button></div>`;
}

// ─── ANIME LIST ───────────────────────────────────────────────────────────────
const ANIME_LIST=["Naruto","Naruto Shippuden","Bleach","One Piece","Dragon Ball Z","Dragon Ball Super","Fullmetal Alchemist","Fullmetal Alchemist Brotherhood","Attack on Titan","Death Note","Hunter x Hunter","Sword Art Online","Fairy Tail","Black Clover","My Hero Academia","Demon Slayer","Jujutsu Kaisen","Mob Psycho 100","One Punch Man","Tokyo Ghoul","Noragami","Soul Eater","Blue Exorcist","D.Gray-man","Inuyasha","Magi","Toradora","Clannad","Clannad After Story","Anohana","Your Lie in April","Ao Haru Ride","Kimi ni Todoke","Maid Sama","My Little Monster","Fruits Basket","Ouran High School Host Club","Cardcaptor Sakura","Chobits","Love Hina","Nana","Say I Love You","Ore Monogatari","Monthly Girls Nozaki-kun","Horimiya","Wotakoi","Plastic Memories","Skip and Loafer","Mushishi","Natsume's Book of Friends","Ghost in the Shell","Princess Mononoke","Spirited Away","Grave of the Fireflies","Howl's Moving Castle","My Neighbor Totoro","Kiki's Delivery Service","Nausicaa","Angel Beats","Another","Claymore","Darker than Black","Eureka Seven","Wolf's Rain","Gurren Lagann","Code Geass","Cowboy Bebop","Trigun","Rurouni Kenshin","Yu Yu Hakusho","Saint Seiya","Slam Dunk","Hajime no Ippo","Hikaru no Go","Prince of Tennis","Captain Tsubasa","Haikyuu","Kuroko's Basketball","Yowamushi Pedal","Free","Gintama","Neon Genesis Evangelion","Serial Experiments Lain","Elfen Lied","Made in Abyss","Vinland Saga","Fire Force","The Promised Neverland","Re:Zero","Overlord","Beastars","Eighty Six","Ranking of Kings","Spy x Family","Chainsaw Man","Bocchi the Rock","Blue Lock","Oshi no Ko","Frieren","Dungeon Meshi","Madoka Magica","Steins;Gate","Psycho-Pass","Parasyte","Terror in Resonance","Erased","A Silent Voice","Your Name","Wolf Children","Katekyo Hitman Reborn","Assassination Classroom","Nisekoi","Toriko","Dr. Stone","Bungou Stray Dogs","91 Days","Dororo","Golden Kamuy","Mashle","Boruto","Black Butler","Banana Fish","Yuri on Ice","Kakegurui","Zombie Land Saga","Given","Barakamon","Shirobako","Silver Spoon","Nodame Cantabile","Shokugeki no Soma","Fate Zero","Maison Ikkoku","Ranma 1/2","Slam Dunk","Ashita no Joe","Akira","Perfect Blue","Millennium Actress","Summer Wars","Belle","Liz and the Blue Bird","A Silent Voice","Weathering with You","Carole and Tuesday","Vivy","Lycoris Recoil","Odd Taxi","Wonder Egg Priority","Mushoku Tensei","KonoSuba","No Game No Life","Kill la Kill","Little Witch Academia","Samurai Champloo","Hellsing Ultimate","Berserk","Tatami Galaxy","Ping Pong the Animation","Paprika","Vinland Saga","Drifters","Beck","Nana","Golden Kamuy","Spice and Wolf","The Ancient Magus Bride","Violet Evergarden","A Place Further than the Universe","March Comes in Like a Lion","Nier Automata","Cyberpunk Edgerunners","Bleach Thousand Year Blood War","Oshi no Ko","Frieren Beyond Journey's End"];

// ─── CONSTRAINTS ──────────────────────────────────────────────────────────────
const C={
  romance:{label:{fr:"Genre romance",en:"Romance"},icon:"❤️",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  action:{label:{fr:"Genre action / shonen",en:"Action / Shonen"},icon:"⚔️",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  surnat:{label:{fr:"Genre surnaturel",en:"Supernatural"},icon:"👻",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  slice:{label:{fr:"Slice of life",en:"Slice of life"},icon:"🌸",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  sport:{label:{fr:"Genre sport",en:"Sports anime"},icon:"🏆",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  scifi:{label:{fr:"Genre sci-fi",en:"Sci-fi"},icon:"🚀",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  isekai:{label:{fr:"Genre isekai",en:"Isekai"},icon:"🌀",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  horror:{label:{fr:"Genre horreur",en:"Horror"},icon:"💀",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  english:{label:{fr:"Titre en anglais",en:"English title"},icon:"🌐",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  startM:{label:{fr:'Titre commence par "M"',en:'Title starts with "M"'},icon:"🔤",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  startN:{label:{fr:'Titre commence par "N"',en:'Title starts with "N"'},icon:"🔤",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  startB:{label:{fr:'Titre commence par "B"',en:'Title starts with "B"'},icon:"🔤",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  startD:{label:{fr:'Titre commence par "D"',en:'Title starts with "D"'},icon:"🔤",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  startS:{label:{fr:'Titre commence par "S"',en:'Title starts with "S"'},icon:"🔤",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  startA:{label:{fr:'Titre commence par "A"',en:'Title starts with "A"'},icon:"🔤",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  startF:{label:{fr:'Titre commence par "F"',en:'Title starts with "F"'},icon:"🔤",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  startG:{label:{fr:'Titre commence par "G"',en:'Title starts with "G"'},icon:"🔤",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  startC:{label:{fr:'Titre commence par "C"',en:'Title starts with "C"'},icon:"🔤",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  startV:{label:{fr:'Titre commence par "V"',en:'Title starts with "V"'},icon:"🔤",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  startK:{label:{fr:'Titre commence par "K"',en:'Title starts with "K"'},icon:"🔤",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  oneword:{label:{fr:"Un seul mot dans le titre",en:"One-word title"},icon:"✏️",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  japanese:{label:{fr:"Titre en japonais",en:"Japanese title"},icon:"🇯🇵",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  no_particle:{label:{fr:'Contient "no" dans le titre',en:'Title contains "no"'},icon:"の",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  before2010:{label:{fr:"Sorti avant 2010",en:"Released before 2010"},icon:"📅",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  y2000s:{label:{fr:"Sorti en 2000-2009",en:"Released 2000-2009"},icon:"📼",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  y2010s:{label:{fr:"Sorti en 2010-2019",en:"Released 2010-2019"},icon:"📅",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  y2020s:{label:{fr:"Sorti en 2020+",en:"Released 2020+"},icon:"🆕",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  before2000:{label:{fr:"Sorti avant 2000",en:"Released before 2000"},icon:"📼",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  bones:{label:{fr:"Studio Bones",en:"Studio Bones"},icon:"🦴",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  mappa:{label:{fr:"Studio MAPPA",en:"Studio MAPPA"},icon:"🗺️",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  ufotable:{label:{fr:"Studio ufotable",en:"Studio ufotable"},icon:"⚗️",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  ghibli:{label:{fr:"Studio Ghibli",en:"Studio Ghibli"},icon:"🌿",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  wit:{label:{fr:"Studio WIT",en:"Studio WIT"},icon:"🎬",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  madhouse:{label:{fr:"Studio Madhouse",en:"Studio Madhouse"},icon:"🃏",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  leq12:{label:{fr:"≤ 12 épisodes",en:"≤ 12 episodes"},icon:"📺",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  gt50:{label:{fr:"Plus de 50 épisodes",en:"50+ episodes"},icon:"🎬",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  film:{label:{fr:"Film d'animation",en:"Animated film"},icon:"🎥",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  female:{label:{fr:"Protagoniste féminine",en:"Female protagonist"},icon:"👧",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  jump:{label:{fr:"Adapté Shonen Jump",en:"Shonen Jump adaptation"},icon:"📖",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  original:{label:{fr:"Oeuvre originale",en:"Original work (not adapted)"},icon:"💡",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  light:{label:{fr:"Adapté d'un light novel",en:"Light novel adaptation"},icon:"📝",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  school:{label:{fr:"Thème : lycée / école",en:"Theme: high school"},icon:"🏫",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  death:{label:{fr:"Thème : mort / deuil",en:"Theme: death / grief"},icon:"💔",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  music:{label:{fr:"Thème : musique",en:"Theme: music"},icon:"🎵",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  food:{label:{fr:"Thème : nourriture",en:"Theme: food"},icon:"🍜",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  war:{label:{fr:"Thème : guerre",en:"Theme: war"},icon:"🛡️",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  magic:{label:{fr:"Thème : magie",en:"Theme: magic"},icon:"✨",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  mc_evil:{label:{fr:"Le personnage principal devient antagoniste",en:"MC turns villain"},icon:"😈",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
  duo_girls:{label:{fr:"Duo de protagonistes féminines",en:"Female duo protagonists"},icon:"👯",ci:"ci-pink",cl:"lc-pink",ri:"ri-pink",rl:"rl-pink"},
  nonlinear:{label:{fr:"Narration non-linéaire",en:"Non-linear storytelling"},icon:"🔀",ci:"ci-teal",cl:"lc-teal",ri:"ri-teal",rl:"rl-teal"},
  openend:{label:{fr:"Fin ambiguë ou ouverte",en:"Ambiguous / open ending"},icon:"❓",ci:"ci-purple",cl:"lc-purple",ri:"ri-purple",rl:"rl-purple"},
};
function cLabel(id){
  if(!C[id]){console.error('Unknown constraint:',id);return id;}
  return C[id].label[lang]||C[id].label.fr||id;
}

// ─── GRIDS POOL ───────────────────────────────────────────────────────────────
const GRIDS_POOL={
  easy:[
    {cols:["romance","action","surnat"],rows:["english","startM","before2010"],cells:[
      [{hint:"Ex: Toradora!",answers:["toradora","your lie in april","love hina","clannad after story","say i love you","horimiya","ao haru ride"]},{hint:"Ex: Bleach",answers:["bleach","naruto","one piece","dragon ball z","inuyasha","fairy tail","attack on titan","hunter x hunter"]},{hint:"Ex: Noragami",answers:["noragami","soul eater","blue exorcist","d gray man","angel beats","another","death note","black butler"]}],
      [{hint:"Ex: Maid Sama!",answers:["maid sama","maid-sama","marmalade boy","my little monster","monthly girls nozaki kun","my dress up darling"]},{hint:"Ex: My Hero Academia",answers:["my hero academia","mob psycho 100","magi","medaka box","made in abyss","monster","mashle"]},{hint:"Ex: Mushishi",answers:["mushishi","mononoke","madoka magica","made in abyss","mob psycho 100","magi"]}],
      [{hint:"Ex: Clannad",answers:["clannad","chobits","cardcaptor sakura","fruits basket","inuyasha","nana","maison ikkoku","boys over flowers"]},{hint:"Ex: Naruto",answers:["naruto","dragon ball z","one piece","bleach","saint seiya","yu yu hakusho","hajime no ippo","hunter x hunter","rurouni kenshin","slam dunk"]},{hint:"Ex: Inuyasha",answers:["inuyasha","spirited away","princess mononoke","natsumes book of friends","ghost hound","ghost in the shell","mushishi","cowboy bebop"]}]
    ]},
    {cols:["slice","sport","scifi"],rows:["y2010s","startS","leq12"],cells:[
      [{hint:"Ex: Horimiya",answers:["horimiya","anohana","plastic memories","barakamon","shirobako","skip and loafer","wotakoi","silver spoon"]},{hint:"Ex: Haikyuu",answers:["haikyuu","kuroko s basketball","free","yowamushi pedal","sk8 the infinity"]},{hint:"Ex: Steins;Gate",answers:["steins gate","psycho pass","terror in resonance","erased","shinsekai yori"]}],
      [{hint:"Ex: Shirobako",answers:["shirobako","silver spoon","sakurasou"]},{hint:"Ex: SK8 the Infinity",answers:["sk8 the infinity","stars align"]},{hint:"Ex: Steins;Gate",answers:["steins gate","sword art online","shinsekai yori"]}],
      [{hint:"Ex: Barakamon",answers:["barakamon","blend s","sweetness and lightning"]},{hint:"Ex: Haikyuu",answers:["haikyuu","hajime no ippo","hanebado"]},{hint:"Ex: Steins;Gate",answers:["steins gate","selector infected wixoss"]}]
    ]},
    {cols:["no_particle","death","school"],rows:["y2020s","female","startD"],cells:[
      [{hint:"Ex: Frieren (Sousou no Frieren)",answers:["sousou no frieren","frieren","frieren beyond journey s end","kimi no na wa","your name","ore no imouto","sword art online"]},{hint:"Ex: Demon Slayer",answers:["demon slayer","jujutsu kaisen","ranking of kings","wonder egg priority","vivy","86 eighty six"]},{hint:"Ex: Spy x Family",answers:["spy x family","bocchi the rock","my dress up darling","komi san","skip and loafer"]}],
      [{hint:"Ex: Oshi no Ko",answers:["oshi no ko","lycoris recoil","violet evergarden","a place further than the universe"]},{hint:"Ex: Wonder Egg Priority",answers:["wonder egg priority","vivy fluorite eyes song","86 eighty six"]},{hint:"Ex: My Dress-Up Darling",answers:["my dress up darling","dress up darling"]}],
      [{hint:"Ex: Dungeon Meshi",answers:["dungeon meshi","delicious in dungeon","demon slayer","dororo","dr stone"]},{hint:"Ex: Demon Slayer",answers:["demon slayer","dr stone","dungeon meshi","dororo"]},{hint:"Ex: Dungeon Meshi",answers:["dungeon meshi","delicious in dungeon","dororo"]}]
    ]},
    {cols:["romance","scifi","music"],rows:["before2000","japanese","film"],cells:[
      [{hint:"Ex: Marmalade Boy",answers:["marmalade boy","boys over flowers","kimagure orange road","maison ikkoku","video girl ai","fushigi yugi"]},{hint:"Ex: Akira",answers:["akira","ghost in the shell","neon genesis evangelion","patlabor"]},{hint:"Ex: Nana",answers:["nana","beck","nodame cantabile"]}],
      [{hint:"Ex: Maison Ikkoku",answers:["maison ikkoku","kimagure orange road","ranma 1 2","ranma","fushigi yugi"]},{hint:"Ex: Neon Genesis Evangelion",answers:["neon genesis evangelion","evangelion","serial experiments lain","ghost in the shell","lain"]},{hint:"Ex: Nana",answers:["nana","beck","nodame cantabile"]}],
      [{hint:"Ex: Maison Ikkoku (film)",answers:["maison ikkoku"]},{hint:"Ex: Akira",answers:["akira","ghost in the shell","perfect blue","paprika"]},{hint:"Ex: Nana (film)",answers:["nana"]}]
    ]},
    {cols:["action","magic","mc_evil"],rows:["mappa","startB","gt50"],cells:[
      [{hint:"Ex: Jujutsu Kaisen",answers:["jujutsu kaisen","chainsaw man","attack on titan","vinland saga","dororo","banana fish"]},{hint:"Ex: Madoka Magica",answers:["madoka magica"]},{hint:"Ex: Code Geass",answers:["code geass","death note","re zero","rezero","overlord","tokyo ghoul"]}],
      [{hint:"Ex: Banana Fish",answers:["banana fish","black clover","berserk","bleach","blue exorcist"]},{hint:"Ex: Black Clover",answers:["black clover","blue exorcist","black butler"]},{hint:"Ex: Bleach (Aizen)",answers:["bleach","black clover","berserk"]}],
      [{hint:"Ex: Attack on Titan",answers:["attack on titan","jujutsu kaisen","chainsaw man"]},{hint:"Ex: Black Clover",answers:["black clover","bleach","fairy tail"]},{hint:"Ex: Bleach",answers:["bleach","black clover","fairy tail","naruto","one piece"]}]
    ]},
  ],
  hard:[
    {cols:["bones","female","jump"],rows:["y2000s","gt50","oneword"],cells:[
      [{hint:"Ex: Fullmetal Alchemist",answers:["fullmetal alchemist","wolfs rain","wolf s rain","ouran high school host club","eureka seven","darker than black","rahxephon"]},{hint:"Ex: Claymore",answers:["claymore","ouran high school host club","ouran","soul eater","cardcaptor sakura"]},{hint:"Ex: Hikaru no Go",answers:["hikaru no go","one piece","naruto","bleach","prince of tennis","katekyo hitman reborn","d gray man"]}],
      [{hint:"Ex: Soul Eater",answers:["soul eater","fairy tail","eureka seven","star driver"]},{hint:"Ex: Magi",answers:["magi","fairy tail","bleach","one piece","naruto","black clover"]},{hint:"Ex: Bleach",answers:["bleach","naruto","one piece","dragon ball super","fairy tail","black clover","gintama"]}],
      [{hint:"Ex: Noragami",answers:["noragami","darker than black","heroman","bungou stray dogs","dororo"]},{hint:"Ex: Beastars",answers:["beastars","claymore","another","overlord","monster"]},{hint:"Ex: Gintama",answers:["gintama","bleach","naruto","haikyuu","boruto"]}]
    ]},
    {cols:["ghibli","original","leq12"],rows:["film","female","before2000"],cells:[
      [{hint:"Ex: Spirited Away",answers:["spirited away","princess mononoke","howl s moving castle","my neighbor totoro","kiki s delivery service","nausicaa","grave of the fireflies","wolf children"]},{hint:"Ex: Perfect Blue",answers:["perfect blue","paprika","akira","millennium actress","summer wars","belle","a silent voice","your name","weathering with you","liz and the blue bird"]},{hint:"Ex: A Silent Voice",answers:["a silent voice","your name","weathering with you","belle","summer wars","wolf children","mirai","liz and the blue bird"]}],
      [{hint:"Ex: Princess Mononoke",answers:["princess mononoke","kiki s delivery service","my neighbor totoro","nausicaa","spirited away"]},{hint:"Ex: Perfect Blue",answers:["perfect blue","paprika","millennium actress","belle","a silent voice"]},{hint:"Ex: A Silent Voice",answers:["a silent voice","belle","weathering with you","liz and the blue bird"]}],
      [{hint:"Ex: My Neighbor Totoro",answers:["my neighbor totoro","kiki s delivery service","nausicaa","grave of the fireflies","castle in the sky","only yesterday"]},{hint:"Ex: Akira",answers:["akira","perfect blue","millennium actress","ghost in the shell"]},{hint:"Ex: Akira",answers:["akira","ghost in the shell"]}]
    ]},
    {cols:["mc_evil","nonlinear","openend"],rows:["y2010s","leq12","startC"],cells:[
      [{hint:"Ex: Code Geass / Death Note",answers:["code geass","death note","tokyo ghoul","attack on titan","overlord","re zero","rezero","talentless nana"]},{hint:"Ex: Erased / Steins;Gate",answers:["erased","steins gate","puella magi madoka magica","madoka magica","mawaru penguindrum","tatami galaxy"]},{hint:"Ex: Attack on Titan / Made in Abyss",answers:["attack on titan","erased","made in abyss","anohana","devilman crybaby","terror in resonance"]}],
      [{hint:"Ex: Code Geass (2 saisons)",answers:["code geass","death note","the promised neverland","talentless nana"]},{hint:"Ex: Madoka Magica",answers:["madoka magica","puella magi madoka magica","steins gate","erased"]},{hint:"Ex: Anohana / Angel Beats",answers:["anohana","your lie in april","a silent voice","angel beats","death parade"]}],
      [{hint:"Ex: Code Geass",answers:["code geass"]},{hint:"Ex: Steins;Gate",answers:["steins gate","c control"]},{hint:"Ex: Clannad",answers:["clannad","clannad after story","code geass","cowboy bebop"]}]
    ]},
    {cols:["no_particle","duo_girls","openend"],rows:["madhouse","y2000s","startN"],cells:[
      [{hint:"Ex: Death Note",answers:["death note","elfen lied","claymore","trigun","hunter x hunter","chobits","natsume no yuujinchou"]},{hint:"Ex: Chobits",answers:["chobits","black lagoon","elfen lied"]},{hint:"Ex: Death Note / Elfen Lied",answers:["death note","elfen lied","overlord","no game no life","spice and wolf","neon genesis evangelion"]}],
      [{hint:"Ex: Chobits / Natsume",answers:["chobits","natsume yuujinchou","natsumes book of friends","nana","noir"]},{hint:"Ex: Noir",answers:["noir","nana"]},{hint:"Ex: Nana / Chobits",answers:["nana","chobits","no game no life"]}],
      [{hint:"Ex: Natsume's Book of Friends",answers:["natsumes book of friends","natsume yuujinchou","noir","nana"]},{hint:"Ex: Noir",answers:["noir","nana"]},{hint:"Ex: No Game No Life",answers:["no game no life","nisekoi","noragami","natsumes book of friends"]}]
    ]},
    {cols:["music","war","mc_evil"],rows:["wit","startV","openend"],cells:[
      [{hint:"Ex: Vinland Saga",answers:["vinland saga","attack on titan"]},{hint:"Ex: Vinland Saga",answers:["vinland saga","attack on titan","drifters"]},{hint:"Ex: Attack on Titan",answers:["attack on titan","vinland saga"]}],
      [{hint:"Ex: Violet Evergarden",answers:["violet evergarden","vinland saga"]},{hint:"Ex: Vinland Saga",answers:["vinland saga"]},{hint:"Ex: Vinland Saga",answers:["vinland saga"]}],
      [{hint:"Ex: Violet Evergarden",answers:["violet evergarden","neon genesis evangelion","serial experiments lain","madoka magica","erased","a silent voice"]},{hint:"Ex: Vinland Saga",answers:["vinland saga","attack on titan","drifters","grave of the fireflies"]},{hint:"Ex: Neon Genesis Evangelion",answers:["neon genesis evangelion","evangelion","serial experiments lain","madoka magica","erased","cowboy bebop"]}]
    ]},
  ]
};

// ─── EPOCH : 12 juin 2026 ─────────────────────────────────────────────────────
const EPOCH=new Date('2026-06-12T00:00:00');
function dayIndex(date){const d=date||new Date();return Math.floor((d-EPOCH)/86400000);}
function dayLabel(idx){
  const d=new Date(EPOCH.getTime()+idx*86400000);
  const fr=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const en=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  return lang==='fr'?fr:en;
}
function todayIdx(){return Math.max(0,dayIndex());}
function getGrid(diff,idx){const p=GRIDS_POOL[diff];return p[((idx%p.length)+p.length)%p.length];}

// ─── COUNTDOWN ────────────────────────────────────────────────────────────────
function updateCountdown(){
  const now=new Date(),midnight=new Date();midnight.setHours(24,0,0,0);
  const diff=midnight-now;
  const h=String(Math.floor(diff/3600000)).padStart(2,'0');
  const m=String(Math.floor((diff%3600000)/60000)).padStart(2,'0');
  const s=String(Math.floor((diff%60000)/1000)).padStart(2,'0');
  document.getElementById('countdown').textContent=`${h}:${m}:${s}`;
  if(diff<1000)setTimeout(()=>{resetGame();buildGrid();updateProgress();},1200);
}
setInterval(updateCountdown,1000);updateCountdown();

// ─── STATE ────────────────────────────────────────────────────────────────────
let currentDiff='easy',correctCount=0,totalScore=0,cellStates={};
let cellGuesses={}; // wrong guess count per cell
let activeDropdown=null,highlightedIdx=-1;
let giveupIsArc=false;
let arcDiff='easy',arcIdx=null,arcCorrectCount=0,arcCellStates={},arcCellGuesses={};

const HINT_THRESHOLD=10;

function normalize(s){return s.toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();}
function getCoords(key){const[r,c]=key.split('-').map(Number);return{r,c};}

// ─── TABS ─────────────────────────────────────────────────────────────────────
function showTab(tab){
  ['game','archive'].forEach(id=>{
    document.getElementById('page-'+id).classList.toggle('active',id===tab);
    document.getElementById('tab-'+id).classList.toggle('active',id===tab);
  });
  if(tab==='archive')buildArchive();
}

// ─── ARCHIVE ──────────────────────────────────────────────────────────────────
function buildArchive(){
  const grid=document.getElementById('archiveGrid');
  const today=todayIdx();
  if(today<=0){grid.innerHTML=`<div class="archive-empty"><div class="big">🗂</div>${lang==='fr'?'Aucune archive pour l\'instant. Reviens demain !':'No archives yet. Come back tomorrow!'}</div>`;return;}
  grid.innerHTML=Array.from({length:Math.min(today,30)},(_,i)=>{
    const idx=today-1-i;
    const d=new Date(EPOCH.getTime()+idx*86400000);
    const dayFr=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
    const dayEn=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
    const label=(lang==='fr'?dayFr:dayEn);
    const capLabel=label.charAt(0).toUpperCase()+label.slice(1);
    return `<div class="archive-card" onclick="openArchive(${idx})">
      <div class="arc-date">${lang==='fr'?'Grille du':'Grid for'}</div>
      <div class="arc-day">${capLabel}</div>
      <div class="arc-pills"><span class="arc-pill arc-pill-easy">Easy</span><span class="arc-pill arc-pill-hard">Hard</span></div>
    </div>`;
  }).join('');
}
function openArchive(idx){
  arcIdx=idx;arcDiff='easy';arcCorrectCount=0;arcCellStates={};arcCellGuesses={};
  document.getElementById('archiveList').style.display='none';
  document.getElementById('archiveGame').style.display='block';
  const d=new Date(EPOCH.getTime()+idx*86400000);
  const label=(lang==='fr'?d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}));
  document.getElementById('arcGameTitle').textContent=label.charAt(0).toUpperCase()+label.slice(1);
  document.getElementById('arcGameSub').textContent=`Archive — grille #${idx+1}`;
  document.getElementById('arcbtn-easy').className='diff-btn active-easy';
  document.getElementById('arcbtn-hard').className='diff-btn';
  document.getElementById('arcWinBanner').classList.remove('show');
  buildArcGrid();arcUpdateProgress();
}
function showArchiveList(){document.getElementById('archiveList').style.display='block';document.getElementById('archiveGame').style.display='none';}

// ─── AUTOCOMPLETE (API ANILIST) ───────────────────────────────────────────────
function getDropdown(pfx,key){return document.getElementById('dropdown-'+pfx+key);}
function hideDropdown(pfx,key){const l=getDropdown(pfx,key);if(l)l.innerHTML='';if(activeDropdown===pfx+key)activeDropdown=null;highlightedIdx=-1;}

function pickSuggestion(pfx,key,name){
  const inp=document.getElementById(pfx+'input-'+key);
  if(inp)inp.value=name;
  hideDropdown(pfx,key);
  if(pfx==='arc-')arcResolveCell(key,true);else resolveCell(key,true);
}

function handleKeyNav(e,pfx,key){
  const list=getDropdown(pfx,key);
  const items=list?list.querySelectorAll('.autocomplete-item'):[];
  if(!items.length){if(e.key==='Enter'){if(pfx==='arc-')arcResolveCell(key,true);else resolveCell(key,true);}return;}
  if(e.key==='ArrowDown'){e.preventDefault();highlightedIdx=Math.min(highlightedIdx+1,items.length-1);items.forEach((it,i)=>it.classList.toggle('highlighted',i===highlightedIdx));}
  else if(e.key==='ArrowUp'){e.preventDefault();highlightedIdx=Math.max(highlightedIdx-1,0);items.forEach((it,i)=>it.classList.toggle('highlighted',i===highlightedIdx));}
  else if(e.key==='Enter'){e.preventDefault();if(highlightedIdx>=0&&items[highlightedIdx]){const name=items[highlightedIdx].querySelector('span:last-child').textContent.trim();pickSuggestion(pfx,key,name);}else{hideDropdown(pfx,key);if(pfx==='arc-')arcResolveCell(key,true);else resolveCell(key,true);}}
  else if(e.key==='Escape')hideDropdown(pfx,key);
}

// Timer global pour éviter de harceler l'API à chaque lettre (Debounce)
let debounceTimer;

function onInput(pfx, key) {
  const states = pfx === 'arc-' ? arcCellStates : cellStates;
  if (states[key] === 'correct') return;

  const inp = document.getElementById(pfx + 'input-' + key);
  const wrap = document.getElementById(pfx + 'wrap-' + key);
  const err = document.getElementById(pfx + 'err-' + key);

  if (wrap) wrap.classList.remove('wrap-wrong');
  if (err) err.textContent = '';

  const q = inp.value.trim();
  const list = getDropdown(pfx, key);

  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(async () => {
    if (!q || q.length < 2) {
      if (list) list.innerHTML = '';
      return;
    }

    // Appel direct de l'API externe AniList
    const suggestions = await searchAnimeFromAniList(q);
    if (!list) return;

    if (!suggestions.length) {
      list.innerHTML = '';
      return;
    }

    // Génération propre du menu déroulant
    list.innerHTML = suggestions.map(name => {
      return `<div class="autocomplete-item" onmousedown="pickSuggestion('${pfx}','${key}','${name.replace(/'/g, "\\'")}')">
        <span>🎌</span>
        <span>${name}</span>
      </div>`;
    }).join('');

    highlightedIdx = -1;
    activeDropdown = pfx + key;
  }, 300);
}

// Requête GraphQL sécurisée vers AniList
async function searchAnimeFromAniList(query) {
  const graphqlQuery = `
    query ($search: String) {
      Page(page: 1, perPage: 8) {
        media(search: $search, type: ANIME) {
          title {
            romaji
            english
          }
        }
      }
    }
  `;

  try {
    const response = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ query: graphqlQuery, variables: { search: query } })
    });

    const result = await response.json();
    if (!result.data || !result.data.Page || !result.data.Page.media) return [];
    
    return result.data.Page.media.map(anime => {
      // Priorité au titre anglais s'il existe, sinon le Romaji officiel
      return anime.title.english || anime.title.romaji;
    });
  } catch (error) {
    console.error("Erreur AniList:", error);
    return [];
  }
}

// ─── VALIDATION DE LA GRILLE DU JOUR ─────────────────────────────────
async function resolveCell(key, isSubmit = false) {
  if (cellStates[key] === 'correct') return;

  const inp = document.getElementById('input-' + key);
  const wrap = document.getElementById('wrap-' + key);
  const err = document.getElementById('err-' + key);
  const cell = document.getElementById('cell-' + key);
  if (!inp || !inp.value.trim()) return;

  const guess = inp.value.trim();
  const { r, c } = getCoords(key);
  const gridData = getGrid(currentDiff, todayIdx());
  
  // 1. Récupération des contraintes de la ligne et de la colonne
  const colConstraint = gridData.cols[c];
  const rowConstraint = gridData.rows[r];
  const cellData = gridData.cells[r][c];

// 2. Interrogation de l'API AniList pour l'animé tapé
  const animeMetadata = await fetchAnimeDetails(guess);
  if (!animeMetadata) return;

  const animeId = animeMetadata.id; // L'ID unique d'AniList (ex: 20 pour Naruto)
  const currentTitle = (animeMetadata.title.english || animeMetadata.title.romaji).toLowerCase();

  // Vérification des doublons (ID exact ou titre qui contient une franchise déjà utilisée)
  let isDuplicate = false;
  for (let k in cellStates) {
    if (cellStates[k] === 'correct' && cellStates[k + '-id'] === animeId) {
      isDuplicate = true;
    }
    // Si l'utilisateur a déjà utilisé "Naruto", on bloque "Naruto Shippuden"
    if (cellStates[k] === 'correct' && cellStates[k + '-title'] && 
       (currentTitle.includes(cellStates[k + '-title']) || cellStates[k + '-title'].includes(currentTitle))) {
      isDuplicate = true;
    }
  }

  if (isDuplicate) {
    if (err) err.textContent = "Vous avez déjà utilisé cet animé (ou sa suite) !";
    if (wrap) {
      wrap.classList.add('wrap-wrong');
      setTimeout(() => wrap.classList.remove('wrap-wrong'), 300);
    }
    return;
  }
  
  // 3. Vérification : Est-ce que l'animé remplit les deux critères ?
  const matchCol = validateConstraint(animeMetadata, colConstraint) || isMatchingAnime(guess, cellData.answers);
  const matchRow = validateConstraint(animeMetadata, rowConstraint) || isMatchingAnime(guess, cellData.answers);

  if (matchCol && matchRow && animeMetadata) {
    cellStates[key] = 'correct';
    cellStates[key + '-id'] = animeId;        // Sauvegarde l'ID
    cellStates[key + '-title'] = currentTitle; // Sauvegarde le nom
    correctCount++;
    
    cell.classList.add('state-correct');
    const finalTitle = animeMetadata.title.english || animeMetadata.title.romaji;
    
    cell.innerHTML = `
      <div class="cell-correct-name">
        <div class="check-dot"></div>
        <div class="anime-title">${finalTitle}</div>
      </div>
      <div class="cell-meta"></div>
    `;
    
    updateProgress();
    
    if (correctCount === 9) {
      document.getElementById('winBanner').classList.add('show');
      addScoreToUser(100);
      renderLeaderboard();
    }
  } else if (isSubmit) {
    cellGuesses[key] = (cellGuesses[key] || 0) + 1;
    if (wrap) {
      wrap.classList.add('wrap-wrong');
      setTimeout(() => wrap.classList.remove('wrap-wrong'), 300);
    }
    if (err) err.textContent = t('err_guess');
  }
}

// Déclenché par le bouton "✓ Vérifier" de la grille principale
function checkAll() {
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      resolveCell(`${r}-${c}`, true);
    }
  }
}

// ─── VALIDATION DE LA GRILLE DES ARCHIVES ─────────────────────────────
function arcResolveCell(key, isSubmit = false) {
  if (arcCellStates[key] === 'correct') return;

  const inp = document.getElementById('arc-input-' + key);
  const wrap = document.getElementById('arc-wrap-' + key);
  const err = document.getElementById('arc-err-' + key);
  const cell = document.getElementById('arc-cell-' + key);
  if (!inp || !inp.value.trim()) return;

  const guess = inp.value.trim();
  const { r, c } = getCoords(key);
  const gridData = getGrid(arcDiff, arcIdx);
  const cellData = gridData.cells[r][c];

  const isCorrect = isMatchingAnime(guess, cellData.answers);

  if (isCorrect) {
    arcCellStates[key] = 'correct';
    arcCorrectCount++;
    
    cell.classList.add('state-correct');
    const displayTitle = cellData.answers.find(ans => normalize(ans) === normalize(guess)) || cellData.answers[0];
    
    cell.innerHTML = `
      <div class="cell-correct-name">
        <div class="check-dot"></div>
        <div class="anime-title">${displayTitle}</div>
      </div>
      <div class="cell-meta"></div>
    `;
    
    arcUpdateProgress();
    
    if (arcCorrectCount === 9) {
      document.getElementById('arcWinBanner').classList.add('show');
    }
  } else if (isSubmit) {
    arcCellGuesses[key] = (arcCellGuesses[key] || 0) + 1;
    if (wrap) {
      wrap.classList.add('wrap-wrong');
      setTimeout(() => wrap.classList.remove('wrap-wrong'), 300);
    }
    if (err) err.textContent = t('err_guess');
  }
}

function giveUp() {
  if (!confirm("Êtes-vous sûr de vouloir abandonner cette grille ?")) return;

  const idx = todayIdx();
  const gridData = getGrid(currentDiff, idx);

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const key = `${r}-${c}`;
      if (cellStates[key] !== 'correct') {
        const cell = document.getElementById('cell-' + key);
        if (cell) {
          cell.classList.add('state-reveal'); // Ajoute un style visuel d'abandon
          const defaultAnswer = gridData.cells[r][c].hint || "Non trouvé";
          cell.innerHTML = `
            <div class="cell-revealed-name">
              <span class="reveal-cross">❌</span> ${defaultAnswer}
            </div>
          `;
        }
      }
    }
  }
  // Bloquer les inputs restants
  document.querySelectorAll('.cell-input').forEach(input => input.disabled = true);
  alert("Dommage ! Retentez votre chance demain !");
}

// Déclenché par le bouton "✓ Vérifier" de la grille archive
function arcCheckAll() {
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      arcResolveCell(`${r}-${c}`, true);
    }
  }
}

function buildGrid() {
  const gridTable = document.getElementById('gameGrid');
  if (!gridTable) return;

  const idx = todayIdx();
  const gridData = getGrid(currentDiff, idx);
  
  // 1. Génération de l'en-tête (Colonnes)
  let html = `<thead><tr><th class="corner-cell"><div class="corner-inner"><div class="corner-icon">🧩</div><div class="corner-hint">${t('corner_hint')}</div></div></th>`;
  
  gridData.cols.forEach(colId => {
    const constraint = C[colId];
    html += `<th class="col-head">
      <div class="col-icon-wrap ${constraint.ci}">${constraint.icon}</div>
      <div class="col-head-label ${constraint.cl}">${cLabel(colId)}</div>
    </th>`;
  });
  html += `</tr></thead><tbody>`;

  // 2. Génération des lignes (Rows)
  gridData.rows.forEach((rowId, rIdx) => {
    const constraint = C[rowId];
    html += `<tr><th class="row-head">
      <div class="row-head-inner">
        <div class="row-icon-wrap ${constraint.ri}">${constraint.icon}</div>
        <div class="row-head-label ${constraint.rl}">${cLabel(rowId)}</div>
      </div>
    </th>`;
    
    // 3. Génération des cellules de saisie
    for (let cIdx = 0; cIdx < 3; cIdx++) {
      const key = `${rIdx}-${cIdx}`;
      html += `<td class="game-cell" id="cell-${key}">
        <div class="autocomplete-wrap">
          <div class="cell-input-wrap" id="wrap-${key}">
            <input type="text" class="cell-input" id="input-${key}" placeholder="Titre..." oninput="onInput('', '${key}')" onkeydown="handleKeyNav(event, '', '${key}')">
          </div>
          <div class="autocomplete-list" id="dropdown-${key}"></div>
        </div>
        <div class="cell-meta">
          <div class="cell-error-msg" id="err-${key}"></div>
          <div class="cell-hint">${gridData.cells[rIdx][cIdx].hint}</div>
        </div>
      </td>`;
    }
    html += `</tr>`;
  });
  
  html += `</tbody>`;
  gridTable.innerHTML = html;
}

// Vérification flexible pour regrouper les suites et saisons
function isMatchingAnime(guess, answersList) {
  const normalizedGuess = normalize(guess);
  
  return answersList.some(ans => {
    const normalizedAns = normalize(ans);
    
    // 1. Correspondance exacte
    if (normalizedAns === normalizedGuess) return true;
    
    // 2. Gestion des franchises (ex: "Naruto" valide "Naruto Shippuden")
    if (normalizedGuess.length >= 4 && normalizedAns.includes(normalizedGuess)) return true;
    if (normalizedAns.length >= 4 && normalizedGuess.includes(normalizedAns)) return true;
    
    return false;
  });
}


function setDifficulty(diff) {
  currentDiff = diff;
  document.getElementById('btn-easy').classList.toggle('active-easy', diff === 'easy');
  document.getElementById('btn-hard').classList.toggle('active-hard', diff === 'hard');
  buildGrid();
}

function resetGame() {
  cellStates = {};
  cellGuesses = {};
  correctCount = 0;
}

function updateProgress() {
  const filledEl = document.getElementById('progressFilled');
  const fillEl = document.getElementById('progressFill');
  if (filledEl && fillEl) {
    filledEl.textContent = correctCount;
    fillEl.style.width = `${(correctCount / 9) * 100}%`;
  }
}

async function fetchAnimeDetails(title) {
  const query = `
    query ($search: String) {
      Media(search: $search, type: ANIME) {
        title { romaji english }
        genres
        tags { name }
        episodes
        startDate { year }
        studios(isMain: true) { nodes { name } }
      }
    }
  `;
  try {
    const response = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { search: title } })
    });
    const res = await response.json();
    return res.data?.Media || null;
  } catch (e) {
    console.error("Erreur lors de la vérification AniList:", e);
    return null;
  }
}

async function fetchAnimeDetails(title) {
  const query = `
    query ($search: String) {
      Media(search: $search, type: ANIME) {
        title { romaji english }
        genres
        episodes
        startDate { year }
        studios(isMain: true) { nodes { name } }
      }
    }
  `;
  try {
    const response = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { search: title } })
    });
    const res = await response.json();
    return res.data?.Media || null;
  } catch (e) {
    console.error("Erreur lors de la vérification AniList:", e);
    return null;
  }
}

function validateConstraint(animeData, constraintId) {
  if (!animeData) return false;
  
  const mainTitle = (animeData.title.english || animeData.title.romaji).toLowerCase();
  const genres = animeData.genres || [];
  // On extrait et normalise tous les tags thématiques d'AniList
  const tags = animeData.tags?.map(t => t.name.toLowerCase()) || []; 
  const year = animeData.startDate?.year || 0;
  const episodes = animeData.episodes || 0;
  const studio = animeData.studios?.nodes[0]?.name?.toLowerCase() || "";

  switch (constraintId) {
    // Genres Principaux
    case 'action': return genres.includes('Action');
    case 'romance': return genres.includes('Romance');
    case 'surnat': return genres.includes('Supernatural');
    case 'slice': return genres.includes('Slice of Life');
    case 'sport': return genres.includes('Sports');
    case 'scifi': return genres.includes('Sci-Fi');
    case 'horror': return genres.includes('Horror');
    
    // Thèmes et Tags (Correction Magie & autres)
    case 'magic': return tags.includes('magic') || genres.includes('Fantasy') || tags.includes('mahout shoujo');
    case 'school': return tags.includes('school') || tags.includes('high school');
    case 'war': return tags.includes('war') || tags.includes('military');
    case 'music': return genres.includes('Music') || tags.includes('music');
    case 'food': return tags.includes('food') || tags.includes('cooking');
    case 'death': return tags.includes('death');

    // Lettres de début
    case 'startB': return mainTitle.startsWith('b');
    case 'startM': return mainTitle.startsWith('m');
    case 'startN': return mainTitle.startsWith('n');
    case 'startD': return mainTitle.startsWith('d');
    case 'startS': return mainTitle.startsWith('s');
    case 'startA': return mainTitle.startsWith('a');

    // Années et Épisodes
    case 'leq12': return episodes > 0 && episodes <= 12;
    case 'gt50': return episodes > 50;
    case 'y2010s': return year >= 2010 && year <= 2019;
    case 'y2020s': return year >= 2020;
    case 'before2010': return year < 2010;

    // Studios
    case 'mappa': return studio.includes('mappa');
    case 'bones': return studio.includes('bones');
    case 'ufotable': return studio.includes('ufotable');

    default: 
      return false; 
  }
}
// Exécution immédiate au chargement de la page
applyLang();
buildGrid();
updateProgress();