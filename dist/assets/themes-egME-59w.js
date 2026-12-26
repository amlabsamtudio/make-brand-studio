const b=t=>typeof t=="string"&&/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(t),r=(t,f)=>b(t)?t:f,o=t=>{let f=r(t,"#000000").slice(1);return f.length===3&&(f=[...f].map(e=>e+e).join("")),[0,2,4].map(e=>parseInt(f.slice(e,e+2),16))},p=(t,f=1)=>{const[e,n,i]=o(t);return`rgba(${e},${n},${i},${Math.max(0,Math.min(1,f))})`},c=(t,f,e)=>{const n=o(t),i=o(f);return"#"+n.map((s,d)=>Math.round(s+(i[d]-s)*e).toString(16).padStart(2,"0")).join("")},u=t=>{const[f,e,n]=o(t).map(i=>(i/=255,i<=.03928?i/12.92:((i+.055)/1.055)**2.4));return .2126*f+.7152*e+.0722*n},h=t=>u(t)>.45?"#1b1b22":"#ffffff",a=t=>t,l=[a({key:"daily",label:"Daily Activities",short:"Daily",emoji:"📚",font:"fun",titleColor:"ink",decor:["shapes"],music:"cheerful",palette:"brand",text:{kicker:"Daily Diary",title:"A Day of Learning",subtitle:"Highlights from our classrooms today",captions:`Morning assembly
Art and craft hour
Science lab fun
Story time in the library`,creditsTitle:"Thank you",credits:`Class teachers of Grade 3
Photos: School Media Club`}}),a({key:"christmas",label:"Christmas Celebration",short:"Christmas",emoji:"🎄",font:"script",titleColor:"accent2",decor:["twinkle","ornaments","snow"],music:"bells",palette:{bg:"#0f3d2e",bg2:"#06201a",accent:"#e63946",accent2:"#ffd166",ink:"#ffffff",soft:"#cfe8dc",card:"#14523d",confetti:["#e63946","#ffd166","#ffffff","#2a9d8f"]},text:{kicker:"Season's Greetings",title:"Merry Christmas",subtitle:"Our Christmas celebration at school",captions:`Carol singing
Santa’s surprise visit
Decorating the tree
The nativity play`,creditsTitle:"With love",credits:`Organised by the Cultural Committee
Thank you, parents and teachers`}}),a({key:"newyear",label:"New Year",short:"New Year",emoji:"🎆",font:"display",titleColor:"accent2",decor:["fireworks","twinkle","confetti"],music:"celebration",palette:{bg:"#0b1130",bg2:"#04061a",accent:"#f5c84c",accent2:"#ffe9a0",ink:"#ffffff",soft:"#aab4e8",card:"#18204e",confetti:["#f5c84c","#ffffff","#ff6fb5","#7cf0ff"]},text:{kicker:"Welcome 2027",title:"Happy New Year",subtitle:"New dreams, new goals, one big family",captions:`Countdown in the hall
Wishing cards by Grade 2
Our new year pledge
Celebration dance`,creditsTitle:"Cheers to a great year",credits:"From all of us at school"}}),a({key:"pongal",label:"Pongal",short:"Pongal",emoji:"🌾",font:"fun",titleColor:"accent",decor:["rays","kolam","leaves"],music:"cheerful",palette:{bg:"#2a5a1c",bg2:"#123010",accent:"#ffc53d",accent2:"#ff7a1a",ink:"#fffbea",soft:"#d8edc0",card:"#3a7426",confetti:["#ffc53d","#ff7a1a","#ffffff","#9be15d"]},text:{kicker:"Harvest Festival",title:"Happy Pongal",subtitle:"Celebrating the harvest together",captions:`Kolam competition
Pongal in the courtyard
Traditional games
Cultural programme`,creditsTitle:"Thank you",credits:`Organised by the Tamil Department
Thank you, parents`}}),a({key:"diwali",label:"Diwali / Deepavali",short:"Diwali",emoji:"🪔",font:"script",titleColor:"accent",decor:["bokeh","twinkle","diyas"],music:"celebration",palette:{bg:"#2a1048",bg2:"#12061f",accent:"#ffb627",accent2:"#ff6f3c",ink:"#fff6e0",soft:"#d8bdf0",card:"#3c1a62",confetti:["#ffb627","#ff6f3c","#ffffff","#ff4fa3"]},text:{kicker:"Festival of Lights",title:"Happy Diwali",subtitle:"Light, joy and togetherness",captions:`Rangoli making
Diya painting
Sweets for everyone
Safe Diwali pledge`,creditsTitle:"Wishing you light",credits:"Organised by the Arts Club"}}),a({key:"independence",label:"Independence Day",short:"Aug 15",emoji:"🇮🇳",font:"display",titleColor:"ink",decor:["tricolor","bunting","confetti"],music:"inspiring",palette:{bg:"#0b2a52",bg2:"#061630",accent:"#ff9933",accent2:"#138808",ink:"#ffffff",soft:"#b7c9e6",card:"#13386a",confetti:["#ff9933","#ffffff","#138808"],bunting:["#ff9933","#ffffff","#138808"]},text:{kicker:"15 August",title:"Happy Independence Day",subtitle:"Proud to be Indian",captions:`Flag hoisting
March past
Patriotic songs
Fancy dress parade`,creditsTitle:"Jai Hind",credits:"Thank you, students, teachers and parents"}}),a({key:"republic",label:"Republic Day",short:"Jan 26",emoji:"🇮🇳",font:"display",titleColor:"ink",decor:["tricolor","rays","twinkle"],music:"inspiring",palette:{bg:"#0b2a52",bg2:"#061630",accent:"#ff9933",accent2:"#138808",ink:"#ffffff",soft:"#b7c9e6",card:"#13386a",confetti:["#ff9933","#ffffff","#138808"],bunting:["#ff9933","#ffffff","#138808"]},text:{kicker:"26 January",title:"Happy Republic Day",subtitle:"Celebrating our Constitution",captions:`Flag hoisting
Parade by the scouts
Speech by the head boy
Cultural programme`,creditsTitle:"Jai Hind",credits:"Thank you, chief guest and parents"}}),a({key:"sports",label:"Sports Day",short:"Sports",emoji:"🏆",font:"display",titleColor:"accent",decor:["track","confetti"],music:"energy",palette:{bg:"#0b3c8c",bg2:"#04173d",accent:"#ffb703",accent2:"#fb8500",ink:"#ffffff",soft:"#bcd2f5",card:"#1250b0",confetti:["#ffb703","#fb8500","#ffffff","#8ecae6"]},text:{kicker:"Annual Sports Meet",title:"Sports Day",subtitle:"Run fast, play fair, cheer loud",captions:`Opening march past
100 m sprint
Tug of war
Prize distribution`,creditsTitle:"Well played!",credits:`Physical Education Department
Thank you, volunteers`}}),a({key:"annual",label:"Annual Day",short:"Annual",emoji:"🎭",font:"serif",titleColor:"accent",decor:["spotlights","curtains","twinkle"],music:"inspiring",palette:{bg:"#2b0a14",bg2:"#12040a",accent:"#f2c14e",accent2:"#ffe7a3",ink:"#fff5e6",soft:"#e3c3b8",card:"#4a1424",confetti:["#f2c14e","#ffffff","#c1121f"],curtain:"#8a0f24"},text:{kicker:"Annual Day 2026",title:"A Night to Remember",subtitle:"Our stars on stage",captions:`Welcome dance
The school play
Orchestra performance
Award ceremony`,creditsTitle:"Thank you",credits:`Chief guest
Organising committee
Photos: Media Club`}}),a({key:"graduation",label:"Graduation",short:"Graduation",emoji:"🎓",font:"serif",titleColor:"accent",decor:["rays","twinkle","caps"],music:"inspiring",palette:{bg:"#10214a",bg2:"#060d22",accent:"#e6b84f",accent2:"#fff1c4",ink:"#ffffff",soft:"#b8c4e4",card:"#1b3270",confetti:["#e6b84f","#ffffff","#9fb3ff"]},text:{kicker:"Class of 2026",title:"Graduation Day",subtitle:"Proud of every one of you",captions:`Walking the stage
Certificates
Farewell speech
Caps in the air`,creditsTitle:"Congratulations",credits:"From your teachers, with love"}}),a({key:"children",label:"Children's Day",short:"Children",emoji:"🎈",font:"fun",titleColor:"accent",decor:["shapes","balloons","confetti"],music:"cheerful",palette:{bg:"#3a86ff",bg2:"#1f4fb8",accent:"#ffbe0b",accent2:"#ff006e",ink:"#ffffff",soft:"#dbe7ff",card:"#2f6fe0",confetti:["#ffbe0b","#ff006e","#ffffff","#8338ec","#06d6a0"]},text:{kicker:"14 November",title:"Happy Children's Day",subtitle:"Every child is a star",captions:`Teachers on stage
Fun games
Magic show
Treats for all`,creditsTitle:"Stay curious",credits:"With love from your teachers"}}),a({key:"teachers",label:"Teachers' Day",short:"Teachers",emoji:"🍎",font:"script",titleColor:"accent2",decor:["hearts","shapes"],music:"calm",palette:{bg:"#6b1d2f",bg2:"#330c17",accent:"#ff8fa3",accent2:"#ffd6a5",ink:"#fff4f0",soft:"#f2c9cf",card:"#85283d",confetti:["#ff8fa3","#ffd6a5","#ffffff"]},text:{kicker:"5 September",title:"Happy Teachers' Day",subtitle:"Thank you for lighting the way",captions:`Cards from students
Students take the class
Cake cutting
A song for our teachers`,creditsTitle:"With gratitude",credits:"From the Student Council"}}),a({key:"birthday",label:"Birthday Wishes",short:"Birthday",emoji:"🎂",font:"fun",titleColor:"accent",decor:["twinkle","balloons","confetti"],music:"celebration",palette:{bg:"#4a1260",bg2:"#22062e",accent:"#ff6fb5",accent2:"#ffd166",ink:"#ffffff",soft:"#e3c2f0",card:"#5e1a7a",confetti:["#ff6fb5","#ffd166","#ffffff","#7cf0ff"]},text:{kicker:"Happy Birthday",title:"Birthday Stars of the Month",subtitle:"Wishing you a wonderful year ahead",captions:`Aarav, Grade 2
Meera, Grade 4
Kabir, Grade 1
Diya, Grade 5`,creditsTitle:"Have a great year",credits:"From all your friends and teachers"}}),a({key:"trip",label:"Field Trip",short:"Field Trip",emoji:"🚌",font:"fun",titleColor:"accent",decor:["clouds","shapes"],music:"cheerful",palette:{bg:"#0f7c8c",bg2:"#06404a",accent:"#ffd23f",accent2:"#ff8c42",ink:"#ffffff",soft:"#c6eef2",card:"#139aad",confetti:["#ffd23f","#ff8c42","#ffffff"]},text:{kicker:"Field Trip",title:"Learning Beyond the Classroom",subtitle:"Our day at the science museum",captions:`All aboard!
Exploring the exhibits
Lunch together
What we learned`,creditsTitle:"Thank you",credits:"Trip coordinators of Grade 6"}}),a({key:"science",label:"Science Exhibition",short:"Science",emoji:"🔬",font:"display",titleColor:"accent",decor:["bokeh","atoms"],music:"inspiring",palette:{bg:"#0b3a4a",bg2:"#041b24",accent:"#3ddc97",accent2:"#7cf0ff",ink:"#ffffff",soft:"#b9e3ea",card:"#115266",confetti:["#3ddc97","#7cf0ff","#ffffff"]},text:{kicker:"Science Exhibition",title:"Young Innovators",subtitle:"Ideas that can change the world",captions:`Solar car model
Water purifier
Robotics corner
Winners announced`,creditsTitle:"Keep exploring",credits:`Science Department
Judges and parents`}}),a({key:"admissions",label:"Admissions Open",short:"Admissions",emoji:"📢",font:"display",titleColor:"accent",decor:["rays","shapes"],music:"inspiring",palette:"brand",text:{kicker:"Academic Year 2027–28",title:"Admissions Open",subtitle:"Pre-KG to Grade 12 · Limited seats",captions:`Smart classrooms
Sports and arts
Science and computer labs
Safe school transport`,creditsTitle:"Visit us",credits:`Office hours: 9 am – 4 pm
Call us to book a campus tour`}}),a({key:"holi",label:"Holi",short:"Holi",emoji:"🎨",font:"fun",titleColor:"accent",decor:["bokeh","confetti"],music:"celebration",palette:{bg:"#3a0f4a",bg2:"#1a0522",accent:"#ff4fa3",accent2:"#7cf0ff",ink:"#ffffff",soft:"#e6c3f0",card:"#521a66",confetti:["#ff4fa3","#7cf0ff","#ffd23f","#3ddc97","#ff8c42"]},text:{kicker:"Festival of Colours",title:"Happy Holi",subtitle:"A safe and colourful celebration",captions:`Colours everywhere
Flower Holi
Sweets and songs
Smiles all around`,creditsTitle:"Stay colourful",credits:"Organised by the Arts Club"}}),a({key:"eid",label:"Eid Mubarak",short:"Eid",emoji:"🌙",font:"script",titleColor:"accent",decor:["bokeh","twinkle"],music:"calm",palette:{bg:"#073b3a",bg2:"#021c1c",accent:"#e8c468",accent2:"#fff1bf",ink:"#ffffff",soft:"#b8dcd8",card:"#0c5250",confetti:["#e8c468","#ffffff","#6fd4c4"]},text:{kicker:"Festival Greetings",title:"Eid Mubarak",subtitle:"Peace, joy and blessings to all",captions:`Greeting cards
Sharing sweets
Mehendi corner
Together as one`,creditsTitle:"Eid Mubarak",credits:"From our school family"}}),a({key:"onam",label:"Onam",short:"Onam",emoji:"🌼",font:"fun",titleColor:"accent",decor:["kolam","leaves"],music:"cheerful",palette:{bg:"#5a3a08",bg2:"#2a1a02",accent:"#ffc53d",accent2:"#ff7a1a",ink:"#fffbea",soft:"#f0dcb0",card:"#74500f",confetti:["#ffc53d","#ff7a1a","#ffffff","#9be15d"]},text:{kicker:"Harvest Festival",title:"Happy Onam",subtitle:"Pookalam, sadya and smiles",captions:`Pookalam competition
Thiruvathira dance
Onam sadya
Tug of war`,creditsTitle:"Thank you",credits:"Organised by the Cultural Committee"}}),a({key:"celebration",label:"Any Celebration",short:"Celebrate",emoji:"🎉",font:"fun",titleColor:"accent",decor:["rays","confetti"],music:"celebration",palette:"brand",text:{kicker:"Celebration",title:"A Special Day",subtitle:"Moments we will always remember",captions:`The big moment
All smiles
Team photo
Celebrating together`,creditsTitle:"Thank you",credits:"Thank you to everyone who made it happen"}})],g=t=>l.find(f=>f.key===t)||l[0];function y(t,f={}){let e;if(t.palette==="brand"){const n=r(f.primary,"#1e3a8a"),i=r(f.accent,"#f59e0b");e={bg:c(n,"#000000",.15),bg2:c(n,"#000000",.6),accent:i,accent2:c(i,"#ffffff",.45),ink:"#ffffff",soft:c(n,"#ffffff",.72),card:c(n,"#ffffff",.1),confetti:[i,"#ffffff",c(i,"#ffffff",.45),c(n,"#ffffff",.5)]}}else e={...t.palette};return e.confetti||(e.confetti=[e.accent,e.accent2,"#ffffff"]),e.bunting||(e.bunting=[e.accent,e.accent2,"#ffffff"]),e.curtain||(e.curtain="#8a0f24"),e.on=h(e.accent),e.title=t.titleColor==="accent"?e.accent:t.titleColor==="accent2"?e.accent2:e.ink,e}export{l as T,u as l,c as m,y as p,p as r,g as t};
