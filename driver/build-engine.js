// ─── EMB BUILD ENGINE ────────────────────────────────────────────────────────
// Live checklist → ideal driver build → equipment recommendations.
// Mounted by driver/index.html as the "Build" tab. Numbers come from the "Equipment Comparison"
// tab of Profiles_Equipment_Research_with_SportsBox.xlsx (Dec 15, 2026). To refresh: replace BUILD_DATA.
var BuildEngine = (function () {
'use strict';

// Each spec is [group average, players behind that average].
// lowSpin is [players on a low-spin model (LS / LST / TD / GTS4), players with a known head].
// Ventus Black TR counts as handle 5 / mid 5 / tip 4 for every player on it (decided Dec 15, 2026).
var BUILD_DATA = {
  minPlayers: 3, // averages from fewer players than this are left out of the file
  // Shaft profiles tour players use, [handle, mid, tip], and how many rated players in each group use each one.
  profiles: [[5, 4, 5], [5, 5, 4], [2, 2, 4], [3, 4, 5], [4, 4, 5], [2, 3, 2], [3, 4, 2], [4, 5, 3], [5, 3, 2], [2, 4, 4], [5, 3, 4], [3, 4, 3], [3, 4, 4], [3, 5, 4]],
  profileAll: [10, 4, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 1],
  profileBy: {
    grip: {"On Top": [4, 1, 0, 1, 2, 1, 0, 0, 1, 0, 0, 1, 1, 1], "Side On": [0, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0], "Under": [4, 1, 1, 0, 1, 1, 2, 1, 1, 1, 1, 0, 0, 0]},
    post: {"Front": [1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0], "Center": [3, 2, 0, 0, 1, 1, 0, 2, 0, 1, 0, 1, 0, 0], "Rear": [4, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0]},
    shape: {"Fade": [6, 1, 1, 2, 1, 2, 1, 0, 1, 0, 0, 1, 1, 0], "Draw": [2, 0, 1, 0, 0, 0, 0, 2, 0, 1, 1, 0, 0, 0]},
    swayGap: {"Small": [2, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0], "Medium": [2, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0], "Large": [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]},
    pelvisSway: {"Small": [2, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0], "Medium": [2, 0, 0, 1, 2, 0, 0, 1, 0, 0, 1, 0, 0, 0], "Large": [2, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0]},
    chestLift: {"Small": [1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0], "Medium": [3, 2, 0, 0, 0, 0, 1, 2, 0, 1, 0, 0, 0, 0], "Large": [2, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0]},
    clubHandGap: {"Negative": [4, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 0], "Near zero": [2, 0, 1, 2, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], "Positive": [2, 1, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 0]},
    leadElbow: {"Bent": [], "Medium": [], "Straight": []},
  },
  all: {"players": 61, "specs": {"loft": [9.252, 56], "length": [45.116, 11], "weight": [69.578, 51], "handle": [3.917, 36], "mid": [3.889, 36], "tip": [4.0, 39]}, "lowSpin": [30, 59]},
  groups: {
    grip: {
      "On Top": {"players": 21, "specs": {"loft": [9.083, 18], "length": [45.156, 4], "weight": [70.647, 17], "handle": [4.0, 13], "mid": [4.0, 13], "tip": [4.071, 14]}, "lowSpin": [8, 20]},
      "Side On": {"players": 7, "specs": {"loft": [9.15, 6], "length": [null, 2], "weight": [70.667, 6], "handle": [3.5, 4], "mid": [4.0, 4], "tip": [4.0, 4]}, "lowSpin": [2, 7]},
      "Under": {"players": 18, "specs": {"loft": [9.761, 18], "length": [45.2, 5], "weight": [68.139, 18], "handle": [3.929, 14], "mid": [3.786, 14], "tip": [3.75, 16]}, "lowSpin": [11, 18]},
    },
    post: {
      "Front": {"players": 7, "specs": {"loft": [9.036, 7], "length": [null, 2], "weight": [74.357, 7], "handle": [3.0, 5], "mid": [3.4, 5], "tip": [3.5, 6]}, "lowSpin": [5, 7]},
      "Center": {"players": 15, "specs": {"loft": [9.617, 15], "length": [45.2, 5], "weight": [67.833, 15], "handle": [4.0, 11], "mid": [4.273, 11], "tip": [3.923, 13]}, "lowSpin": [7, 15]},
      "Rear": {"players": 8, "specs": {"loft": [9.738, 8], "length": [null, 1], "weight": [69.125, 8], "handle": [4.143, 7], "mid": [3.714, 7], "tip": [4.857, 7]}, "lowSpin": [4, 8]},
    },
    shape: {
      "Fade": {"players": 23, "specs": {"loft": [9.004, 23], "length": [45.072, 9], "weight": [71.5, 22], "handle": [3.824, 17], "mid": [3.765, 17], "tip": [3.944, 18]}, "lowSpin": [12, 23]},
      "Draw": {"players": 8, "specs": {"loft": [9.625, 8], "length": [null, 2], "weight": [68.812, 8], "handle": [3.857, 7], "mid": [3.857, 7], "tip": [4.0, 7]}, "lowSpin": [4, 8]},
    },
    swayGap: {
      "Small": {"players": 6, "specs": {"loft": [9.708, 6], "length": [null, 2], "weight": [67.75, 6], "handle": [4.4, 5], "mid": [4.2, 5], "tip": [4.333, 6]}, "lowSpin": [2, 6]},
      "Medium": {"players": 7, "specs": {"loft": [9.571, 7], "length": [45.292, 3], "weight": [72.071, 7], "handle": [3.4, 5], "mid": [3.8, 5], "tip": [4.0, 7]}, "lowSpin": [5, 7]},
      "Large": {"players": 7, "specs": {"loft": [9.179, 7], "length": [null, 2], "weight": [69.357, 7], "handle": [4.25, 4], "mid": [3.5, 4], "tip": [4.25, 4]}, "lowSpin": [3, 7]},
    },
    chestLift: {
      "Small": {"players": 7, "specs": {"loft": [9.414, 7], "length": [null, 2], "weight": [67.429, 7], "handle": [3.2, 5], "mid": [3.4, 5], "tip": [4.2, 5]}, "lowSpin": [4, 7]},
      "Medium": {"players": 14, "specs": {"loft": [9.393, 14], "length": [45.344, 4], "weight": [68.536, 14], "handle": [4.222, 9], "mid": [4.444, 9], "tip": [3.818, 11]}, "lowSpin": [7, 14]},
      "Large": {"players": 7, "specs": {"loft": [9.643, 7], "length": [null, 2], "weight": [73.357, 7], "handle": [3.667, 6], "mid": [3.667, 6], "tip": [4.429, 7]}, "lowSpin": [3, 7]},
    },
    leadElbow: {
      "Bent": {"players": 3, "specs": {"loft": [9.667, 3], "length": [null, 1], "weight": [71.0, 3], "handle": [null, 2], "mid": [null, 2], "tip": [null, 2]}, "lowSpin": [3, 3]},
      "Medium": {"players": 2, "specs": {"loft": [null, 2], "length": [null, 1], "weight": [null, 2], "handle": [null, 1], "mid": [null, 1], "tip": [null, 2]}, "lowSpin": [0, 0]},
      "Straight": {"players": 2, "specs": {"loft": [null, 2], "length": [null, 1], "weight": [null, 2], "handle": [null, 2], "mid": [null, 2], "tip": [null, 2]}, "lowSpin": [0, 0]},
    },
    clubHandGap: {
      "Negative": {"players": 15, "specs": {"loft": [9.679, 14], "length": [45.167, 3], "weight": [68.821, 14], "handle": [4.444, 9], "mid": [4.0, 9], "tip": [4.083, 12]}, "lowSpin": [7, 15]},
      "Near zero": {"players": 11, "specs": {"loft": [8.983, 9], "length": [44.913, 4], "weight": [70.85, 10], "handle": [3.5, 6], "mid": [3.667, 6], "tip": [4.333, 6]}, "lowSpin": [3, 10]},
      "Positive": {"players": 12, "specs": {"loft": [9.354, 12], "length": [45.208, 3], "weight": [69.045, 11], "handle": [3.444, 9], "mid": [3.778, 9], "tip": [3.778, 9]}, "lowSpin": [6, 12]},
    },
    pelvisSway: {
      "Small": {"players": 10, "specs": {"loft": [9.525, 10], "length": [null, 2], "weight": [71.95, 10], "handle": [3.714, 7], "mid": [3.857, 7], "tip": [4.0, 8]}, "lowSpin": [7, 10]},
      "Medium": {"players": 9, "specs": {"loft": [9.767, 9], "length": [44.925, 3], "weight": [67.056, 9], "handle": [4.286, 7], "mid": [4.0, 7], "tip": [4.5, 8]}, "lowSpin": [2, 9]},
      "Large": {"players": 9, "specs": {"loft": [9.361, 9], "length": [45.312, 4], "weight": [69.167, 9], "handle": [3.571, 7], "mid": [3.857, 7], "tip": [3.75, 8]}, "lowSpin": [5, 9]},
    },
  },};

var SPECS = [
  {id:'loft',   label:'Loft',   dec:2, unit:'°'},
  {id:'length', label:'Length', dec:1, unit:'″'},
  {id:'weight', label:'Shaft weight', short:'Weight', dec:1, unit:'g'},
  {id:'handle', label:'Handle', dec:1, unit:''},
  {id:'mid',    label:'Mid',    dec:1, unit:''},
  {id:'tip',    label:'Tip',    dec:1, unit:''}
];

// Cut-offs match the editable cut-offs on the Equipment Comparison tab.
var CATS = [
  {id:'grip',  name:'Grip', hint:'Trail hand', opts:[['On Top'],['Side On'],['Under']]},
  {id:'post',  name:'Post', hint:'Where they pivot', opts:[['Front'],['Center'],['Rear']]},
  {id:'shape', name:'Shot shape', hint:'Usual driver flight', opts:[['Fade'],['Draw']]},
  {id:'swayGap', name:'Sway gap', hint:'Impact', cuts:[-8.5,-6.5], bands:['Large','Medium','Small'],
   opts:[['Small','over −6.5″'],['Medium','−8.5 to −6.5″'],['Large','−8.5″ or lower']]},
  {id:'pelvisSway', name:'Pelvis sway', hint:'Impact', cuts:[4.5,5.5], bands:['Small','Medium','Large'],
   opts:[['Small','4.5″ or less'],['Medium','4.5 to 5.5″'],['Large','over 5.5″']]},
  {id:'chestLift', name:'Chest lift', hint:'Impact', cuts:[0,0.9], bands:['Small','Medium','Large'],
   opts:[['Small','0″ or lower'],['Medium','0 to 0.9″'],['Large','over 0.9″']]},
  {id:'clubHandGap', name:'Club/hand gap', hint:'Top of swing', cuts:[-4,3], bands:['Negative','Near zero','Positive'],
   opts:[['Negative','−4″ or lower'],['Near zero','−4 to 3″'],['Positive','over 3″']]},
  {id:'leadElbow', name:'Lead elbow', hint:'Impact', cuts:[155,161], bands:['Bent','Medium','Straight'],
   opts:[['Bent','155° or less'],['Medium','155 to 161°'],['Straight','over 161°']]}
];
// EMB framework: sway gap carries 1.3× the weight of pelvis sway.
var CAT_WEIGHT = {swayGap:1.3};
// EMB shaft scoring weights (torque is left out: the sheet has no torque averages).
var SHAFT_WEIGHTS = {mid:3, tip:2, handle:1.5, weight:0.25};
// Ratings are read as X flex. One flex = one point on handle, mid and tip (ballpark, Dec 2026).
var FLEX_STEP = 1, FLEX_LEVEL = {R:-2, S:-1, X:0, TX:1};
// From the Shaft Map flex gates: X is centred on 107.5 mph and S on 90, so one flex is worth 17.5 mph.
var X_SPEED = 107.5, MPH_PER_FLEX = 17.5;
function speedShift(mph) { return FLEX_STEP*(mph-X_SPEED)/MPH_PER_FLEX; }
// Names the shape of a shaft's stiffness for the build headline.
function profileName(h, m, t) {
  if(h>m&&t>m) return 'stiff ends';
  if(m>h&&m>t) return 'mid-stiff';
  if(h-t>=1) return 'butt-stiff';
  if(t-h>=1) return 'tip-stiff';
  return 'even';
}

// ─── STATE ───────────────────────────────────────────────────────────────────
var state = {picks:{}, speed:110, unwanted:false, lm:{}};
var root = null, equip = {drivers:[],shafts:[]}, shownBend = null, raf = 0, introText = '', onSave = null, playerName = '', savedKey = '';

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function el(tag, cls, text) { var e=document.createElement(tag); if(cls) e.className=cls; if(text!==undefined&&text!==null) e.textContent=text; return e; }
function sv(tag, attrs, text) { var e=document.createElementNS('http://www.w3.org/2000/svg',tag); for(var k in attrs) e.setAttribute(k,attrs[k]); if(text!==undefined) e.textContent=text; return e; }
function num(v) { var n=parseFloat(v); return isFinite(n)?n:null; }
function signed(v, dec) { var t=Math.abs(v).toFixed(dec); return +t===0 ? '0' : (v>0?'+':'−')+t; }
function bandOf(cat, v) { return v<=cat.cuts[0]?cat.bands[0]:v<=cat.cuts[1]?cat.bands[1]:cat.bands[2]; }
// Same flex gates as the Shaft Map
function flexesFor(mph) {
  var f=[];
  if(mph<85) f.push('R');
  if(mph>=75&&mph<105) f.push('S');
  if(mph>=95&&mph<120) f.push('X');
  if(mph>=110) f.push('TX');
  return f;
}
function eighths(v) { // 45.12 → [45, '1/8']
  var n=Math.round(v*8), w=Math.floor(n/8), r=n%8;
  return [w, {0:'',1:'1/8',2:'1/4',3:'3/8',4:'1/2',5:'5/8',6:'3/4',7:'7/8'}[r]];
}

// ─── ENGINE ──────────────────────────────────────────────────────────────────
// Start at the tour average, then each picked group adds its own pull and the pulls stack.
// Categories overlap (the same players sit in several groups), so a group adds at most half its
// gap from the tour average, scaled down further the fewer players it has. Groups under the
// sheet's 3-player minimum add nothing, spec by spec.
var PULL = 0.5, SETTLE = 4;
function strength(cat, n) { return PULL*n/(n+SETTLE)*(CAT_WEIGHT[cat.id]||1); }
function clamp(v, lo, hi) { return Math.max(lo,Math.min(hi,v)); }

function compute(st) {
  var out={target:{}, base:{}, rows:[]}, all=BUILD_DATA.all;
  var ls0=all.lowSpin[0]/all.lowSpin[1], ls=ls0;
  SPECS.forEach(function(s){ out.base[s.id]=out.target[s.id]=all.specs[s.id][0]; });
  CATS.forEach(function(c){
    var pick=st.picks[c.id]; if(!pick) return;
    var g=BUILD_DATA.groups[c.id][pick], row={cat:c, pick:pick, players:g.players, pull:{}, n:{}};
    SPECS.forEach(function(s){
      var v=g.specs[s.id][0], n=g.specs[s.id][1];
      row.n[s.id]=n;
      row.pull[s.id]=(v!==null && n>=BUILD_DATA.minPlayers) ? (v-out.base[s.id])*strength(c,n) : null;
      out.target[s.id]+=row.pull[s.id]||0;
    });
    if(g.lowSpin[1]>=BUILD_DATA.minPlayers) ls+=(g.lowSpin[0]/g.lowSpin[1]-ls0)*strength(c,g.lowSpin[1]);
    out.rows.push(row);
  });
  ['handle','mid','tip'].forEach(function(k){ out.target[k]=clamp(out.target[k],1,5); });
  out.fix=loftFix(st,out.target.loft); if(out.fix) out.target.loft=out.fix.loft;
  out.lowSpin=clamp(ls,0,1); out.lowSpinBase=ls0;
  // EMB rule table: under 85 mph → max forgiveness head + 50–55g shaft
  out.slow = st.speed<85;
  if(out.slow) out.target.weight=52.5;
  out.flexes=flexesFor(st.speed);
  // Tour ratings come from X and TX players, so ease the stiffness target below X speed.
  out.shift=speedShift(st.speed); out.ease=Math.min(0,out.shift);
  ['handle','mid','tip'].forEach(function(k){ out.target[k]=clamp(out.target[k]+out.ease,1,5); });
  return out;
}

// Shaft ranking. Averaging tour ratings lands on a profile nobody plays, so shafts are matched to the
// real profiles instead. Each profile starts at its tour-wide share; picked groups nudge the shares.
// The nudge is light on purpose: in back-testing the swing boxes barely predicted shaft profile.
var PROFILE_PULL = 0.25, FIT_WIDTH = 3;
function profileShares(st) {
  var base=BUILD_DATA.profileAll, n0=base.reduce(add,0), w=base.map(function(c){return c/n0;}), out=w.slice();
  CATS.forEach(function(c){
    var pick=st.picks[c.id]; if(!pick) return;
    var g=BUILD_DATA.profileBy[c.id][pick], n=g.reduce(add,0); if(n<BUILD_DATA.minPlayers) return;
    var k=PROFILE_PULL*n/(n+SETTLE)*(CAT_WEIGHT[c.id]||1);
    g.forEach(function(x,i){ out[i]+=k*(x/n-w[i]); });
  });
  out=out.map(function(x){return Math.max(0,x);}); var z=out.reduce(add,0);
  return out.map(function(x){return x/z;});
}
function add(a,b) { return a+b; }
function rankShafts(b, st) {
  var W=SHAFT_WEIGHTS, share=profileShares(st), best={};
  equip.shafts.forEach(function(s){
    var h=num(s.handle_val), m=num(s.mid_val), t=num(s.tip_val), g=num(s.weight), lv=FLEX_LEVEL[s.flex];
    if(h===null||m===null||t===null||g===null||lv===undefined) return;
    if(Math.abs(lv-b.shift/FLEX_STEP)>1.05) return; // never more than one flex from what the speed calls for
    var off=FLEX_STEP*FLEX_LEVEL[s.flex]-b.shift, fit=0;
    BUILD_DATA.profiles.forEach(function(p,i){
      fit+=share[i]*Math.exp(-(W.handle*Math.abs(h+off-p[0])+W.mid*Math.abs(m+off-p[1])+W.tip*Math.abs(t+off-p[2]))/FIT_WIDTH);
    });
    fit*=Math.exp(-W.weight*Math.abs(g-b.target.weight)/(2*FIT_WIDTH));
    var model=s.name.replace(/\s+\d+(\.\d+)?\s+\S+$/,'');
    if(!best[model]||fit>best[model].fit) best[model]={model:model, flex:s.flex, weight:g, handle:h, mid:m, tip:t, fit:fit, img:s.image_url, profile:profileName(h,m,t), level:FLEX_STEP*FLEX_LEVEL[s.flex]};
  });
  return Object.keys(best).map(function(k){return best[k];}).sort(function(a,c){return c.fit-a.fit||a.model.localeCompare(c.model);}).slice(0,6);
}

// Close calls between heads go to the brand tour players on the sheet use most for that type of head,
// [low-spin, standard] players. Brands the shop rarely sells go last. Neither can outweigh a real difference in fit.
var HEAD_USE = {Titleist:[1,17], Callaway:[11,2], Ping:[11,0], TaylorMade:[4,8], Cobra:[0,2]}, RARELY_SOLD = ['Cobra'];
function headEdge(name, depth) {
  var br=name.split(' ')[0], u=HEAD_USE[br]||[0,0];
  return 0.35*u[depth<=1?0:1]/17-(RARELY_SOLD.indexOf(br)>=0?0.3:0);
}

// ─── LAUNCH DATA ─────────────────────────────────────────────────────────────
// PING optimal launch and spin chart. Rows: ball speed, mph. Columns: attack angle −10° to +10° in 2° steps.
// Each cell: [launch, spin]. Ball speed is club speed × 1.5, the most a solid hit gives.
var SMASH = 1.5, SPIN_OK = 300, LAUNCH_OK = 1.5;
var PING_CHART = {
  200:[[2.5,3500],[3.6,3200],[4.9,3000],[6.4,2850],[7.9,2650],[9.3,2500],[10.8,2300],[12.5,2200],[14,2050],[15.6,1900],[17.1,1750]],
  190:[[3,3500],[4.2,3250],[5.5,3000],[7,2850],[8.4,2700],[9.8,2500],[11.3,2400],[12.8,2200],[14.3,2050],[16,1950],[17.5,1800]],
  180:[[3.6,3450],[4.9,3250],[6.2,3050],[7.5,2850],[9,2700],[10.4,2550],[11.9,2400],[13.3,2200],[14.8,2050],[16.4,1950],[17.9,1800]],
  170:[[4.3,3550],[5.5,3300],[6.9,3100],[8.2,2900],[9.6,2750],[11,2550],[12.4,2400],[13.9,2250],[15.3,2100],[16.9,1950],[18.2,1800]],
  160:[[5.2,3550],[6.5,3300],[7.7,3100],[9,2950],[10.3,2750],[11.7,2600],[13,2400],[14.4,2300],[15.9,2100],[17.3,1950],[18.7,1800]],
  150:[[6.2,3500],[7.4,3350],[8.6,3150],[9.8,2950],[11.1,2800],[12.3,2600],[13.7,2450],[15.1,2300],[16.4,2150],[17.9,2000],[19.3,1850]],
  140:[[7.3,3550],[8.3,3300],[9.5,3150],[10.7,2950],[12,2800],[13.2,2600],[14.5,2450],[15.8,2300],[17.2,2150],[18.5,2000],[19.9,1850]],
  130:[[8.4,3500],[9.4,3300],[10.6,3150],[11.7,2950],[12.8,2750],[14.1,2600],[15.3,2450],[16.6,2300],[17.9,2150],[19,2000],[20.6,1850]],
  120:[[9.6,3450],[10.6,3250],[11.6,3100],[12.7,2900],[13.8,2750],[15,2600],[16.2,2450],[17.4,2300],[18.7,2150],[19.9,2000],[21.2,1850]],
  110:[[10.9,3400],[11.8,3200],[12.7,3000],[13.9,2850],[14.9,2700],[15.9,2550],[17.1,2400],[18.2,2250],[19.5,2100],[20.7,1950],[21.9,1850]],
  100:[[11.9,3250],[12.9,3100],[13.9,2950],[14.9,2800],[15.9,2600],[16.9,2450],[18,2300],[19.1,2150],[20.3,2050],[21.4,1900],[22.6,1750]],
  90: [[12.7,3050],[13.9,2950],[15,2800],[15.9,2500],[16.9,2350],[18,2200],[19,1950],[20,1850],[21.1,1750],[22.2,1650],[23.3,1600]],
  80: [[13.8,2800],[14.5,2650],[15.8,2600],[16.9,2450],[17.8,2350],[18.8,2200],[19.9,2100],[20.8,1950],[21.9,1800],[22.9,1700],[24,1600]],
};
function pingOptimal(ball, aoa) {
  var b=clamp(ball,80,200), a=(clamp(aoa,-10,10)+10)/2, b0=Math.min(190,Math.floor(b/10)*10), a0=Math.min(9,Math.floor(a)), tb=(b-b0)/10, ta=a-a0;
  function at(i) {
    var lo=PING_CHART[b0], hi=PING_CHART[b0+10];
    return (lo[a0][i]*(1-ta)+lo[a0+1][i]*ta)*(1-tb)+(hi[a0][i]*(1-ta)+hi[a0+1][i]*ta)*tb;
  }
  return {launch:Math.round(at(0)*10)/10, spin:Math.round(at(1))};
}
// How far the player is from optimal. Needs an attack angle; launch and spin are each optional.
function launchCheck(st) {
  var m=st.lm||{}; if(typeof m.aa!=='number') return null;
  var ball=st.speed*SMASH, o=pingOptimal(ball,m.aa), out={ball:ball, launch:o.launch, spin:o.spin, dSpin:null, dLaunch:null, tSpin:null, tLaunch:null};
  if(typeof m.sr==='number') { var g=out.dSpin=m.sr-o.spin; out.tSpin=g>=600?1.5:g>=SPIN_OK?2:g<=-600?4.5:g<=-SPIN_OK?4:null; }
  if(typeof m.la==='number') { var l=out.dLaunch=Math.round((m.la-o.launch)*10)/10; out.tLaunch=l<=-LAUNCH_OK?4:l>=LAUNCH_OK?2:null; }
  // From 105 mph up, low launch or spin is a loft fix first, not a jump to a max-launch head.
  if(st.speed>=105) { if(out.tSpin>3.5) out.tSpin=3.5; if(out.tLaunch>3.5) out.tLaunch=3.5; }
  return out;
}

// What one degree of loft is worth, all else equal. Fitted Dec 2026 to published Golf Laboratories swing-robot
// tests (Golf Digest, 2026): 16 comparisons of the same head at the same speed in 2 to 4 lofts. Pooled fit
// 0.71° launch (95% range 0.53–0.88) and 212 rpm (165–259); rounded here.
var LAUNCH_PER_LOFT = 0.7, SPIN_PER_LOFT = 200, MAX_LOFT_FIX = 2, LOFT_RANGE = [8,12];
// Predicts the player's numbers at the tour-built loft, then moves loft only far enough to reach the PING
// window, without pushing the other number out of it. If no loft is entered, assumes they hit the built loft.
function loftFix(st, built) {
  var c=launchCheck(st), m=st.lm||{}; if(!c||(c.dLaunch===null&&c.dSpin===null)) return null;
  var from=typeof m.lo==='number'?m.lo:built, d=built-from;
  var dl=c.dLaunch===null?null:c.dLaunch+LAUNCH_PER_LOFT*d, ds=c.dSpin===null?null:c.dSpin+SPIN_PER_LOFT*d;
  function need(v, ok, per) { return v===null||Math.abs(v)<ok?0:-(v-(v>0?ok:-ok))/per; }
  function room(v, ok, per) { return v===null?[-99,99]:[(-ok-v)/per,(ok-v)/per]; }
  var xl=need(dl,LAUNCH_OK,LAUNCH_PER_LOFT), xs=need(ds,SPIN_OK,SPIN_PER_LOFT), x, conflict=xl*xs<0;
  if(conflict) x=0;
  else if(xl&&xs) x=Math.abs(xl)>Math.abs(xs)?xl:xs;
  else if(xl) { var a=room(ds,SPIN_OK,SPIN_PER_LOFT); x=clamp(xl,Math.min(0,a[0]),Math.max(0,a[1])); }
  else { var b=room(dl,LAUNCH_OK,LAUNCH_PER_LOFT); x=clamp(xs,Math.min(0,b[0]),Math.max(0,b[1])); }
  x=clamp(x,-MAX_LOFT_FIX,MAX_LOFT_FIX);
  var loft=x?clamp(built+x,Math.min(LOFT_RANGE[0],built),Math.max(LOFT_RANGE[1],built)):built;
  return {move:loft-built, loft:loft, from:from, known:typeof m.lo==='number', conflict:conflict,
    launch:c.dLaunch===null?null:Math.round((m.la+LAUNCH_PER_LOFT*(loft-from))*10)/10, spin:c.dSpin===null?null:Math.round((m.sr+SPIN_PER_LOFT*(loft-from))/10)*10};
}

// Head target: low-spin heads rate spin 2 / depth 1 and standard heads 3 / 3 in the equipment
// table, so the tour share sets where between them to aim. An unwanted shape is always corrected.
function rankHeads(b, st) {
  var p=b.lowSpin, tSpin=3-p, tDepth=3-2*p, tBias=3, why, shape=st.picks.shape;
  var split=Math.abs(p-0.5)<0.05;
  why=(split?'An even split between low-spin and standard heads, so test both: ':p>0.5?'Leans low spin: ':'Leans away from low spin: ')+
    Math.round(p*100)+'% low-spin for this build, '+Math.round(b.lowSpinBase*100)+'% across every tour player in the sheet.';
  if(shape==='Fade'&&st.unwanted) { tBias=5; tSpin=3; tDepth=4; why='Fighting a fade, so the head corrects it: heel-side CG to help the face close.'; }
  else if(shape==='Draw'&&st.unwanted) { tSpin=2; tDepth=1; why='Fighting a draw, so the head corrects it: forward CG, no draw bias.'; }
  if(st.unwanted||b.slow) split=false;
  if(b.slow) { tSpin=4; tDepth=5; why=tBias===5?why+' Under 85 mph, forgiveness comes first.':'Under 85 mph the EMB rule is a max-forgiveness head.'; }
  // Launch data next. Correcting an unwanted shape and the under-85 rule both outrank it.
  var anyLow=equip.drivers.some(function(h){ return st.speed>=(num(h.swing_speed_min)||0)&&num(h.cg_depth)!==null&&num(h.cg_depth)<=1; });
  var lc=launchCheck(st), tLaunch=lc?lc.tLaunch:null, fighting=st.unwanted&&(shape==='Fade'||shape==='Draw'), fast=st.speed>=105, notes=[];
  if(lc&&lc.tSpin!==null) {
    var over=lc.dSpin>0, gap='Spin is '+Math.abs(lc.dSpin)+' rpm '+(over?'over':'under')+' the PING optimal';
    if(b.slow) notes.push(gap+', but forgiveness still comes first at this speed.');
    else if(fighting&&shape==='Draw') notes.push(over?gap+', and the low-spin heads that fix the draw help with that too.':gap+', but fixing the draw comes first.');
    else if(fighting) { tSpin=lc.tSpin; notes.push(gap+', so '+(over?'lower':'higher')+'-spin options move up among the heads that fix the fade.'); }
    else { tSpin=lc.tSpin; tDepth=clamp(2*tSpin-3,1,5); split=false; why=over&&!anyLow?gap+', but no low-spin head in the equipment list is rated for '+st.speed+' mph, so these are standard heads.':gap+', so '+(over?'low-spin, forward-CG':'higher-spin, deeper-CG')+' heads move up.'; }
  }
  if(tLaunch!==null&&split) { split=false; why='Tour players on this build split about evenly between low-spin and standard heads.'; }
  if(tLaunch!==null) notes.push('Launch is '+Math.abs(lc.dLaunch)+'° '+(lc.dLaunch<0?'low, so higher-launching heads move up.':'high, so lower-launching heads move up.'));
  if(notes.length) why+=(why.charAt(why.length-1)==='.'?' ':'. ')+notes.join(' ');
  var chartOn=lc&&(lc.tSpin!==null||tLaunch!==null);
  var list=equip.drivers.filter(function(h){ return st.speed>=(num(h.swing_speed_min)||0); }).map(function(h){
    var sp=num(h.spin_val), d=num(h.cg_depth), bi=num(h.cg_bias), f=num(h.forgiveness_val), la=num(h.launch_val);
    sp=sp===null?3:sp; d=d===null?3:d; bi=bi===null?3:bi; f=f===null?3:f; la=la===null?3:la;
    return {name:h.name, spin:h.spin, cg:h.cg, bias:bi, depth:d, img:h.image_url,
      score:2*Math.abs(sp-tSpin)+Math.abs(d-tDepth)+2*Math.abs(bi-tBias)+(st.speed>=105?0.2:0.4)*(5-f)-headEdge(h.name,d)+(tLaunch!==null?Math.abs(la-tLaunch):0)+(chartOn&&fast&&f>=5?1:0)};
  }).sort(function(a,c){return a.score-c.score||(c.img?1:0)-(a.img?1:0)||a.name.localeCompare(c.name);});
  // One per brand. On an even split, alternate standard and low-spin heads.
  if(!b.slow&&!st.unwanted&&p>0.45&&!(chartOn&&lc.tSpin!==null)&&!anyLow)
    { split=false; why='No low-spin head in the equipment list is rated for '+st.speed+' mph, so these are standard heads.'+(notes.length?' '+notes.join(' '):''); }
  var seen={}, first=[];
  function take(ok) {
    var h=list.filter(function(x){ return !seen[x.name.split(' ')[0]]&&ok(x); })[0];
    if(h&&first.length<3) { seen[h.name.split(' ')[0]]=1; first.push(h); }
    return !!h;
  }
  if(split) {
    var low=function(x){return x.depth<=1;}, std=function(x){return x.depth===3;};
    (p>=0.5?[low,std,low]:[std,low,std]).forEach(take);
  }
  while(first.length<3 && take(function(){return true;})) {}
  var rest=list.filter(function(h){return first.indexOf(h)<0;});
  var cut=first.length?Math.max.apply(null,first.map(function(h){return h.score;})):0;
  return {top:first, also:rest.filter(function(h){return h.score<=cut+0.25;}), why:why};
}
function headType(h) {
  if(h.bias>=5) return 'Draw bias, heel-side CG';
  if(h.depth<=1) return 'Low spin, forward CG';
  if(h.depth>=5) return 'Max forgiveness, deep CG';
  if(h.depth>=4) return 'Forgiving, back CG';
  return 'Neutral CG';
}

// ─── CLUB DRAWING ────────────────────────────────────────────────────────────
// The shaft is clamped at the grip and bent by the same load every time. Each section's
// 1–5 rating sets how much it gives, so a softer section visibly bends more. The head is seen
// from address, so more loft shows more face.
var HEAD = 'M20 -12 C55 -21 115 -22 148 -14 C168 -8 178 14 176 42 C173 84 140 124 98 126 C58 128 24 92 14 54 C8 30 8 4 20 -12 Z';
function bendPoints(h, m, t) {
  var N=90, pts=[], x=150, y=64, a=0.03, L=520;
  for(var i=0;i<=N;i++){
    var s=i/N; pts.push([x,y,a]);
    var e = s<0.28?h : s<0.40?h+(m-h)*(s-0.28)/0.12 : s<0.62?m : s<0.74?m+(t-m)*(s-0.62)/0.12 : t;
    a += Math.pow(6.6-Math.max(e,2),1.45)*(1.12-0.75*s)*0.00079;
    x += Math.cos(a)*L/N; y += Math.sin(a)*L/N;
  }
  return pts;
}
function path(p, i0, i1) { var d=''; for(var i=i0;i<=i1;i++) d+=(i===i0?'M':'L')+p[i][0].toFixed(1)+' '+p[i][1].toFixed(1); return d; }
function halfWidth(i) { return 7.4-3.2*i/90; } // butt to tip taper
// Strip along the shaft between two fractions of its width (−1 top edge, 1 bottom edge)
function strip(p, i0, i1, f0, f1) {
  var a=[], b=[];
  for(var i=i0;i<=i1;i++){
    var q=p[i], nx=-Math.sin(q[2])*halfWidth(i), ny=Math.cos(q[2])*halfWidth(i);
    a.push((q[0]+nx*f0).toFixed(1)+' '+(q[1]+ny*f0).toFixed(1));
    b.unshift((q[0]+nx*f1).toFixed(1)+' '+(q[1]+ny*f1).toFixed(1));
  }
  return 'M'+a.concat(b).join('L')+'Z';
}
function stiffColor(v) { // 1 soft = pale mint, 5 = bright lime
  var f=Math.max(0,Math.min(1,(v-2)/3)), a=[112,168,142], b=[201,242,107];
  return 'rgb('+a.map(function(c,i){return Math.round(c+(b[i]-c)*f);}).join(',')+')';
}
function gradient(defs, kind, id, attrs, stops) {
  var g=sv(kind,attrs); g.setAttribute('id',id);
  stops.forEach(function(s){ g.appendChild(sv('stop',{offset:s[0],'stop-color':s[1],'stop-opacity':s[2]===undefined?1:s[2]})); });
  defs.appendChild(g);
}
function clubDefs() {
  var d=sv('defs',{});
  gradient(d,'linearGradient','be-g-grip',{x1:0,y1:0,x2:0,y2:1},[[0,'#4b5751'],[.3,'#27302b'],[1,'#080c0a']]);
  gradient(d,'linearGradient','be-g-metal',{x1:0,y1:0,x2:0,y2:1},[[0,'#f4f8f6'],[.45,'#aebdb5'],[1,'#56675f']]);
  gradient(d,'linearGradient','be-g-face',{x1:0,y1:0,x2:1,y2:0},[[0,'#8fa39a'],[.45,'#f3f8f5'],[1,'#a9bbb2']]);
  gradient(d,'radialGradient','be-g-crown',{cx:.42,cy:.22,r:.95},[[0,'#4f5d57'],[.35,'#27312d'],[.8,'#0d1311'],[1,'#060a08']]);
  gradient(d,'linearGradient','be-g-shine',{x1:0,y1:0,x2:.5,y2:1},[[0,'#fff',.5],[.5,'#fff',.1],[1,'#fff',0]]);
  gradient(d,'radialGradient','be-g-glow',{cx:.5,cy:.5,r:.5},[[0,'#3f8a69',.6],[1,'#3f8a69',0]]);
  var w=sv('pattern',{id:'be-g-weave',width:8,height:8,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'});
  w.appendChild(sv('rect',{width:4,height:4,fill:'#fff',opacity:.055})); w.appendChild(sv('rect',{x:4,y:4,width:4,height:4,fill:'#fff',opacity:.055}));
  d.appendChild(w); return d;
}
function drawClub(svg, v, base) {
  svg.textContent=''; svg.appendChild(clubDefs());
  var p=bendPoints(v.handle,v.mid,v.tip), g=bendPoints(base.handle,base.mid,base.tip), end=p[90];
  function add(to, tag, attrs) { var e=sv(tag,attrs); to.appendChild(e); return e; }
  var hx=end[0]+Math.cos(end[2])*90-Math.sin(end[2])*50, hy=end[1]+Math.sin(end[2])*90+Math.cos(end[2])*50;
  add(svg,'ellipse',{cx:hx,cy:hy,rx:175,ry:150,fill:'url(#be-g-glow)'});
  add(svg,'path',{d:path(g,0,90),fill:'none',stroke:'#a9c9b9','stroke-width':2,'stroke-dasharray':'3 7',opacity:.8});
  // shaft: painted sections, then one shadow and one highlight running the whole length
  [['handle',0,30],['mid',30,60],['tip',60,90]].forEach(function(s){ add(svg,'path',{d:strip(p,s[1],s[2],-1,1),fill:stiffColor(v[s[0]])}); });
  add(svg,'path',{d:strip(p,0,90,.25,1),fill:'#0a2417',opacity:.34});
  add(svg,'path',{d:strip(p,0,90,-.68,-.28),fill:'#fff',opacity:.6});
  [30,60].forEach(function(i){ add(svg,'path',{d:strip(p,i,i+1,-1.1,1.1),fill:'#eef6f1'}); add(svg,'path',{d:strip(p,i,i+1,.2,1.1),fill:'#7d9186'}); });
  // grip
  var gr=add(svg,'g',{transform:'rotate(1.7 150 64)'});
  add(gr,'path',{d:'M20 51 C13 51 11 56 11 64 C11 72 13 77 20 77 L150 73.5 Q156 72 156 64 Q156 56 150 54.5 Z',fill:'url(#be-g-grip)'});
  for(var x=30;x<146;x+=9) add(gr,'path',{d:'M'+x+' 57 l5 5 M'+x+' 69 l5 -5',stroke:'#8fa39a','stroke-width':1.3,opacity:.55,'stroke-linecap':'round'});
  add(gr,'path',{d:'M22 54 L148 57',stroke:'#fff','stroke-width':1.4,opacity:.22});
  // head
  var h=add(svg,'g',{transform:'translate('+end[0].toFixed(1)+' '+end[1].toFixed(1)+') rotate('+(end[2]*180/Math.PI).toFixed(1)+')'});
  var k=5+Math.max(0,v.loft-8)*3.2; // face showing, in drawing units
  add(h,'path',{d:'M22 -11 C55 -21 115 -22 150 -12 C157 -15 153 '+(-13-k)+' 142 '+(-15.5-k)+' C112 '+(-23-k)+' 58 '+(-22-k)+' 32 '+(-14-k)+' C22 '+(-12-k)+' 18 -12 22 -11 Z',fill:'url(#be-g-face)'});
  for(var i=0;i<7;i++) if(i!==3) add(h,'path',{d:'M'+(64+i*7)+' '+(-19.5)+' v'+(-k+1.5),stroke:'#4f6159','stroke-width':1.1});
  add(h,'path',{d:HEAD,fill:'url(#be-g-metal)',transform:'translate(2 4)'}); // skirt below the crown
  add(h,'path',{d:'M-14 -5 L2 -7 L30 -8 L30 9 L2 7 L-14 5 Z',fill:'#0a0f0d'});
  add(h,'path',{d:'M2 -7 L26 -9 L28 10 L2 7 Z',fill:'url(#be-g-metal)'});
  add(h,'path',{d:'M8 -7.4 V7.6 M12 -7.8 V8',stroke:'#4f6159','stroke-width':1});
  add(h,'path',{d:HEAD,fill:'url(#be-g-crown)'});
  add(h,'path',{d:'M30 10 C64 2 118 1 156 9 C166 26 165 50 156 70 C142 98 120 114 97 115 C66 116 37 88 27 54 C23 38 23 22 30 10 Z',fill:'url(#be-g-weave)',stroke:'#fff','stroke-opacity':.13,'stroke-width':1});
  add(h,'path',{d:'M28 -7 C60 -15 112 -16 144 -9 C160 -4 167 10 167 26 C130 4 70 8 24 40 C18 20 20 2 28 -7 Z',fill:'url(#be-g-shine)',opacity:.6});
  add(h,'path',{d:HEAD,fill:'none',stroke:'#d8e8df','stroke-opacity':.5,'stroke-width':1.4});
  add(h,'path',{d:'M79 -3 L86 -10 L93 -3',fill:'none',stroke:'#fff','stroke-width':2.4,'stroke-linecap':'round','stroke-linejoin':'round'});
  h.appendChild(sv('text',{x:97,y:101,'text-anchor':'middle',fill:'#c9f26b','font-size':13,'font-weight':700,'class':'be-fixed'},'EMB'));
  [['Handle','handle',15],['Mid','mid',45],['Tip','tip',74]].forEach(function(s){
    var q=p[s[2]], x=q[0]+Math.sin(q[2])*44, y=q[1]-Math.cos(q[2])*30;
    svg.appendChild(sv('text',{x:x,y:y,'text-anchor':'middle',fill:'#fff','font-size':17,'font-weight':700},s[0]+' '+v[s[1]].toFixed(1)));
  });
  add(svg,'path',{d:'M30 374 h26',stroke:'#a9c9b9','stroke-width':2,'stroke-dasharray':'3 7'});
  svg.appendChild(sv('text',{x:64,y:379,fill:'#a9c9b9','font-size':14},'Tour average'));
}
function animateClub(svg, to, base) {
  cancelAnimationFrame(raf);
  var from=shownBend||to, t0=null, still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  drawClub(svg, still?to:from, base);
  if(still||from===to) { shownBend=to; return; }
  function step(t){
    if(t0===null) t0=t;
    var k=Math.min(1,(t-t0)/380), e=1-Math.pow(1-k,3), v={};
    ['loft','handle','mid','tip'].forEach(function(s){ v[s]=from[s]+(to[s]-from[s])*e; });
    shownBend=v; drawClub(svg,v,base);
    if(k<1) raf=requestAnimationFrame(step);
  }
  raf=requestAnimationFrame(step);
}

// ─── VIEW ────────────────────────────────────────────────────────────────────
function display(s, v) {
  if(s.id==='loft') return [v.toFixed(2),'°'];
  if(s.id==='length') { var e=eighths(v); return [String(e[0]), (e[1]?' '+e[1]:'')+'″']; }
  if(s.id==='weight') return [String(Math.round(v)),'g'];
  return [v.toFixed(1),''];
}
function headline(b) {
  var top=rankShafts(b,state)[0];
  return (Math.round(b.target.loft*2)/2).toFixed(1)+'° head on a '+Math.round(b.target.weight)+'g '+b.flexes.join(' or ')+' shaft'+(top?', '+top.profile+' profile':'');
}

function renderList(box) {
  box.textContent='';
  var sp=el('div','be-speed'), row=el('div','be-speed-row');
  var lab=el('label','be-q-name','Driver speed'); lab.htmlFor='be-speed';
  var val=el('b',null,state.speed+' mph'); row.appendChild(lab); row.appendChild(val); sp.appendChild(row);
  var r=document.createElement('input'); r.type='range'; r.id='be-speed'; r.min=70; r.max=135; r.step=1; r.value=state.speed;
  var fx=el('div','be-note'); 
  function flexText(){ val.textContent=state.speed+' mph'; var e=speedShift(state.speed); fx.textContent='Normal flex '+flexesFor(state.speed).join(' or ')+(e<-0.04?'. Stiffness target eased '+Math.abs(e).toFixed(1)+' for speed':''); }
  flexText();
  r.addEventListener('input',function(){ state.speed=+r.value; flexText(); ballText(); renderBuild(); });
  sp.appendChild(r); sp.appendChild(fx); box.appendChild(sp);

  // Optional launch monitor numbers.
  var lm=el('div','be-lm'), lh=el('div','be-q-head'), grid=el('div','be-lm-g'), bt=el('div','be-note');
  lh.appendChild(el('div','be-q-name','Launch monitor')); lh.appendChild(el('span',null,'Optional')); lm.appendChild(lh);
  function ballText(){ bt.textContent='Compared with the PING chart at '+Math.round(state.speed*SMASH)+' mph ball speed, assuming a solid 1.50 smash.'; }
  ballText();
  LM.forEach(function(f){
    var w=el('div'), l=el('label',null,f.label), se=document.createElement('select'), v=state.lm[f.id], vals=[]; se.id='be-lm-'+f.id; l.htmlFor=se.id;
    for(var i=0;i<=Math.round((f.max-f.min)/f.step);i++) vals.push(f.min+i*f.step);
    if(typeof v==='number'&&vals.indexOf(v)<0) { vals.push(v); vals.sort(function(a,c){return a-c;}); }
    se.appendChild(new Option('–',''));
    vals.forEach(function(x){ se.appendChild(new Option((f.sign&&x>0?'+':x<0?'−':'')+Math.abs(x)+f.unit,x)); });
    se.value=typeof v==='number'?String(v):'';
    se.addEventListener('change',function(){ if(se.value==='') delete state.lm[f.id]; else state.lm[f.id]=+se.value; renderBuild(); });
    w.appendChild(l); w.appendChild(se); grid.appendChild(w);
  });
  var vd=el('div','be-lm-v'); vd.setAttribute('aria-live','polite'); lm.appendChild(grid); lm.appendChild(vd); lm.appendChild(bt); box.appendChild(lm);

  CATS.forEach(function(c){
    var pick=state.picks[c.id], q=el('div','be-q'+(pick?' done':''));
    var tick=el('div','be-tick'), ts=sv('svg',{viewBox:'0 0 16 16','aria-hidden':'true'}); ts.appendChild(sv('path',{d:'M3 8.5l3.2 3.2L13 5'})); tick.appendChild(ts); q.appendChild(tick);
    var body=el('div'), head=el('div','be-q-head'), nm=el('div','be-q-name',c.name); nm.id='be-l-'+c.id;
    head.appendChild(nm); head.appendChild(el('span',null,c.hint)); body.appendChild(head);
    var seg=el('div','be-seg'); seg.setAttribute('role','group'); seg.setAttribute('aria-labelledby',nm.id);
    c.opts.forEach(function(o){
      var b=el('button',null,o[0]); b.type='button'; b.id='be-'+c.id+'-'+o[0].replace(/\s/g,''); b.setAttribute('aria-pressed',pick===o[0]?'true':'false');
      if(o[1]) b.appendChild(el('small',null,o[1]));
      b.addEventListener('click',function(){
        if(state.picks[c.id]===o[0]) delete state.picks[c.id]; else state.picks[c.id]=o[0];
        if(c.id==='shape') state.unwanted=false;
        var id=b.id; renderList(box); var again=document.getElementById(id); if(again) {
          again.focus({preventScroll:true});
          var note=again.closest('.be-q').querySelector('.be-thin');
          if(note) note.scrollIntoView({block:'nearest'});
        }
        renderBuild();
      });
      seg.appendChild(b);
    });
    body.appendChild(seg);
    if(pick) {
      var g=BUILD_DATA.groups[c.id][pick];
      if(g.players<BUILD_DATA.minPlayers) body.appendChild(el('div','be-thin','Only '+g.players+' tour players here, so it doesn’t move the numbers yet.'));
    }
    if(c.id==='shape'&&pick) {
      var w=el('label','be-want'), cb=document.createElement('input'); cb.type='checkbox'; cb.id='be-unwanted'; cb.checked=state.unwanted;
      cb.addEventListener('change',function(){ state.unwanted=cb.checked; renderBuild(); });
      w.appendChild(cb); w.appendChild(document.createTextNode('They’re fighting this '+pick.toLowerCase())); body.appendChild(w);
    }
    q.appendChild(body); box.appendChild(q);
  });
}

var LM = [
  {id:'aa', label:'Attack angle', min:-6, max:6, step:0.5, unit:'°', sign:true},
  {id:'la', label:'Launch', min:6, max:20, step:0.5, unit:'°'},
  {id:'sr', label:'Spin', min:1500, max:4500, step:250, unit:' rpm'},
  {id:'lo', label:'Loft they hit', min:7, max:13, step:0.5, unit:'°'}
];
// Two gauges: where the player sits against the optimal window from the PING chart.
function loftText(f) {
  if(!f) return '';
  var exp=[f.launch!==null?f.launch+'° launch':'',f.spin!==null?f.spin+' rpm':''].filter(Boolean).join(' and '), at=f.loft.toFixed(2)+'°';
  var t=f.conflict?'Launch and spin need opposite loft changes, so loft stays at '+at+'. Look at strike and attack angle first.'
    :Math.abs(f.move)<0.05?'Loft stays at '+at+'.':'Loft moves '+signed(f.move,2)+'° to '+at+'.';
  if(!f.conflict||f.known) t+=' From loft alone, expect about '+exp+' there.';
  return t+(f.known?'':' This assumes they hit a '+f.from.toFixed(2)+'° driver, so add the loft they hit for a better number.');
}
function renderLaunch(box, fix) {
  var c=launchCheck(state), m=state.lm, vd=root.querySelector('.be-lm-v'); box.textContent=''; vd.textContent='';
  if(c) [['Launch',c.dLaunch,LAUNCH_OK,'°'],['Spin',c.dSpin,SPIN_OK,' rpm']].forEach(function(x){
    if(x[1]===null) return; var off=Math.abs(x[1])>=x[2];
    vd.appendChild(el('b',off?'off':null,x[0]+(off?' '+Math.abs(x[1])+x[3]+(x[1]>0?' high':' low'):' is good')));
  });
  else if(typeof m.la==='number'||typeof m.sr==='number') vd.appendChild(el('b','off','Add attack angle'));
  box.hidden=!c&&typeof m.la!=='number'&&typeof m.sr!=='number'; if(box.hidden) return;
  if(!c) { secHead(box,'Launch check','Add an attack angle to compare with the PING chart.'); return; }
  secHead(box,'Launch check','Optimal for '+Math.round(c.ball)+' mph ball speed at '+(m.aa>0?'+':m.aa<0?'−':'')+Math.abs(m.aa)+'° attack angle, from the PING chart.');
  var g=el('div','be-ga');
  [{n:'Launch',o:c.launch,v:m.la,d:c.dLaunch,ok:LAUNCH_OK,span:6,u:'°'},
   {n:'Spin',o:c.spin,v:m.sr,d:c.dSpin,ok:SPIN_OK,span:1500,u:' rpm'}].forEach(function(x){
    var has=typeof x.v==='number', off=has&&Math.abs(x.d)>=x.ok, w=el('div','be-g1'), h=el('div','be-g1-h'), tr=el('div','be-track'), z=el('i','be-zone');
    var a=el('div'); a.appendChild(el('span',null,'Optimal '+x.n.toLowerCase())); a.appendChild(el('b',null,x.o+x.u)); h.appendChild(a);
    if(has) { var y=el('div','be-you'+(off?' off':'')); y.appendChild(el('span',null,'Player')); y.appendChild(el('b',null,x.v+x.u)); h.appendChild(y); }
    z.style.left=(50-50*x.ok/x.span)+'%'; z.style.width=(100*x.ok/x.span)+'%'; tr.appendChild(z);
    if(has) { var dot=el('i','be-dot'+(off?' off':'')); dot.style.left=clamp(50+50*x.d/x.span,1,99)+'%'; tr.appendChild(dot); }
    w.appendChild(h); w.appendChild(tr);
    w.appendChild(el('p',off?'off':null,!has?'Pick the player’s '+x.n.toLowerCase()+' to compare.':off?Math.abs(x.d)+x.u+(x.d>0?' too high.':' too low.'):'In the window.')); g.appendChild(w);
  });
  box.appendChild(g);
  if(fix) { var lt=el('div','be-loft'), b1=el('b',null,fix.loft.toFixed(2)+'°'), tx=el('p',null,loftText(fix)); lt.appendChild(b1); lt.appendChild(tx); box.appendChild(lt); }
  if(fix) box.appendChild(el('p','be-note','One degree of loft is worth about 0.7° of launch and 200 rpm, from swing-robot tests of the same head in different lofts. Moves stop at 2°.'));
}

function renderBuild() {
  if(!root) return;
  saveLabel();
  var b=compute(state), n=b.rows.length, $=function(c){return root.querySelector(c);};
  $('.be-stage-title').textContent=headline(b);
  $('.be-count').textContent=n+' of '+CATS.length+' checked';
  var nums=$('.be-stage .be-nums'), nums2=$('.be-sum .be-nums'), mini=$('.be-mini-n'); nums.textContent=''; mini.textContent='';
  $('.be-sum-title').textContent=headline(b);
  SPECS.forEach(function(s){
    var v=b.target[s.id], d=display(s,v), c=el('div','be-num');
    c.appendChild(el('span',null,s.label));
    var big=el('b',null,d[0]); if(d[1]) big.appendChild(el('i',null,d[1])); c.appendChild(big);
    var dv=v-b.base[s.id], rule=s.id==='weight'&&b.slow;
    var moved=Math.abs(dv)>=0.5*Math.pow(10,-s.dec);
    c.appendChild(el('small',moved?'mv':null, rule?'EMB speed rule' : moved?signed(dv,s.dec)+(s.unit||'')+' vs tour':'Tour average'));
    nums.appendChild(c);
    var m=el('div',null,s.short||s.label); m.insertBefore(el('b',null,s.id==='length'?v.toFixed(1)+'″':d[0]+d[1]),m.firstChild); mini.appendChild(m);
  });
  nums2.textContent=''; [].forEach.call(nums.children,function(c){ nums2.appendChild(c.cloneNode(true)); });
  var h1=rankHeads(b,state).top[0], s1=rankShafts(b,state)[0];
  $('.be-go-t').textContent=h1&&s1?'Best match: '+h1.name+' with '+s1.model+' '+s1.flex:'';
  renderLaunch($('.be-launch'),b.fix);
  var svg=$('.be-svg');
  svg.setAttribute('aria-label','Driver bending under load. Handle '+b.target.handle.toFixed(1)+', mid '+b.target.mid.toFixed(1)+', tip '+b.target.tip.toFixed(1)+' out of 5.');
  animateClub(svg,{loft:b.target.loft,handle:b.target.handle,mid:b.target.mid,tip:b.target.tip},b.base);
  var ruleText=b.slow?'Under 85 mph the EMB rule takes over weight and head: a 50 to 55g shaft and a max-forgiveness head. The stiffness target is eased for speed too.'
    :'These numbers come from tour players. Stiffness is eased '+Math.abs(b.ease).toFixed(1)+' of a point for '+state.speed+' mph; treat the rest as a starting point.';
  [].forEach.call(root.querySelectorAll('.be-rule'),function(x){ x.hidden=state.speed>=105; x.textContent=ruleText; });
  renderHeads($('.be-heads-sec'),b); renderShafts($('.be-shafts-sec'),b); renderPulls($('.be-pulls'),b);
}

function secHead(box, title, sub) { box.textContent=''; box.appendChild(el('h3',null,title)); box.appendChild(el('p',null,sub)); }
function noEquip(box) { box.appendChild(el('div','be-note','The equipment list hasn’t loaded. Check the connection badge at the top, then reopen this tab.')); }

function headPic(h) {
  var pic=el('div','be-pic');
  function blank(){
    pic.textContent=''; var v=sv('svg',{viewBox:'0 -24 186 156','aria-hidden':'true'}); v.appendChild(sv('path',{d:HEAD,fill:'#cfe2d6'}));
    pic.appendChild(v); pic.appendChild(el('em',null,'No photo yet'));
  }
  if(h.img){ var im=document.createElement('img'); im.alt=h.name+' driver head'; im.addEventListener('error',blank); im.src=h.img; pic.appendChild(im); } else blank();
  return pic;
}
function renderHeads(box, b) {
  var r=rankHeads(b,state);
  secHead(box,'Heads to test',r.why);
  if(!equip.drivers.length) return noEquip(box);
  var rank=0;
  [['be-heads',r.top],['be-heads be-more',r.also]].forEach(function(g){
    if(!g[1].length) return;
    if(rank) box.appendChild(el('h4',null,'Also fits this build'));
    var grid=el('ol',g[0]);
    g[1].forEach(function(h){
      rank++;
      var c=el('li','be-head'), t=el('div','be-head-t'), w=el('div');
      c.appendChild(headPic(h)); t.appendChild(el('div','be-rank',rank));
      w.appendChild(el('b',null,h.name)); w.appendChild(el('span',null,headType(h))); t.appendChild(w); c.appendChild(t); grid.appendChild(c);
    });
    box.appendChild(grid);
  });
}

function shaftTone(v) { // 1 soft = pale, 5 = deep green
  var f=clamp((v-1)/4,0,1), a=[196,224,207], b=[20,92,54];
  return 'rgb('+a.map(function(c,i){return Math.round(c+(b[i]-c)*f);}).join(',')+')';
}
// Drawn shaft: butt on the left, tip on the right, each section shaded by its rating.
function shaftArt(x) {
  var g=sv('svg',{viewBox:'0 0 900 26',preserveAspectRatio:'none','aria-hidden':'true'});
  function half(q){ return 12-6.5*q/900; }
  function band(x0,x1,f0,f1,fill,op){ g.appendChild(sv('path',{d:'M'+x0+' '+(13+half(x0)*f0)+'L'+x1+' '+(13+half(x1)*f0)+'L'+x1+' '+(13+half(x1)*f1)+'L'+x0+' '+(13+half(x0)*f1)+'Z',fill:fill,opacity:op||1})); }
  band(0,300,-1,1,shaftTone(x.handle)); band(300,600,-1,1,shaftTone(x.mid)); band(600,900,-1,1,shaftTone(x.tip));
  band(0,900,.3,1,'#04150c',.28); band(0,900,-.7,-.35,'#fff',.55);
  [300,600].forEach(function(q){ band(q-3,q+3,-1,1,'#fff'); });
  return g;
}
function renderShafts(box, b) {
  secHead(box,'Shafts to test','Ranked by how closely each one matches the shaft profiles tour players actually use. A shaft can sit up to one flex from what the speed calls for if its profile makes up the difference.');
  if(!equip.shafts.length) return noEquip(box);
  var list=rankShafts(b,state), ol=el('ol','be-shafts');
  if(!list.length) { box.appendChild(el('div','be-note','No rated shafts near '+b.flexes.join(' or ')+' flex. Move the speed slider or add shaft ratings in the equipment database.')); return; }
  list.forEach(function(x,i){
    var li=el('li','be-shaft'), top=el('div','be-shaft-hd'), nm=el('div');
    top.appendChild(el('div','be-rank',i+1));
    nm.appendChild(el('b',null,x.model)); nm.appendChild(el('span',null,x.flex+' flex'+(b.flexes.indexOf(x.flex)<0?', one flex '+(x.level>FLEX_LEVEL[b.flexes[0]]?'stiffer':'softer')+' than normal':''))); top.appendChild(nm);
    var dw=Math.round(x.weight-b.target.weight), w=el('div','be-wt',x.weight+'g'); w.appendChild(el('small',null,dw?Math.abs(dw)+'g '+(dw>0?'over':'under')+' target':'On target')); top.appendChild(w);
    li.appendChild(top);
    var pic=el('div','be-shaft-pic');
    if(x.img){ var im=document.createElement('img'); im.alt=x.model+' shaft'; im.addEventListener('error',function(){pic.textContent='';pic.appendChild(shaftArt(x));}); im.src=x.img; pic.appendChild(im); }
    else pic.appendChild(shaftArt(x));
    li.appendChild(pic);
    var nums=el('div','be-shaft-n');
    ['handle','mid','tip'].forEach(function(k){
      var c=el('div','be-'+k);
      c.appendChild(el('span',null,k.charAt(0).toUpperCase()+k.slice(1))); c.appendChild(el('b',null,x[k]));
      if(x.level) { var adj=el('small',null,'Plays like '); adj.appendChild(el('strong',null,x[k]+x.level)); adj.appendChild(document.createTextNode(' in '+x.flex)); c.appendChild(adj); }
      nums.appendChild(c);
    });
    li.appendChild(nums); ol.appendChild(li);
  });
  box.appendChild(ol);
}

// Two views share the tab: the checklist with the live build, and the full-width results.
function showView(results) {
  root.classList.toggle('results',results);
  root.querySelector('.be-top h2').textContent=results?'Recommended equipment':'Driver fitting';
  root.querySelector('.be-top p').textContent=results?pickText():introText;
  window.scrollTo(0,0); var m=document.querySelector('.main'); if(m) m.scrollTop=0;
  var h=root.querySelector('.be-top h2'); h.tabIndex=-1; h.focus({preventScroll:true});
}
function pickText() {
  var b=compute(state);
  return [state.speed+' mph'].concat(b.rows.map(function(r){return r.cat.name.toLowerCase()+' '+r.pick.toLowerCase();})).join(', ');
}

function renderPulls(box, b) {
  var lfix=b.fix&&Math.abs(b.fix.move)>0.004;
  secHead(box,'What moved the numbers', b.rows.length||lfix?'Each pick adds its pull to the tour average, and they stack. Bigger groups pull harder; overlapping groups are toned down so nothing is counted twice at full strength.':'Check a category and its effect on each spec shows up here.');
  if(!b.rows.length&&!lfix) return;
  var wrap=el('div','be-tablewrap'), t=el('table'), tr=el('tr'); wrap.tabIndex=0;
  tr.appendChild(el('th',null,'Category')); SPECS.forEach(function(s){ tr.appendChild(el('th',null,s.short||s.label)); });
  var th=el('thead'); th.appendChild(tr); t.appendChild(th); var tb=el('tbody');
  var dec=function(s){return s.id==='weight'?1:2;};
  var st0=el('tr'); st0.appendChild(el('td',null,'Tour average')); SPECS.forEach(function(s){ st0.appendChild(el('td',null,b.base[s.id].toFixed(dec(s))+s.unit)); }); tb.appendChild(st0);
  b.rows.forEach(function(r){
    var x=el('tr'); x.appendChild(el('td',null,r.cat.name+': '+r.pick.toLowerCase()));
    SPECS.forEach(function(s){
      var v=r.pull[s.id], c;
      if(v===null) { c=el('td','na','too few'); }
      else { var txt=signed(v,dec(s)); c=el('td',txt==='0'?null:v>0?'up':'dn',txt+(txt==='0'?'':s.unit)); }
      x.appendChild(c);
    });
    tb.appendChild(x);
  });
  if(lfix) {
    var lr=el('tr'); lr.appendChild(el('td',null,'Launch data'));
    SPECS.forEach(function(s){ var on=s.id==='loft'; lr.appendChild(el('td',on?(b.fix.move>0?'up':'dn'):null,on?signed(b.fix.move,2)+'°':'0')); }); tb.appendChild(lr);
  }
  if(b.ease<-0.004) {
    var sp=el('tr'); sp.appendChild(el('td',null,'Driver speed: '+state.speed+' mph'));
    SPECS.forEach(function(s){ var on=s.id==='handle'||s.id==='mid'||s.id==='tip'; sp.appendChild(el('td',on?'dn':null,on?signed(b.ease,2):'0')); }); tb.appendChild(sp);
  }
  var tot=el('tr','tot'); tot.appendChild(el('td',null,'Ideal build'));
  SPECS.forEach(function(s){ tot.appendChild(el('td',null,b.target[s.id].toFixed(dec(s))+s.unit+(s.id==='weight'&&b.slow?' (rule)':''))); });
  tb.appendChild(tot); t.appendChild(tb); wrap.appendChild(t); box.appendChild(wrap);
}

function launchText() {
  var c=launchCheck(state), m=state.lm, p=[]; if(!c) return '';
  if(c.dLaunch!==null) p.push('launch '+m.la+'° (optimal '+c.launch+'°)'); if(c.dSpin!==null) p.push('spin '+m.sr+' rpm (optimal '+c.spin+')');
  return 'Attack angle '+m.aa+'°'+(typeof m.lo==='number'?' with a '+m.lo+'° driver':'')+(p.length?', '+p.join(', '):', optimal launch '+c.launch+'°, optimal spin '+c.spin+' rpm');
}
function buildText() {
  var b=compute(state), L=['EMB build: '+headline(b)];
  L.push(SPECS.map(function(s){var d=display(s,b.target[s.id]);return s.label+' '+d[0]+d[1];}).join(', '));
  L.push('Speed '+state.speed+' mph'+(b.rows.length?'; '+b.rows.map(function(r){return r.cat.name+' '+r.pick.toLowerCase();}).join(', '):''));
  if(launchText()) L.push(launchText());
  L.push('Heads: '+rankHeads(b,state).top.map(function(h){return h.name;}).join(', '));
  L.push('Shafts: '+rankShafts(b,state).map(function(s){return s.model+' '+s.weight+'g '+s.flex;}).join(', '));
  return L.join('\n');
}

// Fills the checklist from a saved fitting: either the exact picks, or the measurements older sessions stored.
function load(d) {
  state.picks={}; state.lm={}; state.unwanted=!!d.unwanted; playerName=d.name||''; savedKey='';
  CATS.forEach(function(c){
    var v=(d.picks||d.values||{})[c.id]; if(v===undefined||v===null||v==='') return;
    var pick=d.picks||!c.cuts?v:(num(v)===null?null:bandOf(c,num(v)));
    if(pick&&BUILD_DATA.groups[c.id][pick]) state.picks[c.id]=pick;
  });
  LM.forEach(function(f){ var v=d.lm?num(d.lm[f.id]):null; if(v!==null) state.lm[f.id]=v; });
  state.speed=num(d.speed)>0?Math.max(70,Math.min(135,Math.round(num(d.speed)))):110;
  introText=d.intro||'';
}
function snapshot() {
  var b=compute(state), t={}; SPECS.forEach(function(s){ t[s.id]=Math.round(b.target[s.id]*100)/100; });
  return {name:playerName.trim(), speed:state.speed, picks:Object.assign({},state.picks), unwanted:state.unwanted, lm:Object.assign({},state.lm), launch:launchText(), headline:headline(b), target:t,
    heads:rankHeads(b,state).top.map(function(h){return h.name;}), shafts:rankShafts(b,state).map(function(x){return x.model+' '+x.weight+'g '+x.flex;})};
}
// One name box and a button. Saving the same build twice is blocked until something changes.
function saveBar() {
  var f=el('form','be-save'), l=el('label',null,'Player name'), i=document.createElement('input'), b=el('button','be-go-b','Save fitting');
  i.id='be-name'; i.type='text'; i.autocomplete='off'; i.maxLength=80; i.value=playerName; l.htmlFor=i.id; b.type='submit';
  i.addEventListener('input',function(){ playerName=i.value; saveLabel(); });
  f.addEventListener('submit',function(e){
    e.preventDefault(); if(b.disabled) return;
    if(!playerName.trim()) { i.focus(); i.setAttribute('aria-invalid','true'); return; }
    var key=saveKey(); b.disabled=true; b.textContent='Saving';
    Promise.resolve(onSave(snapshot())).then(function(ok){ if(ok) savedKey=key; saveLabel(); },function(){ saveLabel(); });
  });
  f.appendChild(l); f.appendChild(i); f.appendChild(b); return f;
}
function saveKey() { return JSON.stringify([playerName.trim(),state]); }
function saveLabel() {
  var b=root&&root.querySelector('.be-save button'); if(!b) return;
  if(playerName.trim()) root.querySelector('#be-name').removeAttribute('aria-invalid');
  var same=savedKey&&savedKey===saveKey(); b.disabled=!!same; b.textContent=same?'Saved':'Save fitting';
}

var START_TEXT='Check where the player falls in each category. The build updates as you go.';
function mount(container, opts) {
  equip=opts.equipment||equip; onSave=opts.onSave||null; shownBend=null;
  container.textContent=''; root=el('div','be');
  var top=el('div','be-top'), tt=el('div'); tt.appendChild(el('h2',null,'Driver fitting'));
  introText=introText||START_TEXT;
  tt.appendChild(el('p',null,introText));
  top.appendChild(tt);
  var acts=el('div','be-acts'), copy=el('button','be-btn','Copy build'), clear=el('button','be-btn be-only-list','Start over'), back=el('button','be-btn be-back','Back to the checklist');
  copy.type=clear.type=back.type='button'; back.addEventListener('click',function(){ showView(false); });
  function goBtn(){ var g=el('button','be-go-b','Show heads and shafts'); g.type='button'; g.addEventListener('click',function(){ showView(true); }); return g; }
  copy.addEventListener('click',function(){
    function done(t){ copy.textContent=t; setTimeout(function(){copy.textContent='Copy build';},1600); }
    try { navigator.clipboard.writeText(buildText()).then(function(){done('Copied');},function(){done('Copy blocked');}); } catch(e){ done('Copy blocked'); }
  });
  var list=el('div','be-list');
  clear.addEventListener('click',function(){ load({}); introText=START_TEXT; root.querySelector('.be-top p').textContent=introText; var i=root.querySelector('#be-name'); if(i) i.value=''; renderList(list); renderBuild(); });
  acts.appendChild(back); acts.appendChild(copy); acts.appendChild(clear); top.appendChild(acts); root.appendChild(top);
  var cols=el('div','be-cols'), right=el('div'), stage=el('div','be-stage'), sh=el('div','be-stage-head');
  var title=el('div','be-stage-title'); title.setAttribute('aria-live','polite');
  sh.appendChild(title); sh.appendChild(el('div','be-count')); stage.appendChild(sh);
  stage.appendChild(sv('svg',{'class':'be-svg',viewBox:'0 0 860 404',role:'img'}));
  stage.appendChild(el('div','be-nums'));
  var go=el('div','be-go'); go.appendChild(el('div','be-go-t')); go.appendChild(goBtn()); stage.appendChild(go); right.appendChild(stage);
  right.appendChild(el('div','be-rule'));
  right.appendChild(el('section','be-sec be-launch'));
  right.appendChild(el('section','be-sec be-pulls'));
  var res=el('div','be-res'), sum=el('div','be-sum'); sum.appendChild(el('div','be-stage-title be-sum-title')); sum.appendChild(el('div','be-nums')); if(onSave) sum.appendChild(saveBar()); res.appendChild(sum);
  res.appendChild(el('div','be-rule')); res.appendChild(el('section','be-sec be-heads-sec')); res.appendChild(el('section','be-sec be-shafts-sec'));
  right.appendChild(el('p','be-foot','Built from tour averages on the Equipment Comparison sheet. Length has the least data behind it. Stiffness runs 1 soft to 5 stiffest, read as X flex, with one flex counted as about one point. The handle, mid and tip numbers are an average; the shaft list uses real tour profiles. The bend in the drawing is exaggerated. Use the build as a starting point and let ball flight decide.'));
  cols.appendChild(list); cols.appendChild(right); root.appendChild(cols); root.appendChild(res);
  var mini=el('div','be-mini'); mini.appendChild(el('div','be-mini-n')); mini.appendChild(goBtn()); root.appendChild(mini); container.appendChild(root);
  renderList(list); renderBuild();
}

return {mount:mount, load:load, _test:{compute:compute, rankShafts:rankShafts, rankHeads:rankHeads, launchCheck:launchCheck, loftFix:loftFix, loftText:loftText, pingOptimal:pingOptimal, bandOf:bandOf, CATS:CATS, DATA:BUILD_DATA, setEquip:function(e){equip=e;}}};
})();
if(typeof module!=='undefined') module.exports=BuildEngine;
