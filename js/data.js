/* js/data.js: Rates (single source of truth for the budget diary), 108 Indian home cities, 10 destinations, Nominatim/Overpass lookups.
   Classic script (no modules, so file:// works), loaded in order by index.html; it shares globals with the other js/ files. */
// ============================================================================
// === RATES (SINGLE SOURCE OF TRUTH FOR BUDGET DIARY) ===
// ============================================================================
const DEFAULT_RATES={
  adults:2,
  kids:2,
  intercityRoadFactor:1.3,
  trainSleeperPerKm:1.2,
  trainAcPerKm:2.5,
  flightBase:4000,
  flightPerKm:4,
  carPerKm:12,
  carDriverPerDay:300,
  localCabPerKm:15,
  roomPerNight:2500,
  foodPerPersonPerDay:500,
  bufferPct:10,
  defaultTicketAdult:50,
  defaultTicketChild:25
};
const RATES={...DEFAULT_RATES};
const fmINR=n=>'₹'+Math.round(n).toLocaleString('en-IN');

// ============================================================================
// === DATA (108 INDIAN HOME CITIES + 10 DESTINATIONS + NOMINATIM/OVERPASS) ===
// ============================================================================
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM_Q=matchMedia('(prefers-reduced-motion: reduce)');
let RM=RM_Q.matches;
if(RM_Q.addEventListener)RM_Q.addEventListener('change',e=>{RM=e.matches});

const INDIA_BOUNDS={minLat:6.4,maxLat:37.6,minLon:68.0,maxLon:97.6};
const inIndiaBounds=(lat,lon)=>lat>=INDIA_BOUNDS.minLat&&lat<=INDIA_BOUNDS.maxLat&&lon>=INDIA_BOUNDS.minLon&&lon<=INDIA_BOUNDS.maxLon;

// Compact ~108 Indian cities & towns: name|state|lat|lon|nearest rail|nearest airport
const INDIA_CITIES=(
`Delhi|Delhi|28.6139|77.2090|New Delhi Jn|Indira Gandhi Intl (DEL)
Mumbai|Maharashtra|19.0760|72.8777|CSMT Mumbai|Chhatrapati Shivaji Intl (BOM)
Bengaluru|Karnataka|12.9716|77.5946|KSR Bengaluru|Kempegowda Intl (BLR)
Chennai|Tamil Nadu|13.0827|80.2707|Chennai Central|Chennai Intl (MAA)
Kolkata|West Bengal|22.5726|88.3639|Howrah Jn|Netaji Subhas Intl (CCU)
Hyderabad|Telangana|17.3850|78.4867|Secunderabad Jn|Rajiv Gandhi Intl (HYD)
Pune|Maharashtra|18.5204|73.8567|Pune Jn|Pune Airport (PNQ)
Ahmedabad|Gujarat|23.0225|72.5714|Ahmedabad Jn|Sardar Vallabhbhai Intl (AMD)
Jaipur|Rajasthan|26.9124|75.7873|Jaipur Jn|Jaipur Intl (JAI)
Lucknow|Uttar Pradesh|26.8467|80.9462|Charbagh (LKO)|Chaudhary Charan Singh Intl (LKO)
Surat|Gujarat|21.1702|72.8311|Surat Station|Surat Airport (STV)
Kanpur|Uttar Pradesh|26.4499|80.3319|Kanpur Central|Kanpur Airport (KNU)
Nagpur|Maharashtra|21.1458|79.0882|Nagpur Jn|Dr. Babasaheb Ambedkar Intl (NAG)
Indore|Madhya Pradesh|22.7196|75.8577|Indore Jn|Devi Ahilyabai Holkar (IDR)
Bhopal|Madhya Pradesh|23.2599|77.4126|Bhopal Jn|Raja Bhoj Airport (BHO)
Patna|Bihar|25.5941|85.1376|Patna Jn|Jay Prakash Narayan (PAT)
Vadodara|Gujarat|22.3072|73.1812|Vadodara Jn|Vadodara Airport (BDQ)
Agra|Uttar Pradesh|27.1767|78.0081|Agra Cantt|Agra Airport (AGR)
Varanasi|Uttar Pradesh|25.3176|82.9739|Varanasi Jn|Lal Bahadur Shastri (VNS)
Kochi|Kerala|9.9312|76.2673|Ernakulam Jn|Cochin Intl (COK)
Thiruvananthapuram|Kerala|8.5241|76.9366|Trivandrum Central|Trivandrum Intl (TRV)
Kozhikode|Kerala|11.2588|75.7804|Kozhikode Station|Calicut Intl (CCJ)
Coimbatore|Tamil Nadu|11.0168|76.9558|Coimbatore Jn|Coimbatore Intl (CJB)
Madurai|Tamil Nadu|9.9252|78.1198|Madurai Jn|Madurai Airport (IXM)
Visakhapatnam|Andhra Pradesh|17.6868|83.2185|Visakhapatnam Jn|Visakhapatnam Airport (VTZ)
Vijayawada|Andhra Pradesh|16.5062|80.6480|Vijayawada Jn|Vijayawada Airport (VGA)
Bhubaneswar|Odisha|20.2961|85.8245|Bhubaneswar Station|Biju Patnaik Intl (BBI)
Cuttack|Odisha|20.4625|85.8830|Cuttack Jn|Biju Patnaik Intl (BBI)
Puri|Odisha|19.8135|85.8312|Puri Station|Biju Patnaik Intl (BBI)
Guwahati|Assam|26.1445|91.7362|Guwahati Station|Lokpriya Gopinath Bordoloi (GAU)
Shillong|Meghalaya|25.5788|91.8933|Guwahati Station|Shillong Airport (SHL)
Imphal|Manipur|24.8170|93.9368|Jiribam Station|Imphal Intl (IMF)
Agartala|Tripura|23.8315|91.2868|Agartala Station|Maharaja Bir Bikram (IXA)
Aizawl|Mizoram|23.7271|92.7176|Bairabi Station|Lengpui Airport (AJL)
Kohima|Nagaland|25.6751|94.1086|Dimapur Station|Dimapur Airport (DMU)
Itanagar|Arunachal Pradesh|27.0844|93.6053|Naharlagun Station|Donyi Polo Airport (HGI)
Gangtok|Sikkim|27.3389|88.6065|New Jalpaiguri (NJP)|Pakyong / Bagdogra (IXB)
Ranchi|Jharkhand|23.3441|85.3096|Ranchi Jn|Birsa Munda Airport (IXR)
Jamshedpur|Jharkhand|22.8046|86.2029|Tatanagar Jn|Birsa Munda Airport (IXR)
Dhanbad|Jharkhand|23.7957|86.4304|Dhanbad Jn|Kazi Nazrul Islam (RDP)
Raipur|Chhattisgarh|21.2514|81.6296|Raipur Jn|Swami Vivekananda (RPR)
Bilaspur|Chhattisgarh|22.0797|82.1391|Bilaspur Jn|Bilaspur Airport (PAB)
Chandigarh|Chandigarh|30.7333|76.7794|Chandigarh Jn|Shaheed Bhagat Singh Intl (IXC)
Amritsar|Punjab|31.6340|74.8723|Amritsar Jn|Sri Guru Ram Dass Jee Intl (ATQ)
Ludhiana|Punjab|30.9010|75.8573|Ludhiana Jn|Chandigarh Intl (IXC)
Jalandhar|Punjab|31.3260|75.5762|Jalandhar City|Adampur Airport (AIP)
Shimla|Himachal Pradesh|31.1048|77.1734|Kalka / Shimla|Shimla Airport (SLV)
Manali|Himachal Pradesh|32.2396|77.1887|Joginder Nagar / Chandigarh|Kullu-Manali (KUU)
Dharamshala|Himachal Pradesh|32.2190|76.3234|Pathankot Jn|Kangra Airport (DHM)
Dehradun|Uttarakhand|30.3165|78.0322|Dehradun Station|Jolly Grant Airport (DED)
Haridwar|Uttarakhand|29.9457|78.1642|Haridwar Jn|Jolly Grant Airport (DED)
Rishikesh|Uttarakhand|30.0869|78.2676|Yog Nagari Rishikesh|Jolly Grant Airport (DED)
Nainital|Uttarakhand|29.3919|79.4542|Kathgodam Station|Pantnagar Airport (PGH)
Srinagar|Jammu & Kashmir|34.0837|74.7973|Srinagar Station|Sheikh ul-Alam Intl (SXR)
Jammu|Jammu & Kashmir|32.7266|74.8570|Jammu Tawi|Jammu Airport (IXJ)
Leh|Ladakh|34.1526|77.5771|Jammu Tawi|Kushok Bakula Rimpochee (IXL)
Jodhpur|Rajasthan|26.2389|73.0243|Jodhpur Jn|Jodhpur Airport (JDH)
Udaipur|Rajasthan|24.5854|73.7125|Udaipur City|Maharana Pratap (UDR)
Ajmer|Rajasthan|26.4499|74.6399|Ajmer Jn|Kishangarh Airport (KQH)
Kota|Rajasthan|25.2138|75.8648|Kota Jn|Jaipur Intl (JAI)
Bikaner|Rajasthan|28.0229|73.3119|Bikaner Jn|Bikaner Airport (BKB)
Jaisalmer|Rajasthan|26.9157|70.9083|Jaisalmer Station|Jaisalmer Airport (JSA)
Rajkot|Gujarat|22.3039|70.8022|Rajkot Jn|Rajkot Intl (HSR)
Bhavnagar|Gujarat|21.7645|72.1519|Bhavnagar Terminus|Bhavnagar Airport (BHU)
Gandhinagar|Gujarat|23.2156|72.6369|Gandhinagar Capital|Ahmedabad Intl (AMD)
Nashik|Maharashtra|19.9975|73.7898|Nashik Road|Nashik Airport (ISK)
Aurangabad|Maharashtra|19.8762|75.3433|Aurangabad Station|Aurangabad Airport (IXU)
Solapur|Maharashtra|17.6599|75.9064|Solapur Station|Kalaburagi / Pune
Kolhapur|Maharashtra|16.7050|74.2433|CSMT Kolhapur|Kolhapur Airport (KLH)
Thane|Maharashtra|19.2183|72.9781|Thane Station|Mumbai Intl (BOM)
Panaji|Goa|15.4909|73.8278|Karmali / Madgaon|Dabolim / Mopa (GOI)
Margao|Goa|15.2832|73.9862|Madgaon Jn|Dabolim Airport (GOI)
Mysuru|Karnataka|12.2958|76.6394|Mysuru Jn|Mysuru Airport (MYQ)
Mangaluru|Karnataka|12.9141|74.8560|Mangaluru Central|Mangaluru Intl (IXE)
Hubballi|Karnataka|15.3647|75.1240|Hubballi Jn|Hubballi Airport (HBX)
Belagavi|Karnataka|15.8497|74.4977|Belagavi Station|Belagavi Airport (IXG)
Tiruchirappalli|Tamil Nadu|10.7905|78.7047|Tiruchirappalli Jn|Trichy Intl (TRZ)
Salem|Tamil Nadu|11.6643|78.1460|Salem Jn|Salem Airport (SXV)
Tirunelveli|Tamil Nadu|8.7139|77.7567|Tirunelveli Jn|Tuticorin Airport (TCR)
Puducherry|Puducherry|11.9416|79.8083|Puducherry Station|Puducherry Airport (PNY)
Warangal|Telangana|17.9689|79.5941|Warangal / Kazipet|Hyderabad Intl (HYD)
Tirupati|Andhra Pradesh|13.6288|79.4192|Tirupati Station|Tirupati Airport (TIR)
Guntur|Andhra Pradesh|16.3067|80.4365|Guntur Jn|Vijayawada Airport (VGA)
Nellore|Andhra Pradesh|14.4426|79.9865|Nellore Station|Tirupati Airport (TIR)
Prayagraj|Uttar Pradesh|25.4358|81.8463|Prayagraj Jn|Prayagraj Airport (IXD)
Meerut|Uttar Pradesh|28.9845|77.7064|Meerut City|Delhi Intl (DEL)
Noida|Uttar Pradesh|28.5355|77.3910|Anand Vihar / New Delhi|Delhi Intl (DEL)
Ghaziabad|Uttar Pradesh|28.6692|77.4538|Ghaziabad Jn|Hindon / Delhi Intl
Gorakhpur|Uttar Pradesh|26.7606|83.3732|Gorakhpur Jn|Gorakhpur Airport (GOP)
Bareilly|Uttar Pradesh|28.3670|79.4304|Bareilly Jn|Bareilly Airport (BEK)
Aligarh|Uttar Pradesh|27.8974|78.0880|Aligarh Jn|Agra / Delhi Intl
Moradabad|Uttar Pradesh|28.8386|78.7733|Moradabad Jn|Bareilly / Delhi Intl
Jhansi|Uttar Pradesh|25.4484|78.5685|Virangana Lakshmibai Jn|Gwalior Airport (GWL)
Gwalior|Madhya Pradesh|26.2183|78.1828|Gwalior Jn|Gwalior Airport (GWL)
Jabalpur|Madhya Pradesh|23.1815|79.9864|Jabalpur Jn|Jabalpur Airport (JLR)
Ujjain|Madhya Pradesh|23.1765|75.7885|Ujjain Jn|Indore Airport (IDR)
Gaya|Bihar|24.7914|85.0002|Gaya Jn|Gaya Airport (GAY)
Muzaffarpur|Bihar|26.1209|85.3647|Muzaffarpur Jn|Darbhanga / Patna
Siliguri|West Bengal|26.7271|88.3953|New Jalpaiguri (NJP)|Bagdogra Airport (IXB)
Darjeeling|West Bengal|27.0410|88.2663|New Jalpaiguri (NJP)|Bagdogra Airport (IXB)
Asansol|West Bengal|23.6739|86.9524|Asansol Jn|Kazi Nazrul Islam (RDP)
Durgapur|West Bengal|23.5204|87.3119|Durgapur Station|Kazi Nazrul Islam (RDP)
Port Blair|Andaman & Nicobar|11.6234|92.7265|Harbour Ferry|Veer Savarkar Intl (IXZ)
Faridabad|Haryana|28.4089|77.3178|Faridabad Station|Delhi Intl (DEL)
Gurugram|Haryana|28.4595|77.0266|Gurgaon Station|Delhi Intl (DEL)
Rohtak|Haryana|28.8955|76.6066|Rohtak Jn|Delhi Intl (DEL)
Panipat|Haryana|29.3909|76.9635|Panipat Jn|Delhi Intl (DEL)
Kanyakumari|Tamil Nadu|8.0883|77.5385|Kanyakumari Station|Trivandrum Intl (TRV)`
).split('\n').map(r=>{const[name,state,lat,lon,rail,air]=r.split('|');return{name,state,lat:+lat,lon:+lon,rail,air}});

const HOME_SUGGESTIONS=['Lucknow','Delhi','Mumbai','Bengaluru','Kolkata','Chennai','Pune','Jaipur','Hyderabad','Patna'];

const TYPE_ICONS={beach:'🏖️',monument:'🏛️',boat:'⛵',snow:'❄️',food:'🍛',fort:'🏰',temple:'🛕',market:'🛍️',park:'🌿'};
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

const PLACES={
  goa:{
    name:'Goa',tagline:'Sun, sandcastles, forts & coastal sunsets',center:[15.38,73.92],zoom:10,
    home:{name:'Goa Arrival Hub',lat:15.3808,lon:73.8314,desc:'Dabolim / Madgaon arrival base'},
    spots:[
      {name:'Baga Beach',wiki:'Baga, Goa',lat:15.5553,lon:73.7517,type:'beach',hours:2.5,adult:0,child:0,desc:'Golden sand, waves and lively shacks',fun:'Kids built a mega sandcastle while Dad rocked his shades!'},
      {name:'Fort Aguada',wiki:'Fort Aguada',lat:15.4926,lon:73.7736,type:'fort',hours:1.5,adult:25,child:0,desc:'17th-century Portuguese fort & lighthouse',fun:'Exploring lighthouse views over the Arabian Sea!'},
      {name:'Basilica of Bom Jesus',wiki:'Basilica of Bom Jesus',lat:15.5009,lon:73.9116,type:'monument',hours:1.5,adult:0,child:0,desc:'UNESCO heritage baroque church in Old Goa',fun:'Family photo pose outside the historic Old Goa facade!'},
      {name:'Fontainhas Quarter',wiki:'Fontainhas (quarter)',lat:15.4981,lon:73.8295,type:'market',hours:1.5,adult:0,child:0,desc:'Colourful Portuguese-style lanes in Panaji',fun:'Strolling pastel streets and picking painted azulejo tiles!'},
      {name:'Mandovi Sunset Cruise',wiki:'Mandovi River',lat:15.4585,lon:73.8020,type:'boat',hours:2,adult:400,child:200,desc:'Evening river boat with Goan folk music',fun:'Dancing on deck as the golden sun dipped into the Mandovi!'},
      {name:'Anjuna Flea Market',wiki:'Anjuna',lat:15.5736,lon:73.7407,type:'market',hours:2,adult:0,child:0,desc:'Boho seaside stalls, crafts and trinkets',fun:'Bargaining for seashell bracelets and colourful hats!'},
      {name:'Dudhsagar Falls View',wiki:'Dudhsagar Falls',lat:15.3144,lon:74.3143,type:'park',hours:3,adult:100,child:50,desc:'Four-tiered milky waterfall in lush forest',fun:'Spotting monkeys and feeling the misty waterfall spray!'},
      {name:'Palolem Beach',wiki:'Palolem Beach',lat:15.0100,lon:74.0232,type:'beach',hours:2.5,adult:0,child:0,desc:'Calm crescent bay framed by coconut palms',fun:'Splashing in calm turquoise waters and sipping coconut water!'}
    ]
  },
  jaipur:{
    name:'Jaipur',tagline:'Pink City forts, royal palaces & spicy chaat',center:[26.94,75.82],zoom:12,
    home:{name:'Jaipur Junction Base',lat:26.9196,lon:75.7878,desc:'Family stay near Jaipur Junction'},
    spots:[
      {name:'Amber Fort',wiki:'Amer Fort',lat:26.9855,lon:75.8513,type:'fort',hours:2.5,adult:100,child:20,desc:'Hilltop sandstone palace & Sheesh Mahal',fun:'Royal fort courtyard walk & cheerful elephant waves!'},
      {name:'Hawa Mahal',wiki:'Hawa Mahal',lat:26.9239,lon:75.8267,type:'monument',hours:1.5,adult:50,child:20,desc:'Iconic 953-window Palace of Winds',fun:'Counting the tiny pink jharokha windows for a family photo!'},
      {name:'City Palace',wiki:'City Palace, Jaipur',lat:26.9258,lon:75.8237,type:'fort',hours:2,adult:200,child:100,desc:'Royal courtyards, peacock gate & museum',fun:'Admiring the dazzling blue Peacock Gate together!'},
      {name:'Jantar Mantar',wiki:'Jantar Mantar, Jaipur',lat:26.9248,lon:75.8246,type:'monument',hours:1.5,adult:50,child:20,desc:'Giant 18th-century stone sundials (UNESCO)',fun:'Kids checking the exact time on the world’s largest sundial!'},
      {name:'Jal Mahal',wiki:'Jal Mahal',lat:26.9530,lon:75.8461,type:'boat',hours:1,adult:0,child:0,desc:'Water palace floating on Man Sagar Lake',fun:'Watching ripples reflect the glowing palace on the lake!'},
      {name:'Nahargarh Fort',wiki:'Nahargarh Fort',lat:26.9373,lon:75.8155,type:'fort',hours:2,adult:50,child:20,desc:'Aravalli ridge fort with Pink City sunset',fun:'Watching Jaipur sparkle below from the fort ramparts!'},
      {name:'Johari Bazaar',wiki:'Jaipur',photo:'Johari Bazaar, Jaipur.jpg',lat:26.9200,lon:75.8269,type:'market',hours:1.5,adult:0,child:0,desc:'Traditional jewellery, bandhani & mojris',fun:'Mom picked bandhani dupattas while the kids tried turbans!'},
      {name:'Masala Chowk',wiki:'Rajasthani cuisine',lat:26.9113,lon:75.8195,type:'food',hours:1.5,adult:10,child:10,desc:'Open-air food court of Jaipur’s best street eats',fun:'Feasting on crispy pyaz kachori, golgappe and kulhad lassi!'}
    ]
  },
  kerala:{
    name:'Kerala',tagline:'Serene houseboats, misty tea hills & beaches',center:[9.88,76.62],zoom:9,
    home:{name:'Kochi Arrival Base',lat:9.9816,lon:76.2999,desc:'Family stay in Ernakulam / Kochi'},
    spots:[
      {name:'Fort Kochi & Nets',wiki:'Chinese fishing nets',lat:9.9658,lon:76.2421,type:'monument',hours:2,adult:0,child:0,desc:'Heritage seafront & Chinese fishing nets',fun:'Watching fishermen haul giant nets at golden hour!'},
      {name:'Alleppey Backwaters',wiki:'Kerala backwaters',lat:9.4981,lon:76.3388,type:'boat',hours:3.5,adult:500,child:250,desc:'Palm-fringed canals on a traditional houseboat',fun:'Cruising on a wooden kettuvallam houseboat past emerald palms!'},
      {name:'Munnar Tea Gardens',wiki:'Munnar',lat:10.0889,lon:77.0595,type:'park',hours:3,adult:100,child:50,desc:'Rolling green tea estates in misty hills',fun:'Running through cool misty tea hills and sipping fresh chai!'},
      {name:'Kumarakom Sanctuary',wiki:'Kumarakom Bird Sanctuary',lat:9.6275,lon:76.4285,type:'park',hours:2,adult:50,child:25,desc:'Lakeside mangrove haven for colourful birds',fun:'Spotting kingfishers and herons through Dad’s binoculars!'},
      {name:'Marari Beach',wiki:'Marari Beach',lat:9.6008,lon:76.2983,type:'beach',hours:2,adult:0,child:0,desc:'Quiet palm-lined sandy shoreline',fun:'Collecting seashells along the peaceful Malabar shore!'},
      {name:'Mattancherry Market',wiki:'Mattancherry Palace',lat:9.9578,lon:76.2594,type:'market',hours:1.5,adult:0,child:0,desc:'Fragrant spice lanes of cardamom & pepper',fun:'Smelling fresh cinnamon, cloves and packing banana chips!'},
      {name:'Athirappilly Falls',wiki:'Athirappilly Falls',lat:10.2851,lon:76.5698,type:'park',hours:2.5,adult:50,child:25,desc:'Majestic rainforest cascade on Chalakudy river',fun:'Cheering at the roaring waterfall framed by rainforest!'},
      {name:'Chottanikkara Temple',wiki:'Chottanikkara Temple',lat:9.9324,lon:76.3910,type:'temple',hours:1.5,adult:0,child:0,desc:'Revered heritage Kerala temple with brass lamps',fun:'Listening to temple drums and lighting glowing oil lamps!'}
    ]
  },
  agra:{
    name:'Agra',tagline:'Marble wonders, Mughal forts & Agra petha',center:[27.18,78.02],zoom:13,
    home:{name:'Agra Cantt Base',lat:27.1578,lon:77.9906,desc:'Family stay near Agra Cantt Station'},
    spots:[
      {name:'Taj Mahal',wiki:'Taj Mahal',lat:27.1751,lon:78.0421,type:'monument',hours:3,adult:50,child:0,desc:'Timeless ivory-white marble mausoleum',fun:'Classic family photo pose pinching the Taj Mahal dome!'},
      {name:'Agra Fort',wiki:'Agra Fort',lat:27.1795,lon:78.0211,type:'fort',hours:2,adult:50,child:0,desc:'Red sandstone imperial Mughal fortress',fun:'Peeking at the distant Taj from Shah Jahan’s balcony!'},
      {name:'Mehtab Bagh',wiki:'Mehtab Bagh',lat:27.1800,lon:78.0422,type:'park',hours:1.5,adult:30,child:0,desc:'Moonlight riverfront garden across the Yamuna',fun:'Picnic lawn views of the Taj glowing pink at sunset!'},
      {name:'Itimad-ud-Daulah',wiki:"Tomb of I'timād-ud-Daulah",lat:27.1929,lon:78.0310,type:'monument',hours:1.5,adult:30,child:0,desc:'Jewel-box “Baby Taj” with delicate inlay',fun:'Tracing flower patterns inlaid in semi-precious marble!'},
      {name:'Sadar Chaat Gali',wiki:'Petha',lat:27.1610,lon:78.0108,type:'food',hours:1.5,adult:0,child:0,desc:'Famous evening lane for chaat, bedai & petha',fun:'Sampling sweet saffron petha and sizzling aloo tikki!'},
      {name:'Sikandra Tomb',wiki:'Tomb of Akbar the Great',lat:27.2206,lon:77.9506,type:'monument',hours:1.5,adult:30,child:0,desc:'Akbar’s grand sandstone-and-marble mausoleum',fun:'Spotting deer roaming the grand gateway lawns!'},
      {name:'Kinari Bazaar',wiki:'Jama Mosque, Agra',lat:27.1823,lon:78.0160,type:'market',hours:1.5,adult:0,child:0,desc:'Bustling old-city craft & marble souvenir lane',fun:'Picking miniature marble elephants for friends back home!'}
    ]
  },
  manali:{
    name:'Manali',tagline:'Snowball fights, cedar temples & valley views',center:[32.27,77.17],zoom:12,
    home:{name:'Mall Road Base',lat:32.2396,lon:77.1887,desc:'Cosy wooden cottage near Mall Road'},
    spots:[
      {name:'Solang Valley',wiki:'Solang Valley',lat:32.3161,lon:77.1572,type:'snow',hours:3,adult:300,child:150,desc:'Snowy adventure valley with cable car & slopes',fun:'Epic family snowball fight and building a chubby snowman!'},
      {name:'Hadimba Devi Temple',wiki:'Hidimba Devi Temple',lat:32.2484,lon:77.1808,type:'temple',hours:1.5,adult:0,child:0,desc:'16th-century pagoda temple in tall deodar forest',fun:'Walking beneath giant cedar trees to the wooden pagoda!'},
      {name:'Old Manali Cafes',wiki:'Manali, Himachal Pradesh',lat:32.2569,lon:77.1818,type:'food',hours:1.5,adult:0,child:0,desc:'Riverside wood-fired cafes & hot momos',fun:'Warming chilly hands with steaming momos and hot chocolate!'},
      {name:'Jogini Waterfall',wiki:'Jogini Falls',lat:32.2662,lon:77.1897,type:'park',hours:2,adult:0,child:0,desc:'Scenic pine-trail walk to a mountain cascade',fun:'Family mini-trek through apple orchards to the waterfall!'},
      {name:'Vashisht Springs',wiki:'Vashisht, Himachal Pradesh',lat:32.2654,lon:77.1882,type:'temple',hours:1.5,adult:0,child:0,desc:'Natural mountain hot springs & stone shrine',fun:'Enjoying the crisp mountain breeze and cosy village lanes!'},
      {name:'Atal Tunnel Portal',wiki:'Atal Tunnel',lat:32.3642,lon:77.1331,type:'snow',hours:2,adult:0,child:0,desc:'High-altitude Himalayan tunnel & snow peaks',fun:'Gazing at towering snow-capped Pir Panjal peaks!'},
      {name:'Tibetan Market',wiki:'Kullu shawl',lat:32.2414,lon:77.1898,type:'market',hours:1.5,adult:0,child:0,desc:'Woollen caps, shawls & prayer flags',fun:'Everyone got matching woolly beanies and mittens!'}
    ]
  },
  varanasi:{
    name:'Varanasi',tagline:'Glowing Ganga aarti, sunrise boats & banarasi treats',center:[25.32,83.01],zoom:12,
    home:{name:'Varanasi Jn Base',lat:25.3266,lon:82.9866,desc:'Family guesthouse near Varanasi Junction'},
    spots:[
      {name:'Dashashwamedh Ghat',wiki:'Dashashwamedh Ghat',lat:25.3068,lon:83.0104,type:'temple',hours:2,adult:0,child:0,desc:'Grand evening Ganga Aarti with brass lamps',fun:'Mesmerised by glowing evening Ganga Aarti and floating diyas!'},
      {name:'Kashi Vishwanath',wiki:'Kashi Vishwanath Temple',lat:25.3109,lon:83.0107,type:'temple',hours:2,adult:0,child:0,desc:'Golden-spired corridor & ancient temple',fun:'Walking the bright stone corridor and ringing temple bells!'},
      {name:'Assi Ghat Boat Ride',wiki:'Assi Ghat',lat:25.2893,lon:83.0067,type:'boat',hours:2,adult:200,child:100,desc:'Peaceful sunrise wooden boat along the ghats',fun:'Gliding past 80 historic ghats in a wooden rowboat!'},
      {name:'Sarnath Stupa',wiki:'Dhamek Stupa',lat:25.3811,lon:83.0214,type:'monument',hours:2.5,adult:25,child:0,desc:'Ancient Buddhist stupa & Lion Capital museum',fun:'Spotting the Ashoka Pillar emblem from our school books!'},
      {name:'Ramnagar Fort',wiki:'Ramnagar Fort',lat:25.2698,lon:83.0252,type:'fort',hours:2,adult:50,child:25,desc:'Riverfront sandstone fort & vintage car museum',fun:'Kids loved the vintage royal cars inside the riverside fort!'},
      {name:'Godowlia Street Food',wiki:'Chaat',lat:25.3095,lon:83.0055,type:'food',hours:1.5,adult:0,child:0,desc:'Tamatar chaat, malaiyyo & creamy lassi',fun:'Slurping frothy kulhad lassi and tangy Banarasi chaat!'},
      {name:'Vishwanath Gali',wiki:'Banarasi sari',lat:25.3114,lon:83.0085,type:'market',hours:1.5,adult:0,child:0,desc:'Silk sarees, wooden toys & brass crafts',fun:'Picking bright painted wooden toys and Banarasi silk!'}
    ]
  },
  mumbai:{
    name:'Mumbai',tagline:'Marine Drive breeze, ferries & spicy vada pav',center:[19.01,72.84],zoom:11,
    home:{name:'CSMT Heritage Base',lat:18.9398,lon:72.8355,desc:'Family hotel near CSMT, South Mumbai'},
    spots:[
      {name:'Gateway of India',wiki:'Gateway of India',lat:18.9220,lon:72.8347,type:'monument',hours:1.5,adult:0,child:0,desc:'Iconic seafront triumphal arch overlooking the harbour',fun:'Snapping a breezy family selfie by the Gateway arch!'},
      {name:'Marine Drive',wiki:'Marine Drive, Mumbai',lat:18.9432,lon:72.8235,type:'beach',hours:1.5,adult:0,child:0,desc:'Queen’s Necklace promenade by the Arabian Sea',fun:'Sitting on the tetrapods feeling the cool sea spray!'},
      {name:'Juhu Beach Vada Pav',wiki:'Juhu',lat:19.0988,lon:72.8264,type:'food',hours:2,adult:0,child:0,desc:'Sunset beach snacks: vada pav, pav bhaji & gola',fun:'Devouring hot buttered vada pav and colourful ice gola!'},
      {name:'Elephanta Ferry',wiki:'Elephanta Caves',lat:18.9633,lon:72.9315,type:'boat',hours:3,adult:260,child:130,desc:'Harbour boat ride to UNESCO rock-cut caves',fun:'Feeding seagulls from the ferry across Mumbai harbour!'},
      {name:'Colaba Causeway',wiki:'Colaba Causeway',lat:18.9182,lon:72.8311,type:'market',hours:1.5,adult:0,child:0,desc:'Lively street-shopping boulevard & heritage cafes',fun:'Treasure-hunting for cool sunglasses and quirky keychains!'},
      {name:'Siddhivinayak Temple',wiki:'Siddhivinayak Temple, Mumbai',lat:19.0169,lon:72.8304,type:'temple',hours:1.5,adult:0,child:0,desc:'Beloved Prabhadevi Ganesha temple',fun:'Sharing sweet modak prasad after morning darshan!'},
      {name:'Bandra Sea Link View',wiki:'Bandra–Worli Sea Link',lat:19.0300,lon:72.8172,type:'park',hours:1,adult:0,child:0,desc:'Bandstand promenade with cable-stayed bridge views',fun:'Watching waves crash with the Sea Link glowing ahead!'},
      {name:'Sanjay Gandhi Park',wiki:'Sanjay Gandhi National Park',photo:'Sanjay Gandhi National Park as viewed from Kanheri Caves.jpg',lat:19.2147,lon:72.9106,type:'park',hours:2.5,adult:85,child:45,desc:'Urban forest, toy train & Kanheri caves',fun:'Riding the mini toy train through shady green trails!'}
    ]
  },
  delhi:{
    name:'Delhi',tagline:'Grand monuments, heritage forts & Chandni Chowk eats',center:[28.60,77.22],zoom:12,
    home:{name:'New Delhi Base',lat:28.6428,lon:77.2191,desc:'Family stay in Central Delhi'},
    spots:[
      {name:'India Gate',wiki:'India Gate',lat:28.6129,lon:77.2295,type:'monument',hours:1.5,adult:0,child:0,desc:'Iconic Kartavya Path war memorial & lawns',fun:'Evening ice-cream walk under the glowing India Gate!'},
      {name:'Red Fort',wiki:'Red Fort',lat:28.6562,lon:77.2410,type:'fort',hours:2,adult:50,child:0,desc:'UNESCO sandstone fort of Old Delhi',fun:'Marching across the grand Lahori Gate courtyard!'},
      {name:'Qutub Minar',wiki:'Qutb Minar',lat:28.5245,lon:77.1855,type:'monument',hours:2,adult:40,child:0,desc:'73 m fluted victory tower & Iron Pillar',fun:'Tilting our heads all the way back to see the minaret top!'},
      {name:'Humayun’s Tomb',wiki:"Humayun's Tomb",lat:28.5933,lon:77.2507,type:'monument',hours:1.5,adult:40,child:0,desc:'Symmetrical charbagh garden mausoleum',fun:'Admiring the red-and-white domes and peaceful fountains!'},
      {name:'Chandni Chowk Walk',wiki:'Chandni Chowk',lat:28.6506,lon:77.2303,type:'food',hours:2,adult:0,child:0,desc:'Paranthe Wali Gali, jalebis & chole bhature',fun:'Crunching hot syrupy jalebis and stuffed parathas!'},
      {name:'Lotus Temple',wiki:'Lotus Temple',lat:28.5535,lon:77.2588,type:'temple',hours:1.5,adult:0,child:0,desc:'Serene 27-petal white marble lotus sanctuary',fun:'Pausing in peaceful silence inside the blooming marble petals!'},
      {name:'Lodhi Garden',wiki:'Lodi Gardens',lat:28.5931,lon:77.2197,type:'park',hours:1.5,adult:0,child:0,desc:'Lush heritage park dotted with 15th-century domes',fun:'Picnic games on the sunny lawns beside ancient arches!'},
      {name:'Dilli Haat',wiki:'Dilli Haat',lat:28.5733,lon:77.2075,type:'market',hours:2,adult:30,child:20,desc:'Open-air craft village & regional food stalls',fun:'Tasting snacks and crafts from every corner of India!'}
    ]
  },
  kashmir:{
    name:'Kashmir',tagline:'Dal Lake shikaras, snowy gondolas & Mughal gardens',center:[34.10,74.85],zoom:10,
    home:{name:'Srinagar Base',lat:34.0837,lon:74.7973,desc:'Cosy houseboat-side stay in Srinagar'},
    spots:[
      {name:'Dal Lake Shikara',wiki:'Dal Lake',lat:34.1106,lon:74.8683,type:'boat',hours:2.5,adult:300,child:150,desc:'Painted wooden shikara & floating flower market',fun:'Gliding across mirror-like Dal Lake past lotus blooms!'},
      {name:'Gulmarg Gondola',wiki:'Gulmarg Gondola',lat:34.0484,lon:74.3805,type:'snow',hours:3.5,adult:740,child:370,desc:'Snowy meadows & high-altitude cable car',fun:'Sledding and laughing in fresh powdery Gulmarg snow!'},
      {name:'Shalimar Bagh',wiki:'Shalimar Bagh, Srinagar',lat:34.1492,lon:74.8726,type:'park',hours:1.5,adult:30,child:15,desc:'Terraced Mughal garden with chinar trees',fun:'Chasing colourful chinar leaves along cascading fountains!'},
      {name:'Pahalgam Valley',wiki:'Pahalgam',lat:34.0161,lon:75.3150,type:'park',hours:3,adult:50,child:25,desc:'Pine-clad river valley & wooden bridges',fun:'Skipping pebbles across the sparkling Lidder River!'},
      {name:'Shankaracharya Hill',wiki:'Shankaracharya Temple',lat:34.0790,lon:74.8435,type:'temple',hours:1.5,adult:0,child:0,desc:'Hilltop stone temple overlooking Srinagar',fun:'Panoramic views of the entire Dal Lake valley below!'},
      {name:'Lal Chowk Bazaar',wiki:'Lal Chowk',photo:'Ghanta Ghar clock tower, Lal Chowk, Srinagar.jpg',lat:34.0706,lon:74.8122,type:'market',hours:1.5,adult:0,child:0,desc:'Kashmiri saffron, kahwa tea & pashmina crafts',fun:'Sipping warm almond kahwa and picking saffron tins!'},
      {name:'Sonamarg Glacier',wiki:'Sonamarg',lat:34.3033,lon:75.2930,type:'snow',hours:3,adult:100,child:50,desc:'Meadow of Gold framed by snowy glaciers',fun:'Building snow angels under crisp blue Himalayan skies!'}
    ]
  },
  udaipur:{
    name:'Udaipur',tagline:'City of Lakes, royal palaces & glowing boat rides',center:[24.585,73.682],zoom:13,
    home:{name:'Udaipur Station Base',lat:24.5680,lon:73.7001,desc:'Family haveli near Udaipur City'},
    spots:[
      {name:'City Palace Udaipur',wiki:'City Palace, Udaipur',lat:24.5764,lon:73.6835,type:'fort',hours:2.5,adult:300,child:100,desc:'Towering lakeside palace of balconies & mirrors',fun:'Exploring dazzling crystal galleries overlooking Lake Pichola!'},
      {name:'Lake Pichola Boat',wiki:'Lake Pichola',lat:24.5720,lon:73.6790,type:'boat',hours:2,adult:400,child:200,desc:'Sunset cruise past Jag Mandir & Lake Palace',fun:'Waving at the white marble Lake Palace from our boat!'},
      {name:'Jagdish Temple',wiki:'Jagdish Temple, Udaipur',lat:24.5797,lon:73.6835,type:'temple',hours:1,adult:0,child:0,desc:'Intricately carved 17th-century Indo-Aryan temple',fun:'Climbing the elephant-flanked steps for evening bells!'},
      {name:'Saheliyon Ki Bari',wiki:'Saheliyon-ki-Bari',lat:24.6030,lon:73.6852,type:'park',hours:1.5,adult:20,child:10,desc:'Royal garden of lotus pools & marble fountains',fun:'Giggling as the rain-fountain pavilions danced in the sun!'},
      {name:'Monsoon Palace',wiki:'Monsoon Palace',lat:24.5936,lon:73.6391,type:'fort',hours:2,adult:110,child:55,desc:'Hilltop palace with golden Aravalli sunset views',fun:'Watching all of Udaipur’s lakes shimmer at sunset!'},
      {name:'Fateh Sagar Bites',wiki:'Fateh Sagar Lake',lat:24.6003,lon:73.6746,type:'food',hours:1.5,adult:0,child:0,desc:'Lakeside promenade famous for kulhad coffee & chaat',fun:'Sipping frothy kulhad coffee by the cool lake breeze!'},
      {name:'Hathi Pol Bazaar',wiki:'Udaipur',photo:'Front view of the Hathi Pol, Udaipur.jpg',lat:24.5850,lon:73.6860,type:'market',hours:1.5,adult:0,child:0,desc:'Miniature paintings, puppets & Rajasthani crafts',fun:'Kids put on a puppet show with colourful kathputlis!'}
    ]
  }
};
const CHIP_KEYS=Object.keys(PLACES);

/* Normalize a destination object: stable unique string IDs, <=60 km outlier drop,
 * deduplication (same name or < 50 m apart), and default ticket prices. */
function normalizePlace(raw){
  const pref=slug(raw.name||'place');
  const ctr={lat:raw.center[0],lon:raw.center[1]};
  const seenNames=new Set(),clean=[],usedIds=new Set();
  for(const sp of (raw.spots||[])){
    if(!sp||!sp.name||sp.lat==null||sp.lon==null)continue;
    if(hv(ctr,sp)>60)continue; // drop outliers > 60 km from destination centre
    const nk=sp.name.trim().toLowerCase();
    if(seenNames.has(nk))continue;
    if(clean.some(p=>hv(p,sp)<0.05))continue; // deduplicate < 50 m apart
    seenNames.add(nk);
    let id=sp.id||`${pref}:${slug(sp.name)}`;
    let suffix=2;while(usedIds.has(id)||id==='base'){id=`${pref}:${slug(sp.name)}-${suffix++}`}
    usedIds.add(id);
    clean.push({
      ...sp,id,
      adult:sp.adult!=null?sp.adult:RATES.defaultTicketAdult,
      child:sp.child!=null?sp.child:RATES.defaultTicketChild
    });
  }
  return{
    ...raw,
    home:{...raw.home,id:'base',isHome:true},
    spots:clean
  };
}

let nomBusy=false;
async function lookupHomeCity(rawQuery){
  const q=rawQuery.trim();
  if(!q)throw new Error('Please enter where the family lives in India.');
  const ql=q.toLowerCase();
  const exact=INDIA_CITIES.find(c=>c.name.toLowerCase()===ql||`${c.name}, ${c.state}`.toLowerCase()===ql);
  if(exact)return exact;
  // Nominatim fallback restricted to India
  if(nomBusy)throw new Error('Still searching the map, please wait a second.');
  nomBusy=true;
  try{
    const url='https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&addressdetails=1&limit=1&accept-language=en&q='+encodeURIComponent(q);
    const res=await fetch(url,{headers:{'Accept':'application/json'}});
    if(!res.ok)throw new Error('Could not reach the India map directory right now. Pick a city chip below!');
    const data=await res.json();
    if(!data||!data.length)throw new Error(`We couldn’t find "${q}" in India. Please enter an Indian city or town (e.g., Lucknow, Pune, Jaipur).`);
    const top=data[0],lat=parseFloat(top.lat),lon=parseFloat(top.lon);
    const cc=(top.address&&top.address.country_code||'').toLowerCase();
    if(!inIndiaBounds(lat,lon)||(cc&&cc!=='in'))throw new Error(`"${q}" appears to be outside India. Please enter a home city in India!`);
    const nm=(top.name||q).split(',')[0].trim();
    const st=(top.address&&(top.address.state||top.address.state_district))||'India';
    return{name:nm,state:st,lat,lon,rail:nm+' Station',air:'Nearest Airport'};
  }finally{nomBusy=false}
}

function inferSpotType(tags){
  const s=((tags.tourism||'')+' '+(tags.historic||'')+' '+(tags.leisure||'')+' '+(tags.natural||'')+' '+(tags.amenity||'')+' '+(tags.name||'')).toLowerCase();
  if(/beach|coast|bay|shore|island/.test(s))return'beach';
  if(/snow|glacier|ski|peak|mountain|pass|gondola/.test(s))return'snow';
  if(/fort|castle|palace|citadel|chateau/.test(s))return'fort';
  if(/temple|church|mosque|shrine|cathedral|pagoda|ghat|basilica/.test(s))return'temple';
  if(/boat|lake|river|harbour|harbor|pier|canal|cruise|ferry|waterfront/.test(s))return'boat';
  if(/market|bazaar|mall|square|plaza|shopping|souk/.test(s))return'market';
  if(/food|cafe|restaurant|street|bakery|brewery/.test(s))return'food';
  if(/park|garden|zoo|botanical|waterfall|forest|nature|viewpoint/.test(s))return'park';
  return'monument';
}

async function lookupDestination(rawQuery){
  const q=rawQuery.trim();
  if(!q)throw new Error('Please enter a vacation destination.');
  const key=q.toLowerCase();
  if(PLACES[key])return normalizePlace(PLACES[key]);
  for(const k of CHIP_KEYS){if(PLACES[k].name.toLowerCase()===key)return normalizePlace(PLACES[k])}
  if(nomBusy)throw new Error('Already searching, please wait a moment.');
  nomBusy=true;
  try{
    const nomUrl='https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=en&q='+encodeURIComponent(q);
    const nr=await fetch(nomUrl,{headers:{'Accept':'application/json'}});
    if(!nr.ok)throw new Error('Could not reach the map directory right now.');
    const nd=await nr.json();
    if(!nd||!nd.length)throw new Error(`We couldn’t find "${q}" on the map. Try another spelling or pick a destination chip!`);
    const top=nd[0],lat=parseFloat(top.lat),lon=parseFloat(top.lon);
    const niceName=(top.name||q).split(',')[0].trim();
    const ovQ=`[out:json][timeout:14];(node["tourism"~"attraction|museum|viewpoint|theme_park"](around:18000,${lat},${lon});way["tourism"~"attraction|museum|viewpoint|theme_park"](around:18000,${lat},${lon});node["historic"](around:18000,${lat},${lon});way["historic"](around:18000,${lat},${lon}););out center 80;`;
    const ovr=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(ovQ)});
    if(!ovr.ok)throw new Error('Could not fetch attractions for '+niceName+'. Try one of the built-in destinations!');
    const ovd=await ovr.json();
    const cand=[];
    for(const el of (ovd.elements||[])){
      const tg=el.tags||{};
      const nm=(tg['name:en']||tg.name||'').trim();
      if(!nm||nm.length<3||nm.length>48)continue;
      const elat=el.lat!=null?el.lat:(el.center?el.center.lat:null);
      const elon=el.lon!=null?el.lon:(el.center?el.center.lon:null);
      if(elat==null||elon==null)continue;
      const score=(tg.wikidata?5:0)+(tg.wikipedia?4:0)+(tg.tourism==='attraction'?3:0)+(tg.tourism==='museum'?2:0)+(tg.historic?2:0);
      const tp=inferSpotType(tg);
      const desc=tg.description||((tg.tourism||tg.historic||'Tourist spot').replace(/_/g,' ').replace(/^\w/,c=>c.toUpperCase())+' in '+niceName);
      cand.push({name:nm,lat:elat,lon:elon,type:tp,hours:1.5,adult:RATES.defaultTicketAdult,child:RATES.defaultTicketChild,desc:desc.slice(0,85),fun:'Making awesome family memories at '+nm+'!',score,wiki:tg.wikipedia||null,wikidata:tg.wikidata||null});
    }
    cand.sort((a,b)=>b.score-a.score);
    const norm=normalizePlace({
      name:niceName,tagline:'Custom family adventure in '+niceName,center:[lat,lon],zoom:12,
      home:{name:niceName+' Base',lat,lon,desc:'Family hotel / station starting point'},
      spots:cand
    });
    norm.spots=norm.spots.slice(0,8);
    if(norm.spots.length<3)throw new Error('Found '+niceName+', but too few tourist attractions were listed nearby. Try a major city or a built-in destination!');
    return norm;
  }finally{nomBusy=false}
}

